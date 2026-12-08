import { type JSX, createSignal, Show, Portal, onCleanup } from '../../utils/solidCompat';
import { polygonToSvgPoints } from '../DualFilterModeToggle/slabGeometry';
import { measureCrossRefLink, softCurvePath, type MeasureResult } from './crossRefMeasure';

export type CrossRefTargetAnchor = 'start' | 'center' | 'end';
export type CrossRefEdge = 'top' | 'bottom' | 'left' | 'right';
export type CrossRefSourceAnchor = CrossRefEdge | 'auto';

export interface CrossRefChipProps {
  targetId: string;
  targetAnchor?: CrossRefTargetAnchor;
  targetEdge?: CrossRefEdge | 'auto';
  sourceAnchor?: CrossRefSourceAnchor;
  children: JSX.Element | string;
  title?: string;
  class?: string;
}

const FLASH_CLASS = 'xm-cross-ref-flash';
const SOURCE_ACTIVE = 'xm-cross-ref-source-active';
const TARGET_ACTIVE = 'xm-cross-ref-target-active';

let stylesInjected = false;

function ensureCrossRefStyles() {
  if (stylesInjected || typeof document === 'undefined') return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    @keyframes xm-cross-ref-pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(var(--brand-rgb), 0); }
      50% { box-shadow: inset 0 0 0 3px rgba(var(--brand-rgb), 0.18); }
    }
    .${FLASH_CLASS} { animation: xm-cross-ref-pulse 0.9s ease-in-out 2; border-color: var(--brand) !important; }
    .${SOURCE_ACTIVE} {
      border-color: var(--brand) !important;
      box-shadow: inset 0 0 0 2px rgba(var(--brand-rgb), 0.14);
    }
    .${TARGET_ACTIVE} {
      border-color: rgba(var(--brand-rgb), 0.55) !important;
      box-shadow: inset 0 0 0 2px rgba(var(--brand-rgb), 0.16);
      transition: box-shadow 0.15s ease, border-color 0.15s ease;
    }
  `;
  document.head.appendChild(style);
}

const ARROW_MARKER = 'xm-cross-ref-arrowhead';

export function CrossRefChip(props: CrossRefChipProps) {
  let chipEl: HTMLSpanElement | undefined;
  let activeTarget: HTMLElement | null = null;
  const [link, setLink] = createSignal<MeasureResult | null>(null);

  const clearTargetHighlight = () => {
    activeTarget?.classList.remove(TARGET_ACTIVE);
    activeTarget = null;
  };

  const anchor = () => props.targetAnchor ?? 'center';
  const targetEdge = () => props.targetEdge ?? 'auto';
  const sourceAnchor = () => props.sourceAnchor ?? 'auto';

  const refreshLine = () => {
    if (!chipEl) return;
    const m = measureCrossRefLink(
      chipEl,
      props.targetId,
      anchor(),
      targetEdge(),
      sourceAnchor(),
    );
    setLink(m);
    clearTargetHighlight();
    if (m) {
      const target = document.getElementById(props.targetId);
      if (target && !m.useSlabOutline) {
        activeTarget = target;
        target.classList.add(TARGET_ACTIVE);
      }
    }
  };

  const clearVisualState = () => {
    chipEl?.classList.remove(SOURCE_ACTIVE);
    clearTargetHighlight();
  };

  const deactivate = () => {
    setLink(null);
    clearVisualState();
  };

  const scrollToTarget = () => {
    ensureCrossRefStyles();
    const target = document.getElementById(props.targetId);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add(FLASH_CLASS);
    window.setTimeout(() => target.classList.remove(FLASH_CLASS), 2200);
  };

  const onWinChange = () => refreshLine();
  const bindWindow = () => {
    window.addEventListener('scroll', onWinChange, true);
    window.addEventListener('resize', onWinChange);
  };
  const unbindWindow = () => {
    window.removeEventListener('scroll', onWinChange, true);
    window.removeEventListener('resize', onWinChange);
  };

  onCleanup(() => {
    unbindWindow();
    clearVisualState();
  });

  const activate = () => {
    ensureCrossRefStyles();
    chipEl?.classList.add(SOURCE_ACTIVE);
    refreshLine();
    bindWindow();
  };

  return (
    <>
      <span
        ref={(el) => {
          chipEl = el;
        }}
        role="button"
        tabIndex={0}
        title={props.title || `查看：${typeof props.children === 'string' ? props.children : props.targetId}`}
        class={[
          'inline-flex align-baseline mx-0.5 px-1.5 py-px rounded-md text-[11px] font-bold cursor-pointer select-none transition-[colors,box-shadow,border-color] duration-150',
          'bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.28)]',
          'hover:bg-[rgba(var(--brand-rgb),0.14)] hover:border-[rgba(var(--brand-rgb),0.4)]',
          props.class,
        ]}
        onMouseEnter={activate}
        onMouseLeave={() => {
          deactivate();
          unbindWindow();
        }}
        onFocus={activate}
        onBlur={() => {
          deactivate();
          unbindWindow();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            scrollToTarget();
          }
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          scrollToTarget();
        }}
      >
        {props.children}
      </span>
      <Show when={link()}>
        {(m) => (
          <Portal>
            <svg
              class="fixed inset-0 pointer-events-none z-[9997] w-full h-full"
              aria-hidden="true"
            >
              <defs>
                <marker
                  id={ARROW_MARKER}
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="5"
                  orient="auto"
                  markerUnits="strokeWidth"
                >
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--brand)" fill-opacity="0.82" />
                </marker>
              </defs>
              <Show when={m().outline}>
                {(pts) => (
                  <polygon
                    points={polygonToSvgPoints(pts())}
                    fill="rgba(var(--brand-rgb), 0.06)"
                    stroke="var(--brand)"
                    stroke-width="1.5"
                    stroke-opacity="0.55"
                    stroke-linejoin="round"
                  />
                )}
              </Show>
              <path
                d={softCurvePath(m().line)}
                fill="none"
                stroke="var(--brand)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-opacity="0.52"
                marker-end={`url(#${ARROW_MARKER})`}
              />
              <circle
                cx={m().line.x1}
                cy={m().line.y1}
                r="3.5"
                fill="var(--bg-card, #fff)"
                stroke="var(--brand)"
                stroke-width="1.75"
                opacity="0.95"
              />
              <circle cx={m().line.x1} cy={m().line.y1} r="1.25" fill="var(--brand)" opacity="0.9" />
            </svg>
          </Portal>
        )}
      </Show>
    </>
  );
}