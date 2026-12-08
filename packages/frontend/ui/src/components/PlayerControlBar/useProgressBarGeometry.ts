import { onSettled, createSignal, createEffect, Accessor } from '../../utils/solidCompat';
import { useProgressBarWater } from './useProgressBarWater';
import {
  type ArcGeometry,
  elementUserWidth,
  screenXToElementUserX,
  resolveProgressArcLocalCx,
  progressArcYAtX,
} from './progressBarArcMath';

export type { ArcGeometry };
export { progressArcYAtX };

const DISC_SELECTORS =
  '[data-player-disc-anchor], #player-play-pause-btn, .play-btn-vinyl, #mini-disc-cover, #disc-cover-center';

function findTargetDisc(cEl: HTMLElement, variant: 'global' | 'mini'): HTMLElement | null {
  const host = cEl.parentElement;
  if (host) {
    const directCandidates = host.querySelectorAll<HTMLElement>(
      '[data-player-disc-anchor], #player-play-pause-btn, .play-btn-vinyl',
    );
    for (let i = 0; i < directCandidates.length; i++) {
      const el = directCandidates[i];
      if (el.offsetWidth > 0 && el.offsetHeight > 0) return el;
    }
  }

  const scope =
    cEl.closest('.player-bar, .mini-player-container, .mobile-bottom-nav-container, [data-detach-toolbar]') ||
    (variant !== 'global' ? cEl.closest('body') : host?.parentElement) ||
    host;
  if (!scope) return null;

  const btns = scope.querySelectorAll<HTMLElement>(DISC_SELECTORS);
  for (let i = 0; i < btns.length; i++) {
    const b = btns[i];
    if (b.offsetWidth > 0 && b.offsetHeight > 0) return b;
  }
  return null;
}

