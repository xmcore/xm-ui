/**
 * 通用 FLIP (First, Last, Invert, Play) 动画引擎
 * 针对网格 Grid 和列表 List 的拖拽重排推挤进行极致性能优化
 */

export interface FlipPositionMap {
  [id: string]: DOMRect;
}

export interface FlipAnimateOptions {
  duration?: number;
  easing?: string;
  excludeId?: string | null;
}

/**
 * 捕获容器内所有带有 data-drag-id 属性元素的屏幕绝对位置
 */
export function capturePositions(root?: HTMLElement | Document | null): FlipPositionMap {
  const doc = typeof document !== 'undefined' ? document : null;
  const container = root || doc;
  if (!container) return {};

  const elements = container.querySelectorAll<HTMLElement>('[data-drag-id]');
  const positions: FlipPositionMap = {};

  elements.forEach((el) => {
    const id = el.getAttribute('data-drag-id');
    if (id) {
      positions[id] = el.getBoundingClientRect();
    }
  });

  return positions;
}

/**
 * 根据前后位置快照执行平滑的 FLIP 位移动画（推挤动画）
 */
export function animateDisplacement(
  prevPositions: FlipPositionMap,
  root?: HTMLElement | Document | null,
  options: FlipAnimateOptions = {}
): void {
  const doc = typeof document !== 'undefined' ? document : null;
  const container = root || doc;
  if (!container || !prevPositions || Object.keys(prevPositions).length === 0) return;

  const duration = options.duration ?? 260;
  const easing = options.easing ?? 'cubic-bezier(0.2, 0, 0, 1)';
  const excludeId = options.excludeId ?? null;

  const elements = container.querySelectorAll<HTMLElement>('[data-drag-id]');
  const movingElements: { el: HTMLElement; dx: number; dy: number }[] = [];

  // 1. Invert: 计算坐标差并立即反向变换
  elements.forEach((el) => {
    const id = el.getAttribute('data-drag-id');
    if (!id || id === excludeId) return;

    const prevRect = prevPositions[id];
    if (!prevRect) return;

    const currentRect = el.getBoundingClientRect();
    const dx = prevRect.left - currentRect.left;
    const dy = prevRect.top - currentRect.top;

    // 只有发生视觉位置变动的卡片才应用反向位移
    if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
      el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      el.style.transition = 'none';
      el.style.willChange = 'transform';
      movingElements.push({ el, dx, dy });
    }
  });

  if (movingElements.length === 0) return;

  // 2. 强制触发浏览器重绘 reflow，确保 Invert 样式生效
  if (movingElements[0]?.el) {
    void movingElements[0].el.offsetHeight;
  }

  // 3. Play: 下一帧开启动画平滑过渡到新位置
  requestAnimationFrame(() => {
    movingElements.forEach(({ el }) => {
      el.style.transition = `transform ${duration}ms ${easing}`;
      el.style.transform = 'translate3d(0px, 0px, 0)';

      const cleanup = () => {
        el.style.transition = '';
        el.style.transform = '';
        el.style.willChange = '';
        el.removeEventListener('transitionend', cleanup);
      };

      el.addEventListener('transitionend', cleanup, { once: true });
      // 容错定时器保障清理
      setTimeout(cleanup, duration + 50);
    });
  });
}
