/** TimeWheel 滚轮几何与滚动吸附（与 TimeWheelPanel 视觉常量锁死） */

export const ITEM_H = 36;
export const VIEWPORT_H = 180;
/** 上下对称留白，保证首末档可滚到中央高亮条 */
export const EDGE_PAD = (VIEWPORT_H - ITEM_H) / 2;

export function scrollIndexIntoCenter(list: HTMLDivElement | undefined, selectedIdx: number) {
  if (!list || selectedIdx < 0) return;
  list.scrollTo({ top: selectedIdx * ITEM_H, behavior: 'auto' });
}

export function indexFromScrollTop(scrollTop: number, maxIdx: number): number {
  const idx = Math.round(scrollTop / ITEM_H);
  return Math.min(maxIdx, Math.max(0, idx));
}

export function scheduleDoubleRaf(fn: () => void) {
  requestAnimationFrame(() => {
    requestAnimationFrame(fn);
  });
}
