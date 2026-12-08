/**
 * Three.js 3D 能量调度球体组件（支持四态脉冲、拖拽旋转、点击触发冲击波与 WebGL 降级）
 */
import { Show, createEffect, createSignal, onSettled } from 'solid-js';
import { Tag } from '../../Tag';
import { NexusSphereEngine, type NexusSphereEngineOptions, type SpherePhase } from './nexusSphereEngine';

export { NexusSphereEngine, type NexusSphereEngineOptions, type SpherePhase };

export interface NexusSphere3DProps {
  /** 能量球运行阶段 */
  phase: SpherePhase;
  /** 底部悬浮 HUD 胶囊主文案（不传或为空时不渲染悬浮胶囊） */
  readyLabel?: string;
  /** 下方辅助说明文案 */
  subLabel?: string;
  /** 自定义状态标签文案（默认按 phase 映射） */
  statusTagLabel?: string;
  /** 品牌主色 hex（默认自动读取 --brand CSS 变量） */
  brandColor?: string;
  /** 画布区域高度类名（默认 h-[250px]） */
  heightClass?: string;
  /** 外层附加类名 */
  class?: string;
  /** 点击球体回调 */
  onLaunch?: () => void;
  /** 中心画布容器锚点引用（用于外层流光连线定位） */
  anchorRef?: (el: HTMLDivElement) => void;
}

function readBrandHex(override?: string, el?: Element | null): string {
  if (override) return override;
  if (typeof window === 'undefined') return '#2563eb';
  const target = el || document.documentElement;
  const v =
    getComputedStyle(target).getPropertyValue('--brand').trim() ||
    getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
  return v || '#2563eb';
}

function canWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

const DEFAULT_PHASE_TAG: Record<SpherePhase, string> = {
  idle: '待选源与目标',
  ready: '点击球体启动',
  launching: '跃迁调度中',
  verified: '闭环已落地',
};

export function NexusSphere3D(props: NexusSphere3DProps) {
  let wrapRef: HTMLDivElement | undefined;
  let canvasRef: HTMLCanvasElement | undefined;
  let engine: NexusSphereEngine | null = null;

  const [hovering, setHovering] = createSignal(false);
  const [fallback, setFallback] = createSignal(false);

  onSettled(() => {
    if (!wrapRef || !canvasRef || !canWebGL()) {
      setFallback(true);
      return;
    }
    try {
      engine = new NexusSphereEngine(canvasRef, {
        brandColor: readBrandHex(props.brandColor, wrapRef),
        onSphereClick: () => props.onLaunch?.(),
        onHoverChange: (h) => setHovering(h),
      });
      engine.setPhase(props.phase);
      const rect = wrapRef.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        engine.resize(rect.width, rect.height);
      }

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) engine?.resize(width, height);
        }
      });
      ro.observe(wrapRef);

      return () => {
        ro.disconnect();
        engine?.destroy();
        engine = null;
      };
    } catch {
      setFallback(true);
      return undefined;
    }
  });

  createEffect(
    () => props.phase,
    (p) => {
      engine?.setPhase(p);
      if (p === 'launching') {
        engine?.triggerShockwave();
      }
    },
  );

  createEffect(
    () => props.brandColor,
    (c) => {
      engine?.setBrandColor(readBrandHex(c || undefined, wrapRef));
    },
  );

  return (
    <div class={['relative flex flex-col items-center justify-center w-full select-none', props.class]}>
      {/* 球体主画布区域（同时作为两侧连线汇聚的中心锚点） */}
      <div
        ref={(el) => {
          wrapRef = el;
          props.anchorRef?.(el);
        }}
        class={[
          'relative w-full flex items-center justify-center rounded-2xl overflow-hidden',
          props.heightClass || 'h-[250px]',
        ]}
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(var(--brand-rgb,37,99,235),0.10) 0%, rgba(var(--brand-rgb,37,99,235),0.02) 55%, transparent 78%)',
        }}
      >
        <Show
          when={!fallback()}
          fallback={
            <div
              role="button"
              tabindex={0}
              onClick={() => props.onLaunch?.()}
              class="w-36 h-36 rounded-full cursor-pointer flex items-center justify-center transition-transform duration-300 hover:scale-105 shadow-lg"
              style={{
                background:
                  'radial-gradient(circle at 35% 30%, #ffffff 0%, var(--brand) 52%, color-mix(in srgb, var(--brand) 65%, #0f172a) 100%)',
              }}
            >
              <span class="i-carbon-play-filled-alt text-white text-2xl" />
            </div>
          }
        >
          <canvas ref={canvasRef} class="w-full h-full block" />
        </Show>

        {/* 悬浮全息 HUD 状态胶囊 */}
        <Show when={props.readyLabel}>
          <div
            class={[
              'pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 transition-all duration-200 flex items-center gap-1.5 px-3 py-1 rounded-full bg-[rgba(255,255,255,0.92)] border shadow-sm',
              hovering() || props.phase === 'ready' || props.phase === 'launching'
                ? 'border-[rgba(var(--brand-rgb,37,99,235),0.45)] opacity-100 translate-y-0'
                : 'border-[rgba(229,231,235,0.8)] opacity-85',
            ]}
          >
            <span
              class={[
                'w-1.5 h-1.5 rounded-full',
                props.phase === 'launching'
                  ? 'bg-[var(--brand)] animate-ping'
                  : props.phase === 'verified' || props.phase === 'ready'
                    ? 'bg-[var(--brand)]'
                    : 'bg-gray-300',
              ]}
            />
            <span class="text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {props.readyLabel}
            </span>
          </div>
        </Show>
      </div>

      {/* 球体下方简明说明 */}
      <div class="mt-2 flex items-center justify-center gap-2 text-[11px] text-[var(--text-muted)]">
        <Tag type={props.phase === 'verified' ? 'brand' : 'default'} variant="outline">
          {props.statusTagLabel ?? DEFAULT_PHASE_TAG[props.phase]}
        </Tag>
        <Show when={props.subLabel}>
          <span class="truncate max-w-[240px]">{props.subLabel}</span>
        </Show>
      </div>
    </div>
  );
}
