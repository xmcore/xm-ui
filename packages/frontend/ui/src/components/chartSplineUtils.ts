export interface ChartPoint {
  cx: number;
  y: number;
  h: number;
  index: number;
  min_amount: number;
  bonus: number;
  rate: string;
  total: number;
  formattedAmount: string;
  formattedBonus: string;
  item?: any;
}

export function formatCompactAmount(val: number): string {
  if (val >= 1000000) return `${(val / 10000).toFixed(0)}w`;
  if (val >= 10000) return `${(val / 10000).toFixed(val % 10000 === 0 ? 0 : 1)}w`;
  if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
  return val.toString();
}

export function buildSplinePaths(points: { cx: number; y: number }[], baseY: number) {
  if (points.length === 0) return { curvePath: '', areaPath: '' };
  let curvePath = `M ${points[0].cx} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpX = (p0.cx + p1.cx) / 2;
    curvePath += ` C ${cpX} ${p0.y}, ${cpX} ${p1.y}, ${p1.cx} ${p1.y}`;
  }
  const lastP = points[points.length - 1];
  const firstP = points[0];
  const areaPath = `${curvePath} L ${lastP.cx} ${baseY} L ${firstP.cx} ${baseY} Z`;
  return { curvePath, areaPath };
}
