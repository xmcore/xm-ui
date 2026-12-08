import { createSignal, onSettled } from '../utils/solidCompat';

export type OverscrollDirection = 'down' | 'up';

export interface OverscrollPullOptions {
  /** 拉动方向：down 为顶部下拉，up 为底部上拉 */
  direction: OverscrollDirection;
  /** 是否启用，默认 true */
  enabled?: () => boolean;
  /** 手势监听根容器 */
  container: () => HTMLElement | undefined;
  /** 解析实际滚动容器；不传则默认使用 container 自身 */
  resolveScrollable?: (root: HTMLElement) => HTMLElement | null;
  /** 触发阈值（px），默认 72 */
  threshold?: number;
  /** 最大阻尼拉动距离（px），默认 140 */
  maxPull?: number;
  /** 阻尼系数（0~1），默认 0.55 */
  damping?: number;
  /** 高速甩动触发速度阈值（px/ms），默认 0.6 */
  velocityThreshold?: number;
  /** 是否允许桌面端鼠标左键拖拽，默认 false */
  enableMouseDrag?: boolean;
  /** 达到阈值或高速甩动松手时触发 */
  onTrigger?: (power: number) => void;
  /** 松手结束时回调 */
  onRelease?: (reached: boolean, distance: number) => void;
}

function isAtBoundary(el: HTMLElement | null, direction: OverscrollDirection): boolean {
  if (!el) return true;
  if (direction === 'down') {
    return el.scrollTop <= 1;
  }
  return el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('input, textarea, select, option, [contenteditable="true"]'));
}

/**
 * useOverscrollPull — 通用顶部下拉 / 底部上拉过冲手势 Hook
 *
 * 仅在滚动容器处于顶部（down）或底部（up）边界时接管手势，
 * 提供阻尼拉动距离、进度比例、是否就绪及跟手状态。
 */
export function useOverscrollPull(options: OverscrollPullOptions) {
  const threshold = () => options.threshold ?? 72;
  const maxPull = () => options.maxPull ?? 140;
  const damping = () => options.damping ?? 0.55;
  const velThreshold = () => options.velocityThreshold ?? 0.6;

  const [pullDistance, setPullDistance] = createSignal(0);
  const [pulling, setPulling] = createSignal(false);

  let startY = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0;
  let tracking = false;
  let engaged = false;

  const reset = () => {
    tracking = false;
    engaged = false;
    velocity = 0;
    setPulling(false);
    setPullDistance(0);
  };

  onSettled(() => {
    const startTrack = (clientY: number, target: EventTarget | null) => {
      if (options.enabled && !options.enabled()) return false;
      const root = options.container();
      if (!root || !root.contains(target as Node)) return false;
      const scroller = options.resolveScrollable ? options.resolveScrollable(root) : root;
      if (!isAtBoundary(scroller, options.direction)) return false;
      tracking = true;
      engaged = false;
      startY = lastY = clientY;
      lastT = performance.now();
      velocity = 0;
      return true;
    };

    const moveTrack = (clientY: number, preventDefault?: () => void) => {
      if (!tracking) return;
      const delta = options.direction === 'down' ? clientY - startY : startY - clientY;
      if (delta <= 6) {
        if (engaged) {
          engaged = false;
          setPulling(false);
          setPullDistance(0);
        }
        return;
      }
      if (!engaged) {
        engaged = true;
        setPulling(true);
      }
      if (preventDefault) preventDefault();
      const now = performance.now();
      const dt = now - lastT;
      if (dt > 0) {
        const step = options.direction === 'down' ? clientY - lastY : lastY - clientY;
        velocity = step / dt;
      }
      lastY = clientY;
      lastT = now;
      setPullDistance(Math.min(maxPull(), delta * damping()));
    };

    const endTrack = () => {
      if (!tracking) return;
      const dist = pullDistance();
      const vel = velocity;
      const th = threshold();
      const reached = dist >= th || (vel > velThreshold() && dist >= th * 0.5);
      reset();
      options.onRelease?.(reached, dist);
      if (reached) {
        const power = Math.min(1.5, Math.max(0.6, dist / th));
        options.onTrigger?.(power);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startTrack(e.touches[0].clientY, e.target);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!tracking || e.touches.length !== 1) return;
      moveTrack(e.touches[0].clientY);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (!options.enableMouseDrag || e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;
      startTrack(e.clientY, e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!options.enableMouseDrag || !tracking) return;
      moveTrack(e.clientY, () => {
        if (engaged) e.preventDefault();
      });
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', endTrack, { passive: true });
    window.addEventListener('touchcancel', reset, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', endTrack);

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', endTrack);
      window.removeEventListener('touchcancel', reset);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', endTrack);
    };
  });

  return {
    pullDistance,
    pulling,
    progress: () => Math.min(1, pullDistance() / Math.max(1, threshold())),
    ready: () => pullDistance() >= threshold(),
    reset,
  };
}
