/** 与 DualFilterModeToggle 外壳 h-10、45° 斜缝常量保持一致 */
export const DUAL_FILTER_SEAM_HALF_PX = 19;

export type SlabSide = 'left' | 'right';

/** 舱位在屏幕上的平行四边形顶点（与 ActiveSlab clip-path 一致） */
export function slabScreenPolygon(shell: DOMRect, side: SlabSide): { x: number; y: number }[] {
  const mid = shell.left + shell.width / 2;
  const s = DUAL_FILTER_SEAM_HALF_PX;
  if (side === 'right') {
    return [
      { x: mid + s, y: shell.top },
      { x: shell.right, y: shell.top },
      { x: shell.right, y: shell.bottom },
      { x: mid - s, y: shell.bottom },
    ];
  }
  return [
    { x: shell.left, y: shell.top },
    { x: mid + s, y: shell.top },
    { x: mid - s, y: shell.bottom },
    { x: shell.left, y: shell.bottom },
  ];
}

type Along = 'start' | 'center' | 'end';

/** 贴在平行四边形某条边上的锚点（沿边内缩 pad） */
export function slabEdgePoint(
  shell: DOMRect,
  side: SlabSide,
  edge: 'top' | 'bottom' | 'left' | 'right',
  along: Along,
  pad = 6,
): { x: number; y: number } {
  const poly = slabScreenPolygon(shell, side);
  const mid = shell.left + shell.width / 2;
  const s = DUAL_FILTER_SEAM_HALF_PX;

  if (edge === 'top') {
    const x0 = side === 'right' ? mid + s : shell.left;
    const x1 = side === 'right' ? shell.right : mid + s;
    const y = shell.top;
    if (along === 'end') return { x: x1 - pad, y };
    if (along === 'start') return { x: x0 + pad, y };
    return { x: (x0 + x1) / 2, y };
  }
  if (edge === 'bottom') {
    const x0 = side === 'right' ? mid - s : shell.left;
    const x1 = side === 'right' ? shell.right : mid - s;
    const y = shell.bottom;
    if (along === 'end') return { x: x1 - pad, y };
    if (along === 'start') return { x: x0 + pad, y };
    return { x: (x0 + x1) / 2, y };
  }
  if (edge === 'left') {
    const x = side === 'right' ? mid - s : shell.left;
    const y0 = shell.top;
    const y1 = shell.bottom;
    if (along === 'end') return { x, y: y1 - pad };
    if (along === 'start') return { x, y: y0 + pad };
    return { x, y: (y0 + y1) / 2 };
  }
  const x = shell.right;
  const y0 = shell.top;
  const y1 = shell.bottom;
  if (along === 'end') return { x, y: y1 - pad };
  if (along === 'start') return { x, y: y0 + pad };
  return { x, y: (y0 + y1) / 2 };
}

export function polygonToSvgPoints(pts: { x: number; y: number }[]): string {
  return pts.map((p) => `${p.x},${p.y}`).join(' ');
}