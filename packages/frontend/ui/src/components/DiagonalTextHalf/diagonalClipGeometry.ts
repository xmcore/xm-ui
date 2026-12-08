/**
 * 45° 斜切半平面几何（纯函数 · 无 DOM 依赖）
 *
 * 供 `DiagonalTextHalf` / `DualFilterModeToggle` 复用，并便于单元测试校验
 * 「黑只在左上、白只在右下、两半严丝合缝拼回整方块」这一视觉契约。
 */

export type HalfKeep = 'tl' | 'br';
export type ClipPoint = [number, number];

/** 单位正方形（左上为原点，y 轴向下）四角，逆时针 */
export const UNIT_SQUARE: readonly ClipPoint[] = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];

/**
 * 用「过正方形中心、倾角 angle 的直线」把单位正方形裁掉一半（Sutherland–Hodgman）。
 *
 * 直线法向量 n = (sin a, cos a)。a = 45° 时约束为 x + y = 1，
 * 即 (1,0) → (0,1) 的对角线；keep='tl' 保留 x + y ≤ 1，keep='br' 保留 x + y ≥ 1。
 *
 * @param keep  tl：左上三角 | br：右下三角
 * @param angle 切口倾角（度），默认 45
 * @param gap   切口退让量（占边长的百分比），默认 0
 */
export function clipHalfPlane(keep: HalfKeep, angle = 45, gap = 0): ClipPoint[] {
  const rad = (angle * Math.PI) / 180;
  let a = Math.sin(rad);
  let b = Math.cos(rad);
  let c = a * 0.5 + b * 0.5;

  // 翻转方向，保证被保留的那个角落在半平面内
  const anchor = keep === 'tl' ? UNIT_SQUARE[0] : UNIT_SQUARE[2];
  if (a * anchor[0] + b * anchor[1] - c > 0) {
    a = -a;
    b = -b;
    c = -c;
  }
  c -= (gap > 0 ? gap : 0) / 100;

  const inside = (p: ClipPoint) => a * p[0] + b * p[1] <= c + 1e-12;
  const cross = (p: ClipPoint, q: ClipPoint): ClipPoint => {
    const dp = a * p[0] + b * p[1] - c;
    const dq = a * q[0] + b * q[1] - c;
    const t = dp === dq ? 0 : dp / (dp - dq);
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  };

  const out: ClipPoint[] = [];
  for (let i = 0; i < UNIT_SQUARE.length; i += 1) {
    const cur = UNIT_SQUARE[i];
    const next = UNIT_SQUARE[(i + 1) % UNIT_SQUARE.length];
    const curIn = inside(cur);
    if (curIn) out.push(cur);
    if (curIn !== inside(next)) out.push(cross(cur, next));
  }

  // 45° 时交点正好落在顶点上，必须去重，否则退化的 polygon 会被浏览器整块裁掉
  const dedup: ClipPoint[] = [];
  for (const p of out) {
    const last = dedup[dedup.length - 1];
    if (!last || Math.abs(last[0] - p[0]) > 1e-9 || Math.abs(last[1] - p[1]) > 1e-9) {
      dedup.push(p);
    }
  }
  if (dedup.length > 2) {
    const first = dedup[0];
    const last = dedup[dedup.length - 1];
    if (Math.abs(first[0] - last[0]) < 1e-9 && Math.abs(first[1] - last[1]) < 1e-9) dedup.pop();
  }
  return dedup;
}

const pct = (v: number) => `${Math.round(v * 10000) / 100}%`;

/** 半平面多边形 → CSS `clip-path: polygon(...)` 值 */
export function halfPlaneToCssPolygon(
  keep: HalfKeep,
  angle = 45,
  gap = 0,
): string {
  const body = clipHalfPlane(keep, angle, gap)
    .map(([x, y]) => `${pct(x)} ${pct(y)}`)
    .join(', ');
  return `polygon(${body})`;
}

/** 射线法判断点是否落在多边形内（仅用于测试与断言，容差 1e-9） */
export function isPointInPolygon(poly: ClipPoint[], point: ClipPoint): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const hit = yi > point[1] !== yj > point[1];
    if (hit && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
