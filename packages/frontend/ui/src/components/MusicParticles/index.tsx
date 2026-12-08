import { onSettled, createEffect, createSignal, createMemo } from '../../utils/solidCompat';
import { isTrueMobile } from '@xmcore/utils';
import { useKeepAliveActive } from '../KeepAlive';
import { MusicParticlesProps } from './types';
import { initParticlesEngine } from './particlesEngine';

let globalActiveParticleCount = 0;
const getMaxParticles = () => {
  if (typeof window === 'undefined') return 16;
  return (isTrueMobile() || (window.innerWidth && window.innerWidth <= 768)) ? 8 : 16;
};

export function MusicParticles(props: MusicParticlesProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let containerRef: HTMLDivElement | undefined;
  const [engine, setEngine] = createSignal<ReturnType<typeof initParticlesEngine> | null>(null);
  let acquiredSlot = false;

  const isKeepAliveActive = useKeepAliveActive();
  const isComponentActive = () => {
    if (props.active !== undefined) {
      return typeof props.active === 'function' ? props.active() : Boolean(props.active);
    }
    return isKeepAliveActive();
  };

  // Canvas 溢出溢界大小计算：
  // 1. 若外部显式传入 sizeOffset 则绝对优先使用；
  // 2. 移动端 (isTrueMobile)：尺寸贴合手机屏宽 (380px~430px)，杜绝生成 1400px 超大 Canvas 导致 Tile Manager 显存溢出；
  // 3. PC 全屏大唱片 (baseSize >= 180)：画布外延封顶 1024px（P1 性能，避免 WebView2 Tile 爆显存）；
  // 4. 中型卡片 (baseSize >= 100)：保持 600px 广阔外延，绝不裁切粒子；
  // 5. 小型卡片：保持 360px 外延。
  const getSizeOffset = (baseSize: number) => {
    if (typeof props.sizeOffset === 'number') return props.sizeOffset;
    const isMob = typeof window !== 'undefined' && (isTrueMobile() || (window.innerWidth && window.innerWidth <= 768));
    if (isMob) {
      if (typeof window !== 'undefined') {
        const viewportMax = Math.max(window.innerWidth || 390, window.innerHeight || 800);
        const mobDim = baseSize >= 120
          ? Math.min(viewportMax, 1080)
          : Math.min(Math.max(window.innerWidth || 390, 360), 540);
        return Math.max(160, Math.round(mobDim - baseSize));
      }
      return 360;
    }
    if (baseSize >= 180) {
      if (typeof window !== 'undefined') {
        const screenDim = Math.max(640, Math.min(Math.max(window.innerWidth || 1024, window.innerHeight || 768), 1024));
        return Math.max(360, Math.round(screenDim - baseSize));
      }
      return 760;
    }
    if (baseSize >= 100) return 600;
    return 360;
  };

  const shouldRun = createMemo(() => Boolean(props.isPlaying && isComponentActive()));

  onSettled(() => {
    if (!canvasRef) return;

    // 全局限流：超过上限不创建 Canvas 引擎（由上层 FirepowerCompanion CSS 光环兜底）
    if (globalActiveParticleCount >= getMaxParticles()) {
      return;
    }
    globalActiveParticleCount++;
    acquiredSlot = true;

    // 1. 初始化引擎
    const engineInstance = initParticlesEngine(
      canvasRef,
      props.type || 'orbit',
      props.color || '#a855f7',
      props.beatIntensity ?? 1.0,
      props.colors || [],
      (activeType) => {
        props.onActiveTypeChange?.(activeType);
      }
    );

    if (!engineInstance) {
      if (acquiredSlot) {
        globalActiveParticleCount--;
        acquiredSlot = false;
      }
      return;
    }

    // 2. 初始化尺寸
    const initialSize = props.size || 120;
    engineInstance.resize(initialSize, initialSize, getSizeOffset(initialSize));

    if (shouldRun()) {
      engineInstance.start();
    }
    setEngine(engineInstance);

    // 3. 窗口缩放适配
    const handleWindowResize = () => {
      const cur = engine();
      if (!cur) return;
      const s = props.size || 120;
      cur.resize(s, s, getSizeOffset(s));
    };

    window.addEventListener('resize', handleWindowResize);

    return () => {
      window.removeEventListener('resize', handleWindowResize);
      if (acquiredSlot) {
        globalActiveParticleCount--;
        acquiredSlot = false;
      }
      engineInstance.destroy();
    };
  });

  // Solid 2.0 规范两阶段 Effect：播放状态独立响应 (纯 boolean 依赖，杜绝对象引用抖动)
  createEffect(
    () => shouldRun(),
    (running) => {
      const curEngine = engine();
      if (curEngine) {
        if (running) curEngine.start();
        else curEngine.stop();
      }
    }
  );

  // Solid 2.0 规范两阶段 Effect：粒子类型独立响应
  createEffect(
    () => props.type || 'orbit',
    (type) => {
      const curEngine = engine();
      if (curEngine) {
        curEngine.setType(type);
      }
    }
  );

  // Solid 2.0 规范两阶段 Effect：主题与调色板独立响应
  createEffect(
    () => ({
      color: props.color || '#a855f7',
      colors: props.colors,
      beatIntensity: props.beatIntensity ?? 1.0,
    }),
    ({ color, colors, beatIntensity }) => {
      const curEngine = engine();
      if (curEngine) {
        curEngine.setColor(color);
        if (colors) curEngine.setColors(colors);
        curEngine.setBeatIntensity(beatIntensity);
      }
    }
  );

  // Solid 2.0 规范两阶段 Effect：实时歌词独立响应
  createEffect(
    () => props.currentLyricText || '',
    (lyric) => {
      const curEngine = engine();
      if (curEngine) {
        curEngine.setLyricText(lyric);
      }
    }
  );

  // Solid 2.0 规范两阶段 Effect：尺寸独立响应 (纯数值响应，杜绝闭包内创建 memo)
  createEffect(
    () => {
      const s = props.size;
      return s && s > 0 ? s : 120;
    },
    (size) => {
      const curEngine = engine();
      if (curEngine) {
        curEngine.resize(size, size, getSizeOffset(size));
      }
    }
  );

  return (
    <div
      ref={containerRef}
      class={`music-particles-wrapper pointer-events-none ${props.class || ''}`}
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        'z-index': 5,
        ...props.style,
      }}
    >
      <canvas
        ref={canvasRef}
        class="music-particles-canvas pointer-events-none"
        style={{
          display: 'block',
          'pointer-events': 'none',
        }}
      />
    </div>
  );
}

export default MusicParticles;
