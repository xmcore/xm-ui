import { createSignal } from 'solid-js';

// 全局单例 HTMLAudioElement
let globalAudioInstance: HTMLAudioElement | null = null;

// 全局响应式状态：当前播放/加载中的语音标识与状态
export const [activeVoiceKey, setActiveVoiceKey] = createSignal<string | null>(null);
export const [isVoicePlaying, setIsVoicePlaying] = createSignal<boolean>(false);
export const [isVoiceLoading, setIsVoiceLoading] = createSignal<boolean>(false);

/**
 * 全局可配置的后端音频 API 基础路径，默认指向 某内部产品 端口 42041
 */
let globalAudioBaseUrl = 'http://127.0.0.1:42041';

export function setAudioBaseUrl(base: string) {
  if (base) {
    globalAudioBaseUrl = base.replace(/\/+$/, '');
  }
}

/**
 * 将相对路径多媒体 URL 规整为前端可直接播放的绝对或安全 URL
 */
export function formatAudioUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  // 在桌面端 (Tauri) 或开发服务器 (localhost:40041) 环境下，相对路径 /api/... 需定向到本地 42041 微服务
  if (typeof window !== 'undefined') {
    const isTauri = !!(
      (window as any).__TAURI__ ||
      (window as any).__TAURI_METADATA__ ||
      window.location.hostname === 'tauri.localhost' ||
      window.location.protocol === 'tauri:'
    );
    const port = (window as any).__XM_PORT__ || 42041;
    const base = isTauri || window.location.port !== String(port)
      ? `http://127.0.0.1:${port}`
      : '';
    if (trimmed.startsWith('/')) {
      return base ? `${base}${trimmed}` : trimmed;
    }
  }
  return trimmed.startsWith('/') ? `${globalAudioBaseUrl}${trimmed}` : trimmed;
}

/**
 * 停止当前正在播放或加载的语音
 */
export function stopVoice() {
  if (globalAudioInstance) {
    try {
      globalAudioInstance.onended = null;
      globalAudioInstance.onerror = null;
      globalAudioInstance.pause();
      globalAudioInstance.currentTime = 0;
    } catch {}
    globalAudioInstance = null;
  }
  setActiveVoiceKey(null);
  setIsVoicePlaying(false);
  setIsVoiceLoading(false);
}

/**
 * 播放指定 URL 的微信语音音频（保证全局独占）
 * @param url 音频链接（支持绝对地址或 /api/chat/media/voice_xxx.wav）
 * @param voiceKey 语音条目的唯一标识（如 svr_id 或 content 文本）
 */
export async function playVoice(url: string, voiceKey: string): Promise<boolean> {
  if (!url) return false;

  // 1. 若当前正在播放同一语音，再次点击视为暂停
  if (activeVoiceKey() === voiceKey && isVoicePlaying()) {
    stopVoice();
    return false;
  }

  // 2. 停掉之前正在播放的任意音频
  stopVoice();

  setActiveVoiceKey(voiceKey);
  setIsVoiceLoading(true);

  try {
    const fullUrl = formatAudioUrl(url);
    console.info('[WechatVoicePlayer] 正在加载并播放微信语音:', { url, fullUrl, voiceKey });
    const audio = new Audio(fullUrl);
    globalAudioInstance = audio;

    audio.onended = () => {
      if (activeVoiceKey() === voiceKey) {
        stopVoice();
      }
    };

    audio.onerror = (e) => {
      // 1. 若音频其实已开始播放或处于有效可播状态，忽略偶发的底层连接探测或子请求关闭事件
      if (audio.currentTime > 0 || !audio.paused || audio.readyState >= 2) {
        return;
      }
      // 2. 若仅为客户端/用户切换导致的主动中止 (MEDIA_ERR_ABORTED = 1)，属于正常控制流非报错
      if (audio.error && audio.error.code === 1) {
        return;
      }
      console.warn('[WechatVoicePlayer] 音频加载错误 (网络或文件不存在):', fullUrl, e);
      if (activeVoiceKey() === voiceKey) {
        stopVoice();
      }
    };

    await audio.play();
    setIsVoiceLoading(false);
    setIsVoicePlaying(true);
    return true;
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return false;
    }
    console.warn('[WechatVoicePlayer] 音频播放失败:', err);
    if (activeVoiceKey() === voiceKey) {
      stopVoice();
    }
    return false;
  }
}

/**
 * 带有异步解析兜底的语音播放
 * 当消息暂无静态 URL 时，通过 resolver 异步拉取真实音频 URL 并拉起播放
 */
export async function playVoiceWithResolver(
  directUrl: string | undefined,
  voiceKey: string,
  resolver?: () => Promise<string | null | undefined>
): Promise<boolean> {
  // 若当前正在播放，切换为暂停
  if (activeVoiceKey() === voiceKey && (isVoicePlaying() || isVoiceLoading())) {
    stopVoice();
    return false;
  }

  stopVoice();

  if (directUrl) {
    return playVoice(directUrl, voiceKey);
  }

  if (!resolver) {
    return false;
  }

  setActiveVoiceKey(voiceKey);
  setIsVoiceLoading(true);

  try {
    const resolvedUrl = await resolver();
    if (!resolvedUrl || activeVoiceKey() !== voiceKey) {
      if (activeVoiceKey() === voiceKey) stopVoice();
      return false;
    }
    setIsVoiceLoading(false);
    return playVoice(resolvedUrl, voiceKey);
  } catch (e) {
    console.warn('[WechatVoicePlayer] 动态解析语音失败:', e);
    if (activeVoiceKey() === voiceKey) stopVoice();
    return false;
  }
}
