export const DEFAULT_PIP_MIN_WIDTH = 31;
export const DEFAULT_PIP_MIN_HEIGHT = 28;

export type ResizeDir = 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se';
export type DragMode = 'move' | ResizeDir;

export const RESIZE_HANDLES: ReadonlyArray<{ dir: ResizeDir; class: string; title: string }> = [
  { dir: 'n', class: 'top-0 left-2.5 right-2.5 h-1.5 cursor-ns-resize z-10', title: '向上拖拽缩放' },
  { dir: 's', class: 'bottom-0 left-2.5 right-2.5 h-1.5 cursor-ns-resize z-10', title: '向下拖拽缩放' },
  { dir: 'w', class: 'left-0 top-2.5 bottom-2.5 w-1.5 cursor-ew-resize z-10', title: '向左拖拽缩放' },
  { dir: 'e', class: 'right-0 top-2.5 bottom-2.5 w-1.5 cursor-ew-resize z-10', title: '向右拖拽缩放' },
  { dir: 'nw', class: 'left-0 top-0 w-2.5 h-2.5 cursor-nwse-resize z-20', title: '向左上拖拽缩放' },
  { dir: 'ne', class: 'right-0 top-0 w-2.5 h-2.5 cursor-nesw-resize z-20', title: '向右上拖拽缩放' },
  { dir: 'sw', class: 'left-0 bottom-0 w-2.5 h-2.5 cursor-nesw-resize z-20', title: '向左下拖拽缩放' },
  { dir: 'se', class: 'right-0 bottom-0 w-2.5 h-2.5 cursor-nwse-resize z-20', title: '向右下拖拽缩放' },
];

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeResizedBox(
  dir: ResizeDir,
  start: { x: number; y: number; w: number; h: number },
  dxPct: number,
  dyPct: number,
) {
  let { x, y, w, h } = start;
  if (dir.includes('w')) {
    const rightEdge = start.x + start.w;
    const maxX = Math.max(0, rightEdge - DEFAULT_PIP_MIN_WIDTH);
    x = clamp(start.x + dxPct, 0, maxX);
    w = rightEdge - x;
  } else if (dir.includes('e')) {
    const minW = Math.min(DEFAULT_PIP_MIN_WIDTH, 100 - start.x);
    w = clamp(start.w + dxPct, minW, 100 - start.x);
  }
  if (dir.includes('n')) {
    const bottomEdge = start.y + start.h;
    const maxY = Math.max(0, bottomEdge - DEFAULT_PIP_MIN_HEIGHT);
    y = clamp(start.y + dyPct, 0, maxY);
    h = bottomEdge - y;
  } else if (dir.includes('s')) {
    const minH = Math.min(DEFAULT_PIP_MIN_HEIGHT, 100 - start.y);
    h = clamp(start.h + dyPct, minH, 100 - start.y);
  }
  return { x: round1(x), y: round1(y), width: round1(w), height: round1(h) };
}
