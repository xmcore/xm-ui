/**
 * particleGraphics.ts — 音乐粒子通用矢量发光与几何形态渲染器
 * 沉淀公共 UI 库通用能力：双层零开销矢量光晕渲染（彻底杜绝 Canvas shadowBlur）、
 * 心形贝塞尔形态、多角星芒形态与正多边形路径生成。
 * 严格遵照 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

/**
 * 极速格式化 RGBA 颜色字符串
 */
export function rgba(rgb: string, alpha: number): string {
  const safeAlpha = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb}, ${safeAlpha})`;
}

/**
 * 双层矢量发光路径通用绘制器（无 shadowBlur GPU 离屏开销）
 */
export function drawGlowStroke(
  ctx: CanvasRenderingContext2D,
  rgb: string,
  alpha: number,
  baseWidth: number,
  drawPathFn: () => void,
  haloRatio = 2.5
): void {
  // 1. 外层柔和漫反射光晕 (宽度放大，Alpha 降低)
  ctx.save();
  ctx.beginPath();
  drawPathFn();
  ctx.strokeStyle = rgba(rgb, alpha * 0.28);
  ctx.lineWidth = baseWidth * haloRatio;
  ctx.stroke();

  // 2. 核心锐利能量脉冲 (线宽精准，高透光率)
  ctx.beginPath();
  drawPathFn();
  ctx.strokeStyle = rgba(rgb, alpha * 0.95);
  ctx.lineWidth = baseWidth;
  ctx.stroke();
  ctx.restore();
}

/**
 * 绘制高光矢量圆弧
 */
export function drawGlowArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  rgb: string,
  alpha: number,
  lineWidth = 1.5,
  haloRatio = 2.5
): void {
  if (radius <= 0 || alpha <= 0.001) return;
  drawGlowStroke(
    ctx,
    rgb,
    alpha,
    lineWidth,
    () => {
      ctx.arc(cx, cy, radius, startAngle, endAngle);
    },
    haloRatio
  );
}

/**
 * 绘制发光圆环或发光圆斑
 */
export function drawGlowCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rgb: string,
  alpha: number,
  options?: {
    fill?: boolean;
    stroke?: boolean;
    lineWidth?: number;
    whiteCore?: boolean;
    haloRatio?: number;
  }
): void {
  if (radius <= 0 || alpha <= 0.001) return;
  const shouldFill = options?.fill ?? true;
  const shouldStroke = options?.stroke ?? false;
  const lineWidth = options?.lineWidth ?? 1.5;
  const halo = options?.haloRatio ?? 1.45;

  if (shouldFill) {
    // 1. 柔和外延发光层
    ctx.beginPath();
    ctx.arc(cx, cy, radius * halo, 0, Math.PI * 2);
    ctx.fillStyle = rgba(rgb, alpha * 0.22);
    ctx.fill();

    // 2. 晶莹主体核心层
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = rgba(rgb, alpha * 0.92);
    ctx.fill();

    // 3. 高亮极白内芯
    if (options?.whiteCore) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = rgba('255, 255, 255', alpha * 0.95);
      ctx.fill();
    }
  }

  if (shouldStroke) {
    drawGlowArc(ctx, cx, cy, radius, 0, Math.PI * 2, rgb, alpha, lineWidth, halo);
  }
}

/**
 * 构建标准笛卡尔心形线路径（中心为 (0, 0)，便于 translate / rotate）
 */
export function drawHeartPath(ctx: CanvasRenderingContext2D, hr: number, halo = 1.0): void {
  const r = hr * halo;
  ctx.moveTo(0, -r * 0.4);
  ctx.bezierCurveTo(-r * 1.1, -r * 1.2, -r * 1.4, r * 0.3, 0, r * 1.2);
  ctx.bezierCurveTo(r * 1.4, r * 0.3, r * 1.1, -r * 1.2, 0, -r * 0.4);
  ctx.closePath();
}

/**
 * 构建多角星芒路径
 */
export function drawStarPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes = 4,
  outerRadius: number,
  innerRadius: number
): void {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;

  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    let x = cx + Math.cos(rot) * outerRadius;
    let y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

/**
 * 构建正六边形路径
 */
export function drawHexagonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}
