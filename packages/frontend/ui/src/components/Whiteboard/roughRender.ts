import type { Point, WhiteboardElement } from './WhiteboardTypes';

/** 
 * 确定性伪随机数发生器（与 Rust xm-whiteboard-core 保持同构）
 */
function createRng(seed: number) {
  let s = BigInt(seed === 0 ? 0x853c49e6748fea9bn : seed);
  const MASK64 = 0xffffffffffffffffn;
  return {
    next: () => {
      // 64-bit xorshift (与 Rust 实现完全一致)
      s ^= (s << 13n) & MASK64;
      s ^= (s >> 7n) & MASK64;
      s ^= (s << 17n) & MASK64;
      return Number(s & 0xffffffffn) / 4294967296;
    },
    offset: (range: number) => {
      s ^= (s << 13n) & MASK64;
      s ^= (s >> 7n) & MASK64;
      s ^= (s << 17n) & MASK64;
      const f = Number(s & 0xffffffffn) / 4294967296;
      return (f * 2.0 - 1.0) * range;
    }
  };
}

/** 绘制带手绘微抖动的双笔触直线（算法与 Rust xm-whiteboard-core::rough::generate_rough_line 对齐） */
export function drawRoughLine(
  ctx: CanvasRenderingContext2D,
  p1: Point,
  p2: Point,
  roughness: number,
  seed: number
) {
  if (roughness <= 0.001) {
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    return;
  }

  const rng = createRng(seed);
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const maxOffset = Math.max(roughness * Math.min(dist * 0.05, 4.0), 0.5);

  // 笔触 1: 主线条（贝塞尔二次微扰）
  ctx.beginPath();
  ctx.moveTo(p1.x + rng.offset(maxOffset * 0.3), p1.y + rng.offset(maxOffset * 0.3));
  const mx1 = (p1.x + p2.x) * 0.5 + rng.offset(maxOffset);
  const my1 = (p1.y + p2.y) * 0.5 + rng.offset(maxOffset);
  ctx.quadraticCurveTo(mx1, my1, p2.x + rng.offset(maxOffset * 0.3), p2.y + rng.offset(maxOffset * 0.3));
  ctx.stroke();

  // 笔触 2: 次笔触（粗糙度 >= 0.4 模拟真实双涂）
  if (roughness >= 0.4) {
    ctx.beginPath();
    ctx.moveTo(p1.x + rng.offset(maxOffset * 0.5), p1.y + rng.offset(maxOffset * 0.5));
    const mx2 = (p1.x + p2.x) * 0.5 + rng.offset(maxOffset * 0.8);
    const my2 = (p1.y + p2.y) * 0.5 + rng.offset(maxOffset * 0.8);
    ctx.quadraticCurveTo(mx2, my2, p2.x + rng.offset(maxOffset * 0.5), p2.y + rng.offset(maxOffset * 0.5));
    ctx.stroke();
  }
}

/** 绘制手绘矩形 */
export function drawRoughRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roughness: number,
  seed: number
) {
  const p1 = { x, y };
  const p2 = { x: x + w, y };
  const p3 = { x: x + w, y: y + h };
  const p4 = { x, y: y + h };

  // 与 Rust xm-whiteboard-core 保持相同步进
  let s = seed;
  drawRoughLine(ctx, p1, p2, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, p2, p3, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, p3, p4, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, p4, p1, roughness, s);
}

/** 绘制手绘菱形 */
export function drawRoughDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roughness: number,
  seed: number
) {
  const top = { x: x + w * 0.5, y };
  const right = { x: x + w, y: y + h * 0.5 };
  const bottom = { x: x + w * 0.5, y: y + h };
  const left = { x, y: y + h * 0.5 };

  let s = seed;
  drawRoughLine(ctx, top, right, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, right, bottom, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, bottom, left, roughness, s);
  s = (s + 1013904223) | 0;
  drawRoughLine(ctx, left, top, roughness, s);
}

/** 绘制手绘椭圆 */
export function drawRoughEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  roughness: number,
  seed: number
) {
  if (rx <= 0 || ry <= 0) return;
  const rng = createRng(seed);
  const segments = 16;
  const points: Point[] = [];
  const maxOffset = Math.min(Math.max((rx + ry) * 0.02, 0.8), 2.8) * roughness;

  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const rxi = rx + rng.offset(maxOffset);
    const ryi = ry + rng.offset(maxOffset);
    points.push({
      x: cx + Math.cos(angle) * rxi,
      y: cy + Math.sin(angle) * ryi,
    });
  }

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
  }
  ctx.closePath();
  ctx.stroke();
}

/** 绘制单图元 */
export function renderWhiteboardElement(ctx: CanvasRenderingContext2D, el: WhiteboardElement) {
  ctx.save();
  ctx.globalAlpha = el.opacity;
  ctx.strokeStyle = el.strokeColor;
  ctx.fillStyle = el.fillColor;
  ctx.lineWidth = el.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (el.fillStyle === 'solid' && el.fillColor !== 'transparent') {
    ctx.globalAlpha = el.opacity * 0.5;
    if (el.type === 'rectangle') {
      ctx.fillRect(el.x, el.y, el.width, el.height);
    } else if (el.type === 'ellipse') {
      ctx.beginPath();
      ctx.ellipse(el.x + el.width * 0.5, el.y + el.height * 0.5, Math.abs(el.width * 0.5), Math.abs(el.height * 0.5), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = el.opacity;
  }

  switch (el.type) {
    case 'rectangle':
      drawRoughRect(ctx, el.x, el.y, el.width, el.height, el.roughness, el.seed);
      break;
    case 'diamond':
      drawRoughDiamond(ctx, el.x, el.y, el.width, el.height, el.roughness, el.seed);
      break;
    case 'ellipse':
      drawRoughEllipse(ctx, el.x + el.width * 0.5, el.y + el.height * 0.5, Math.abs(el.width * 0.5), Math.abs(el.height * 0.5), el.roughness, el.seed);
      break;
    case 'line':
    case 'arrow': {
      const p1 = { x: el.x, y: el.y };
      const p2 = { x: el.x + el.width, y: el.y + el.height };
      drawRoughLine(ctx, p1, p2, el.roughness, el.seed);
      if (el.type === 'arrow') {
        const angle = Math.atan2(el.height, el.width);
        const headLen = 14;
        const a1 = { x: p2.x - headLen * Math.cos(angle - 0.5), y: p2.y - headLen * Math.sin(angle - 0.5) };
        const a2 = { x: p2.x - headLen * Math.cos(angle + 0.5), y: p2.y - headLen * Math.sin(angle + 0.5) };
        drawRoughLine(ctx, p2, a1, el.roughness, el.seed + 1);
        drawRoughLine(ctx, p2, a2, el.roughness, el.seed + 2);
      }
      break;
    }
    case 'freedraw':
      if (el.points && el.points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(el.x + el.points[0].x, el.y + el.points[0].y);
        for (let i = 1; i < el.points.length; i++) {
          const pt = el.points[i];
          ctx.lineTo(el.x + pt.x, el.y + pt.y);
        }
        ctx.stroke();
      }
      break;
    case 'text':
      if (el.text) {
        ctx.font = `${el.fontSize || 20}px 'ZCOOL KuaiLe', cursive, 'Microsoft YaHei', sans-serif`;
        ctx.fillStyle = el.strokeColor;
        ctx.fillText(el.text, el.x, el.y + (el.fontSize || 20));
      }
      break;
  }

  ctx.restore();
}
