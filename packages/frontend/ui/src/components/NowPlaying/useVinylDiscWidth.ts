/** 唱片实际宽度：显式数值尺寸直接采用；百分比 / 自适应尺寸才挂 ResizeObserver（关闭粒子时跳过，0 冗余监听） */
import { createSignal, onSettled } from '../../utils/solidCompat';

export function useVinylDiscWidth(
  getElement: () => HTMLElement | undefined,
  getNumericSize: () => number | undefined,
  needsObserver: () => boolean,
) {
  const [discWidth, setDiscWidth] = createSignal<number>(getNumericSize() || 120);

  onSettled(() => {
    const initSize = getNumericSize();
    if (initSize) {
      setDiscWidth(initSize);
      return;
    }
    const el = getElement();
    if (!el || !needsObserver()) return;

    let animationFrameId: number | null = null;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        if (width > 0 && Math.abs(width - discWidth()) > 4) {
          if (animationFrameId) cancelAnimationFrame(animationFrameId);
          animationFrameId = requestAnimationFrame(() => setDiscWidth(Math.round(width)));
        }
      }
    });
    resizeObserver.observe(el);

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  });

  return discWidth;
}
