/**
 * CelestialCanvas.tsx - 3D 宇宙天体与观星视界官方声明式 SolidJS 2.0 零件
 * 全生态开箱即用高阶零件，原生驱动 26 款太阳系、深空恒星与原创幻想天体 3A 级渲染
 * 遵循规范：单文件 < 300 行死锁红线、零斜杠透明度、零 Emoji、Solid 2.0 原语规范
 */
import { onSettled, createEffect, on } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { mergeProps } from '../../utils/solidCompat';
import {
  CosmicPlanetEngine,
  type CosmicPlanetConfig,
  type CelestialBodyType,
  type GalaxyBackgroundType,
} from './engines/cosmicPlanet';

export interface CelestialCanvasProps {
  /** 当前展示的天体类型（如 'earth', 'mars', 'jupiter', 'sun', 'cryo_aurora' 等） */
  planetType?: CelestialBodyType;
  /** 高级物理参数覆盖配置 */
  config?: Partial<CosmicPlanetConfig>;
  /** 是否显示前景观景阳台与人物剪影 */
  showPlatform?: boolean;
  /** 浩瀚星空星云背景主题 */
  galaxyBackground?: GalaxyBackgroundType;
  /** 是否开启鼠标惯性旋转与滚轮微距缩放交互，默认为 true */
  interactive?: boolean;
  /** 是否挂起/休眠渲染循环（常配合 useKeepAliveActive 保活休眠） */
  paused?: boolean;
  /** 自定义 CSS 类名 */
  class?: string;
  /** 自定义行内样式 */
  style?: JSX.CSSProperties;
  /** 引擎就绪生命周期回调，可取得底层 CosmicPlanetEngine 实例 */
  onReady?: (engine: CosmicPlanetEngine) => void;
}

export function CelestialCanvas(props: CelestialCanvasProps) {
  let containerRef: HTMLDivElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;
  let engine: CosmicPlanetEngine | null = null;

  const merged = mergeProps(
    {
      planetType: 'earth' as CelestialBodyType,
      interactive: true,
      paused: false,
    },
    props
  );

  onSettled(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return;

    // 1. 初始化引擎实例
    const initialConfig: Partial<CosmicPlanetConfig> = {
      ...(merged.config || {}),
      planetType: merged.planetType,
    };
    if (merged.showPlatform !== undefined) {
      initialConfig.showPlatform = merged.showPlatform;
    }
    if (merged.galaxyBackground !== undefined) {
      initialConfig.galaxyBackground = merged.galaxyBackground;
    }

    try {
      engine = new CosmicPlanetEngine(canvasRef, initialConfig);
      engine.start();

      if (merged.paused) {
        engine.stop();
      }

      props.onReady?.(engine);
    } catch (err) {
      console.warn('CelestialCanvas 初始化引擎异常:', err);
    }

    // 2. 响应式自适应容器尺寸
    const rect = containerRef.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && engine) {
      engine.resize(rect.width, rect.height);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && engine) {
          engine.resize(width, height);
        }
      }
    });
    resizeObserver.observe(containerRef);

    // 3. 遵从 SolidJS 2.0 规范：onSettled 回调末尾统一返回清理函数
    return () => {
      resizeObserver.disconnect();
      if (engine) {
        engine.destroy();
        engine = null;
      }
    };
  });

  // 4. 响应式参数热更新（两阶段读写分离，严禁微任务风暴）
  createEffect(
  () => [merged.planetType, merged.showPlatform, merged.galaxyBackground, merged.config] as const,
  ([planetType, showPlatform, galaxyBackground, config]) => {
        if (!engine) return;
        const updates: Partial<CosmicPlanetConfig> = {
          ...(config || {}),
          planetType,
        };
        if (showPlatform !== undefined) {
          updates.showPlatform = showPlatform;
        }
        if (galaxyBackground !== undefined) {
          updates.galaxyBackground = galaxyBackground;
        }
        engine.updateConfig(updates);
      },
  { defer: true }
);

  // 5. 暂停/恢复渲染循环
  createEffect(
  () => merged.paused,
  (isPaused) => {
        if (!engine) return;
        if (isPaused) {
          engine.stop();
        } else {
          engine.start();
        }
      },
  { defer: true }
);

  return (
    <div
      ref={containerRef}
      class={['relative w-full h-full overflow-hidden bg-slate-50 select-none', merged.class].filter(Boolean).join(' ')}
      style={merged.style}
    >
      <canvas
        ref={canvasRef}
        class="block w-full h-full pointer-events-auto"
      />
    </div>
  );
}
