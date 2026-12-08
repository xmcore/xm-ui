import { createSignal, onSettled, JSX, ParentProps, omit, Show } from '../utils/solidCompat';

/** 吸附边：顶 / 底，一套零件两端复用 */
export type StickyEdge = 'top' | 'bottom';
/** glass=吸边玻璃态（工具条）；plain=纯色无毛玻璃（会话折叠条等） */
export type StickyEffect = 'glass' | 'plain';

export interface StickyProps extends ParentProps {
  /** 吸附边，默认 top */
  edge?: StickyEdge;
  /** 距滚动视口吸附边的偏移；顶边默认 titlebar，底边默认 0 */
  offset?: string;
  /**
   * @deprecated 请用 `offset`；仅 edge=top 时作为偏移兼容旧调用
   */
  top?: string;
  /** 层叠顺序，默认 20 */
  zIndex?: string | number;
  /** 吸边视觉，默认 glass */
  effect?: StickyEffect;
  class?: string;
  style?: JSX.CSSProperties;
}

/** @deprecated 使用 StickyProps（字段完全兼容） */
export type StickyTopProps = StickyProps;

function getScrollParent(element: HTMLElement | null): HTMLElement | null {
  if (!element) return null;
  let parent = element.parentElement;
  while (parent) {
    if (parent === document.body || parent === document.documentElement) break;
    const overflowY = window.getComputedStyle(parent).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
      return parent;
    }
    parent = parent.parentElement;
  }
  const mainScroll = document.querySelector(
    '#xm-console-main-scroll .xm-scrollbar, #xm-console-main-scroll .custom-scrollbar-viewport, #xm-console-main-scroll'
  ) as HTMLElement | null;
  return mainScroll;
}

function resolveOffsetPx(
  raw: string | number | undefined,
  edge: StickyEdge,
  element: HTMLElement,
): number {
  const fallback = edge === 'top' ? 'var(--xm-titlebar-height, 32px)' : '0px';
  const str = String(raw ?? fallback).trim();
  if (/^-?\d+(\.\d+)?(px)?$/.test(str)) return parseFloat(str);
  try {
    const dummy = document.createElement('div');
    dummy.style.position = 'absolute';
    dummy.style.visibility = 'hidden';
    if (edge === 'top') dummy.style.top = str;
    else dummy.style.bottom = str;
    element.appendChild(dummy);
    const computed = parseFloat(
      edge === 'top' ? getComputedStyle(dummy).top : getComputedStyle(dummy).bottom,
    );
    element.removeChild(dummy);
    if (!Number.isNaN(computed)) return computed;
  } catch { /* ignore */ }
  return edge === 'top' ? 32 : 0;
}

function StickyImpl(props: StickyProps) {
  const others = omit(props, 'edge', 'offset', 'top', 'zIndex', 'effect', 'class', 'style', 'children');
  const edge = () => props.edge ?? 'top';
  const effect = () => props.effect ?? 'glass';
  const zi = () => props.zIndex ?? 20;
  const offsetCss = () => {
    if (props.offset != null) return props.offset;
    if (edge() === 'top') return props.top ?? 'var(--xm-titlebar-height, 32px)';
    return '0px';
  };

  const [isStuck, setIsStuck] = createSignal(false);
  let sentinelRef: HTMLDivElement | undefined;

  onSettled(() => {
    if (!sentinelRef) return;
    const scrollParent = getScrollParent(sentinelRef);
    const edgeNow = edge();
    const offsetPx = resolveOffsetPx(offsetCss(), edgeNow, sentinelRef);
    const rootMargin =
      edgeNow === 'top' ? `${-offsetPx}px 0px 0px 0px` : `0px 0px ${-offsetPx}px 0px`;

    const measure = () => {
      if (!sentinelRef) return;
      const sentinelRect = sentinelRef.getBoundingClientRect();
      if (scrollParent) {
        const parentRect = scrollParent.getBoundingClientRect();
        if (edgeNow === 'top') {
          setIsStuck(sentinelRect.top <= parentRect.top + offsetPx);
        } else {
          setIsStuck(sentinelRect.bottom >= parentRect.bottom - offsetPx);
        }
      } else if (edgeNow === 'top') {
        setIsStuck(sentinelRect.top <= offsetPx);
      } else {
        setIsStuck(sentinelRect.bottom >= window.innerHeight - offsetPx);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => setIsStuck(!entry.isIntersecting),
      { root: scrollParent, rootMargin, threshold: [0, 1] },
    );
    observer.observe(sentinelRef);
    const scrollTarget: HTMLElement | Window = scrollParent || window;
    scrollTarget.addEventListener('scroll', measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      scrollTarget.removeEventListener('scroll', measure);
    };
  });

  const stuckGlass = (): JSX.CSSProperties => {
    if (effect() !== 'glass' || !isStuck()) return {};
    const edgeBorder =
      edge() === 'top'
        ? {
            'border-bottom':
              '1px solid color-mix(in srgb, var(--border, rgba(0,0,0,0.1)) 40%, transparent)',
            'box-shadow':
              '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.05)',
          }
        : {
            'border-top':
              '1px solid color-mix(in srgb, var(--border, rgba(0,0,0,0.1)) 40%, transparent)',
            'box-shadow':
              '0 -4px 6px -1px rgba(0, 0, 0, 0.05), 0 -2px 4px -2px rgba(0, 0, 0, 0.05)',
          };
    return {
      'background-color':
        'color-mix(in srgb, var(--bg-base, var(--bg-page, #ffffff)) 85%, transparent)',
      'backdrop-filter': 'blur(16px) saturate(150%)',
      '-webkit-backdrop-filter': 'blur(16px) saturate(150%)',
      ...edgeBorder,
    };
  };

  const stickyPosStyle = (): JSX.CSSProperties =>
    edge() === 'top'
      ? { top: offsetCss(), bottom: 'auto' }
      : { bottom: offsetCss(), top: 'auto' };

  const sentinel = (
    <div
      ref={sentinelRef}
      style={{
        height: '1px',
        ...(edge() === 'top'
          ? { 'margin-top': '-1px' }
          : { 'margin-bottom': '-1px' }),
        visibility: 'hidden',
        'pointer-events': 'none',
      }}
    />
  );

  const body = (
    <div
      class={`sticky transition-all duration-300 ${isStuck() ? 'is-stuck' : ''} ${props.class ?? ''}`}
      style={{
        ...stickyPosStyle(),
        'z-index': zi() as string | number,
        ...stuckGlass(),
        ...props.style,
      }}
      {...others}
    >
      <Show when={effect() === 'glass' && isStuck()}>
        <div
          style={{
            position: 'absolute',
            left: '0',
            right: '0',
            height: '32px',
            ...(edge() === 'top'
              ? { bottom: '100%' }
              : { top: '100%' }),
            'background-color':
              'color-mix(in srgb, var(--bg-base, var(--bg-page, #ffffff)) 85%, transparent)',
            'backdrop-filter': 'blur(16px) saturate(150%)',
            '-webkit-backdrop-filter': 'blur(16px) saturate(150%)',
            'pointer-events': 'none',
          }}
        />
      </Show>
      {props.children}
    </div>
  );

  return (
    <>
      {edge() === 'top' ? (
        <>
          {sentinel}
          {body}
        </>
      ) : (
        <>
          {body}
          {sentinel}
        </>
      )}
    </>
  );
}

/** 统一吸边零件：`edge="top"|"bottom"` + `offset` + `effect` */
export const Sticky = StickyImpl;
/** 兼容旧名；等价于 `<Sticky edge="top" />` */
export const StickyTop = StickyImpl;
