/**
 * clusterAudioGuardian.ts — 全生态音视频硬件播放与 HMR 热重载生命周期守护中枢
 *
 * 核心使命：
 * 1. 解决开发时修改代码触发 Vite HMR 热更新后，旧模块孤儿音频在后台持续发声且无法暂停的恶性 Bug；
 * 2. 统一管控群集生态内所有 HTMLAudioElement 与 AudioContext 实例；
 * 3. 在 Vite HMR (vite:beforeUpdate/beforeFullReload) 及页面刷新/卸载时，原子级斩断一切遗留音频流与上下文；
 * 4. 单文件严格遵守 ≤ 300 行架构红线。
 */

const trackedAudios = new Set<HTMLAudioElement>();
const trackedAudioContexts = new Set<any>();
const PERSIST_ATTR = 'data-xm-audio-persist';

/**
 * 登记托管一个音频元素
 */
export function registerClusterAudio(audio: HTMLAudioElement): void {
  if (!audio) return;
  trackedAudios.add(audio);
}

/**
 * 获取当前被守护的活跃音频实例数量
 */
export function getActiveClusterAudioCount(): number {
  return trackedAudios.size;
}

/**
 * 紧急终止全生态所有正在播放或占用的音频实例与声学上下文 (用于热更新、页面跳出或全局重置)
 */
export function stopAllClusterAudio(): void {
  stopClusterAudio(false);
}

/**
 * 声明一个「常驻主播放器」音频元素：模块热更新（vite:beforeUpdate）时不再被斩断。
 *
 * 守门人要杀的是热更新后失去引用的「孤儿音频」。而挂在 document.body 上、由产品保证
 * 全页面唯一并在重挂载时复用的主播放器元素并不是孤儿 —— 把它也清空，表现就是
 * 「改一行代码就没声音，必须刷新重播」。整页刷新 / 页面卸载以及主动调用
 * stopAllClusterAudio() 时它照常被终止。
 */
export function markClusterAudioPersistent(audio: HTMLAudioElement): void {
  if (!audio) return;
  audio.setAttribute(PERSIST_ATTR, '');
  trackedAudios.add(audio);
}

function isPersistentAudio(audio: HTMLAudioElement): boolean {
  try {
    return audio.isConnected && audio.hasAttribute(PERSIST_ATTR);
  } catch {
    return false;
  }
}

function killAudio(audio: HTMLAudioElement): void {
  try {
    audio.pause();
    audio.currentTime = 0;
    audio.src = '';
    audio.load();
  } catch {}
}

/** 热更新专用：只清理孤儿音频，保留已声明常驻的主播放器 */
function stopOrphanClusterAudio(): void {
  stopClusterAudio(true);
}

function stopClusterAudio(keepPersistent: boolean): void {
  let keptPersistent = false;

  // 1. 终止所有被显式或全局拦截捕获的 HTMLAudioElement
  for (const audio of trackedAudios) {
    if (keepPersistent && isPersistentAudio(audio)) {
      keptPersistent = true;
      continue;
    }
    killAudio(audio);
    trackedAudios.delete(audio);
  }

  // 2. 深度扫描 DOM 中可能脱管挂载的 <audio> 标签
  if (typeof document !== 'undefined') {
    try {
      document.querySelectorAll('audio').forEach((audio) => {
        if (keepPersistent && isPersistentAudio(audio)) {
          keptPersistent = true;
          return;
        }
        killAudio(audio);
      });
    } catch {}
  }

  // 常驻主播放器仍在发声：它可能已接入 Web Audio 节点图，关闭上下文会让它永久静音；
  // 同时不广播终止事件，避免播控状态被误重置为暂停
  if (keptPersistent) return;

  // 3. 释放所有活跃 Web Audio API 上下文，防止声学节点死锁占用硬件声道
  for (const ctx of trackedAudioContexts) {
    try {
      if (ctx && typeof ctx.close === 'function' && ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    } catch {}
  }
  trackedAudioContexts.clear();

  // 4. 广播生态级音频终止事件，通知所有播控状态重置 isPlaying 等信号
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('xm-cluster-audio-stop', {
        detail: { timestamp: Date.now(), reason: 'cluster-audio-guardian-reset' }
      }));
    } catch {}
  }
}

/**
 * 初始化安装生态级全局音频守门人
 */
export function installClusterAudioGuardian(): void {
  if (typeof window === 'undefined') return;
  if ((window as any).__XM_AUDIO_GUARDIAN_INSTALLED__) return;
  (window as any).__XM_AUDIO_GUARDIAN_INSTALLED__ = true;

  // 1. 劫持 window.Audio 构造函数，对全生态所有 new Audio() 实施自动纳管
  try {
    const OriginalAudio = window.Audio;
    if (typeof OriginalAudio === 'function') {
      const PatchedAudio = function (this: any, src?: string) {
        const instance = new OriginalAudio(src);
        registerClusterAudio(instance);
        return instance;
      } as any;
      PatchedAudio.prototype = OriginalAudio.prototype;
      window.Audio = PatchedAudio;
    }
  } catch {}

  // 2. 拦截 document.createElement('audio')
  try {
    if (typeof document !== 'undefined' && document.createElement) {
      const origCreateElement = document.createElement;
      document.createElement = function (tagName: string, options?: any) {
        const el = origCreateElement.call(this, tagName, options);
        if (typeof tagName === 'string' && tagName.toLowerCase() === 'audio') {
          registerClusterAudio(el as HTMLAudioElement);
        }
        return el;
      };
    }
  } catch {}

  // 3. 劫持 AudioContext / webkitAudioContext 构造函数，防止底层 Web Audio 引擎声轨残留
  try {
    const OriginalCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (typeof OriginalCtx === 'function') {
      const PatchedCtx = function (this: any, options?: any) {
        const ctx = new OriginalCtx(options);
        trackedAudioContexts.add(ctx);
        return ctx;
      } as any;
      PatchedCtx.prototype = OriginalCtx.prototype;
      window.AudioContext = PatchedCtx;
      if ((window as any).webkitAudioContext) {
        (window as any).webkitAudioContext = PatchedCtx;
      }
    }
  } catch {}

  // 4. 监听 Vite HMR 开发热更新事件与页面销毁事件
  //    模块级热更新只清孤儿（保留常驻主播放器）；整页刷新 / 卸载全部终止
  window.addEventListener('vite:beforeUpdate', stopOrphanClusterAudio);
  window.addEventListener('vite:beforeFullReload', stopAllClusterAudio);
  window.addEventListener('pagehide', stopAllClusterAudio);
  window.addEventListener('beforeunload', stopAllClusterAudio);

  // 5. 挂接模块级 Vite HMR 钩子 (若当前编译环境支持)
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as any).hot) {
      (import.meta as any).hot.on('vite:beforeUpdate', stopOrphanClusterAudio);
      (import.meta as any).hot.on('vite:beforeFullReload', stopAllClusterAudio);
      (import.meta as any).hot.dispose(stopOrphanClusterAudio);
    }
  } catch {}
}

// 模块自执行初始化守门人
installClusterAudioGuardian();
