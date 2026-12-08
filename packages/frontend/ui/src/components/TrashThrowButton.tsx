/**
 * TrashThrowButton — 垃圾桶抛物线投掷删除动画按钮
 * 点击删除图标后，目标元素（卡片/列表行/自定义节点）沿贝塞尔抛物线飞入并缩放投入掀盖的垃圾桶图标中，
 * 伴随桶盖自动掀合、Q弹挤压反馈与微粒碎屑溅射，动画完成后触发删除回调。
 * 严格遵循 SolidJS 2.0 规范、单文件 ≤ 300 行与零原生 confirm 铁律。
 */
import { createSignal, onCleanup, Show, For } from 'solid-js';
import { Portal } from 'solid-js/web';
import { Popconfirm } from './Popconfirm';
import type { FlyingGhost, TrashSpark, TrashThrowButtonProps } from './trashThrowTypes';

export type { TrashThrowButtonProps };

let ghostUid = 0;

export function TrashThrowButton(props: TrashThrowButtonProps) {
  const [phase, setPhase] = createSignal<'idle' | 'opening' | 'swallowing'>('idle');
  const [ghost, setGhost] = createSignal<FlyingGhost | null>(null);
  const [sparks, setSparks] = createSignal<TrashSpark[]>([]);
  let btnRef: HTMLButtonElement | undefined;
  let rafId: number | undefined;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const cleanupAnim = () => {
    if (rafId !== undefined) {
      cancelAnimationFrame(rafId);
      rafId = undefined;
    }
    if (settleTimer !== undefined) {
      clearTimeout(settleTimer);
      settleTimer = undefined;
    }
  };

  onCleanup(cleanupAnim);

  const resolveTargetElement = (): HTMLElement | null => {
    if (typeof props.targetEl === 'function') {
      const el = props.targetEl();
      if (el) return el;
    } else if (props.targetEl) {
      return props.targetEl;
    }
    if (props.targetSelector && typeof document !== 'undefined') {
      const found = document.querySelector<HTMLElement>(props.targetSelector);
      if (found) return found;
    }
    if (btnRef) {
      const nearest = btnRef.closest<HTMLElement>('[data-trash-target]');
      if (nearest) return nearest;
    }
    return null;
  };

  const runThrowAnimation = () => {
    if (props.disabled || phase() !== 'idle' || !btnRef) return;
    cleanupAnim();

    const target = resolveTargetElement();
    const trashRect = btnRef.getBoundingClientRect();
    const targetRect = target ? target.getBoundingClientRect() : trashRect;

    const startX = targetRect.left + targetRect.width / 2;
    const startY = targetRect.top + targetRect.height / 2;
    const endX = trashRect.left + trashRect.width / 2;
    const endY = trashRect.top + trashRect.height / 2;

    const cloneW = target ? Math.min(targetRect.width, 320) : 112;
    const cloneH = target ? Math.min(targetRect.height, 140) : 34;

    let html = '';
    if (target) {
      const cloned = target.cloneNode(true) as HTMLElement;
      cloned.style.margin = '0';
      cloned.style.width = `${targetRect.width}px`;
      cloned.style.height = `${targetRect.height}px`;
      cloned.style.pointerEvents = 'none';
      html = cloned.outerHTML;
    } else {
      const text = props.fallbackGhostText || props.label || '已移除项目';
      html = `<div style="padding:6px 12px;border-radius:10px;background:#fff;border:1px solid #fecaca;color:#dc2626;font-size:12px;font-weight:600;box-shadow:0 8px 20px rgba(239,68,68,0.16);white-space:nowrap;">${text}</div>`;
    }

    const id = ++ghostUid;
    const duration = Math.max(280, props.duration ?? 540);
    const arc = props.arcHeight ?? 76;
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - arc;
    const startTime = performance.now();

    setPhase('opening');

    const step = (now: number) => {
      const rawT = Math.min(1, (now - startTime) / duration);
      // easeInOutCubic
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      const omt = 1 - t;
      const x = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
      const y = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;
      const scale = Math.max(0.14, 1 - t * 0.84);
      const rotate = -22 * t;
      const opacity = rawT > 0.78 ? Math.max(0, 1 - (rawT - 0.78) / 0.22) : 0.96;

      setGhost({ id, html, width: cloneW, height: cloneH, x, y, scale, rotate, opacity });

      if (rawT < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setGhost(null);
        setPhase('swallowing');
        setSparks([
          { id: 1, dx: -14, dy: -16, color: '#ef4444' },
          { id: 2, dx: 14, dy: -18, color: '#f97316' },
          { id: 3, dx: -8, dy: -22, color: '#fca5a5' },
          { id: 4, dx: 9, dy: -13, color: '#fb7185' },
        ]);
        void props.onDelete?.();
        settleTimer = setTimeout(() => {
          setSparks([]);
          setPhase('idle');
        }, 360);
      }
    };

    rafId = requestAnimationFrame(step);
  };

  const handleClick = (e: MouseEvent) => {
    if (props.disabled) return;
    props.onClick?.(e);
    if (!props.confirmTitle) {
      e.stopPropagation();
      runThrowAnimation();
    }
  };

  const sizeClass = () => {
    const s = props.size ?? 'sm';
    const hasText = Boolean(props.children);
    if (!hasText) {
      if (s === 'lg') return 'w-9 h-9 text-base rounded-xl';
      if (s === 'md') return 'w-8 h-8 text-sm rounded-lg';
      return 'w-7 h-7 text-xs rounded-lg';
    }
    if (s === 'lg') return 'h-9 px-3.5 text-sm gap-2 rounded-xl';
    if (s === 'md') return 'h-8 px-3 text-xs gap-1.5 rounded-lg';
    return 'h-7 px-2.5 text-xs gap-1.5 rounded-lg';
  };

  const variantClass = () => {
    const v = props.variant ?? 'soft';
    if (v === 'icon') {
      return 'bg-transparent text-gray-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200';
    }
    if (v === 'pill') {
      return 'bg-red-500 text-white hover:bg-red-600 border border-red-500 shadow-sm rounded-full';
    }
    return 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200';
  };

  const buttonNode = (
    <button
      ref={btnRef}
      type="button"
      disabled={props.disabled}
      onClick={handleClick}
      aria-label={props.label || '删除'}
      title={props.label || '点击投入垃圾桶'}
      class={[
        'xm-trash-btn relative inline-flex items-center justify-center shrink-0 whitespace-nowrap font-medium select-none cursor-pointer transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
        sizeClass(),
        variantClass(),
        {
          'xm-trash-swallowing': phase() === 'swallowing',
          'xm-trash-opening': phase() === 'opening',
        },
        props.class || '',
      ]}
    >
      <style>{`
        @keyframes xm-trash-bounce {
          0% { transform: scale(1, 1); }
          30% { transform: scale(1.18, 0.84); }
          65% { transform: scale(0.94, 1.08); }
          100% { transform: scale(1, 1); }
        }
        @keyframes xm-trash-spark {
          0% { transform: translate(0, 0) scale(1); opacity: 1; }
          100% { transform: translate(var(--sx), var(--sy)) scale(0.2); opacity: 0; }
        }
        .xm-trash-swallowing .xm-trash-svg {
          animation: xm-trash-bounce 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .xm-trash-lid {
          transform-origin: 4px 6px;
          transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .xm-trash-btn:hover .xm-trash-lid,
        .xm-trash-opening .xm-trash-lid {
          transform: rotate(-34deg) translate(-1px, -1px);
        }
        .xm-trash-spark-dot {
          animation: xm-trash-spark 0.36s ease-out forwards;
        }
      `}</style>

      <span class="relative inline-flex items-center justify-center shrink-0">
        <svg class="xm-trash-svg w-4 h-4 overflow-visible" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <g class="xm-trash-lid">
            <path d="M3 6h18" />
            <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
          </g>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>

        <For keyed={false} each={sparks()}>
          {(sp) => (
            <span
              class="xm-trash-spark-dot absolute w-1.5 h-1.5 rounded-full pointer-events-none"
              style={{
                background: sp().color,
                '--sx': `${sp().dx}px`,
                '--sy': `${sp().dy}px`,
              }}
            />
          )}
        </For>
      </span>

      <Show when={(props.variant ?? 'soft') !== 'icon' && props.children}>
        <span>{props.children}</span>
      </Show>

      <Show when={ghost()}>
        {(g) => (
          <Portal>
            <div
              class="fixed top-0 left-0 pointer-events-none z-[9999]"
              style={{
                transform: `translate3d(${g().x}px, ${g().y}px, 0) translate(-50%, -50%) scale(${g().scale}) rotate(${g().rotate}deg)`,
                opacity: g().opacity,
                width: `${g().width}px`,
                'max-height': `${g().height}px`,
                overflow: 'hidden',
                'transform-origin': 'center center',
                'will-change': 'transform, opacity',
              }}
              innerHTML={g().html}
            />
          </Portal>
        )}
      </Show>
    </button>
  );

  return (
    <Show when={props.confirmTitle} fallback={buttonNode}>
      <Popconfirm
        title={props.confirmTitle!}
        description={props.confirmDescription}
        okText="确认删除"
        cancelText="取消"
        okVariant="danger"
        onConfirm={() => runThrowAnimation()}
      >
        {buttonNode}
      </Popconfirm>
    </Show>
  );
}

export default TrashThrowButton;