export function useProgressBarGeometry(
  variant: Accessor<'global' | 'mini'>,
  containerRef: Accessor<HTMLDivElement | undefined>,
  svgRef: Accessor<SVGSVGElement | undefined>,
  controlsCenterX?: Accessor<number | undefined>,
  isStandalone?: Accessor<boolean | undefined>,
  onHostDiscCenterChange?: (barLocalCx: number, atControlsCx: number) => void,
) {
  const [discCenterX, setDiscCenterX] = createSignal(0);
  const [measuredAtControlsCx, setMeasuredAtControlsCx] = createSignal(0);
  const [svgOffsetInHost, setSvgOffsetInHost] = createSignal<number | null>(null);
  const [svgWidth, setSvgWidth] = createSignal(0);
  const { waterOffset } = useProgressBarWater();

  let syncMeasure: (() => void) | undefined;
  let followTransition: (() => void) | undefined;

  // Solid 2.0 两阶段 Effect：当外部 controlsCenterX / 独立模式 / 变体变化时，立即同步重测并追踪过渡帧
  createEffect(
    () => [controlsCenterX?.() ?? 0, Boolean(isStandalone?.()), variant()] as const,
    () => {
      syncMeasure?.();
      followTransition?.();
    },
  );

  onSettled(() => {
    const cEl = containerRef();
    if (!cEl) return;

    let rAFId: number | null = null;
    let followRafId: number | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let lastExecTime = 0;
    const observedResizeEls = new WeakSet<Element>();
    let observedAnchorEl: Element | null = null;
    let ro: ResizeObserver | null = null;
    let anchorMo: MutationObserver | null = null;
    let lazySubtreeMo: MutationObserver | null = null;

    const observeResizeTarget = (el: Element | null | undefined) => {
      if (!ro || !el || observedResizeEls.has(el)) return;
      observedResizeEls.add(el);
      ro.observe(el);
    };

    const bindAnchorObserver = (anchor: Element | null | undefined) => {
      if (!anchor || anchor === observedAnchorEl || typeof MutationObserver === 'undefined') return;
      anchorMo?.disconnect();
      observedAnchorEl = anchor;
      anchorMo = new MutationObserver(() => safeUpdateSize());
      anchorMo.observe(anchor, { attributes: true, attributeFilter: ['style', 'class'] });
    };

    const updateSize = () => {
      const svg = svgRef();
      const curContainer = containerRef();
      if (!curContainer) return;
      const host = curContainer.parentElement;

      if (svg) {
        const width = elementUserWidth(svg);
        if (width > 0 && Math.abs(width - svgWidth()) > 0.5) setSvgWidth(width);
        if (host) {
          const hostLeftInSvg = screenXToElementUserX(svg, host.getBoundingClientRect().left);
          if (hostLeftInSvg != null) {
            const offset = -hostLeftInSvg;
            const prevOffset = svgOffsetInHost();
            if (prevOffset == null || Math.abs(offset - prevOffset) > 0.5) {
              setSvgOffsetInHost(offset);
            }
          }
        }
      }

      const inMobileModal = Boolean(curContainer.closest('.mobile-player-modal'));
      if (inMobileModal && svg) {
        const width = elementUserWidth(svg);
        if (width > 0 && Math.abs(width / 2 - discCenterX()) > 0.5) {
          setDiscCenterX(width / 2);
        }
        return;
      }

      const anchor = host?.querySelector<HTMLElement>('[data-player-center-anchor]');
      if (anchor) {
        observeResizeTarget(anchor);
        bindAnchorObserver(anchor);
      }

      const disc = findTargetDisc(curContainer, variant());
      if (disc && svg) {
        observeResizeTarget(disc);
        if (disc.parentElement) observeResizeTarget(disc.parentElement);
        if (lazySubtreeMo) {
          lazySubtreeMo.disconnect();
          lazySubtreeMo = null;
        }
        const btnRect = disc.getBoundingClientRect();
        if (btnRect.width > 0) {
          const screenCx = btnRect.left + btnRect.width / 2;
          const nextSvgX = screenXToElementUserX(svg, screenCx);
          const curExtCx = controlsCenterX?.() ?? 0;
          if (nextSvgX != null) {
            if (Math.abs(nextSvgX - discCenterX()) > 0.4) setDiscCenterX(nextSvgX);
            if (Math.abs(curExtCx - measuredAtControlsCx()) > 0.4) setMeasuredAtControlsCx(curExtCx);
          }
          if (host && onHostDiscCenterChange) {
            const nextHostX = screenXToElementUserX(host, screenCx);
            if (nextHostX != null && nextHostX > 0) {
              onHostDiscCenterChange(nextHostX, curExtCx);
            }
          }
        }
      }
    };

    const safeUpdateSize = () => {
      if (rAFId !== null) return;
      rAFId = requestAnimationFrame(() => {
        rAFId = null;
        updateSize();
      });
    };

    const startFollowFrames = () => {
      if (followRafId !== null) cancelAnimationFrame(followRafId);
      const start = performance.now();
      const duration = 360;
      let lastTick = 0;
      const step = (now: number) => {
        if (now - lastTick >= 30) {
          lastTick = now;
          updateSize();
        }
        if (now - start < duration) {
          followRafId = requestAnimationFrame(step);
        } else {
          followRafId = null;
          updateSize();
        }
      };
      followRafId = requestAnimationFrame(step);
    };

    syncMeasure = updateSize;
    followTransition = startFollowFrames;

    const throttledResize = () => {
      const now = Date.now();
      if (now - lastExecTime > 60) {
        lastExecTime = now;
        safeUpdateSize();
      }
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(safeUpdateSize, 100);
    };

    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => safeUpdateSize());
      observeResizeTarget(cEl);
      if (cEl.parentElement) observeResizeTarget(cEl.parentElement);
      const svg = svgRef();
      if (svg) observeResizeTarget(svg);
    }

    updateSize();
    safeUpdateSize();

    // 若唱片位于懒加载子树尚未挂载，监听宿主节点插入直至捕获到唱片后自动卸载观察器
    const hostEl = cEl.parentElement;
    if (hostEl && !findTargetDisc(cEl, variant()) && typeof MutationObserver !== 'undefined') {
      lazySubtreeMo = new MutationObserver(() => safeUpdateSize());
      lazySubtreeMo.observe(hostEl, { childList: true, subtree: true });
    }

    window.addEventListener('resize', throttledResize);
    hostEl?.addEventListener('transitionend', safeUpdateSize);

    return () => {
      syncMeasure = undefined;
      followTransition = undefined;
      if (rAFId !== null) cancelAnimationFrame(rAFId);
      if (followRafId !== null) cancelAnimationFrame(followRafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', throttledResize);
      hostEl?.removeEventListener('transitionend', safeUpdateSize);
      ro?.disconnect();
      anchorMo?.disconnect();
      lazySubtreeMo?.disconnect();
    };
  });

  const getArcGeometry = (): ArcGeometry | null => {
    const w = svgWidth() || (typeof window !== 'undefined' ? window.innerWidth - 120 : 400);
    if (w <= 0) return null;

    const localCx = resolveProgressArcLocalCx({
      svgWidth: w,
      isStandalone: isStandalone?.(),
      inMobileModal: Boolean(containerRef()?.closest('.mobile-player-modal')),
      measuredDiscSvgX: discCenterX(),
      measuredAtControlsCx: measuredAtControlsCx(),
      controlsCenterX: controlsCenterX?.(),
      svgOffsetInHost: svgOffsetInHost(),
    });

    if (localCx > 10 && localCx < w - 10) {
      const isMob = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
      const arcWidth = variant() === 'mini' ? 88 : isMob ? 130 : 176;
      const arcHeight = variant() === 'mini' ? 12 : isStandalone?.() ? 14 : isMob ? 16 : 20;
      const x1 = localCx - arcWidth / 2;
      const x2 = localCx + arcWidth / 2;
      const c1 = arcWidth * 0.30;
      const c2 = arcWidth * 0.18;
      const yBase = 8;
      const yPeak = yBase - arcHeight + waterOffset();
      return { w, localCx, x1, x2, c1, c2, yBase, yPeak };
    }
    return null;
  };

  const pathD = (): string => {
    const geo = getArcGeometry();
    if (!geo) {
      const w = svgWidth();
      return `M 0 8 L ${w > 0 ? w.toFixed(1) : 400} 8`;
    }
    const { w, localCx, x1, x2, c1, c2, yBase, yPeak } = geo;
    return `M 0 ${yBase} L ${x1.toFixed(1)} ${yBase} C ${(x1 + c1).toFixed(1)} ${yBase}, ${(localCx - c2).toFixed(1)} ${yPeak}, ${localCx.toFixed(1)} ${yPeak} C ${(localCx + c2).toFixed(1)} ${yPeak}, ${(x2 - c1).toFixed(1)} ${yBase}, ${x2.toFixed(1)} ${yBase} L ${w.toFixed(1)} ${yBase}`;
  };

  const toUserX = (clientX: number): number => {
    const svg = svgRef();
    if (!svg) return clientX;
    return screenXToElementUserX(svg, clientX) ?? clientX;
  };

  return {
    svgWidth,
    getArcGeometry,
    pathD,
    toUserX,
  };
}
