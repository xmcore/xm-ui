/**
 * helpers.ts — 几何图形绘制算法与马赛克局部采样中枢
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import type { AnnotationItem } from './types';

/**
 * 绘制单个标注元素到 Canvas 2D 上下文
 */
export function drawAnnotationItem(ctx: CanvasRenderingContext2D, item: AnnotationItem): void {
  ctx.save();
  ctx.strokeStyle = item.color;
  ctx.fillStyle = item.color;
  ctx.lineWidth = item.lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (item.type === 'pen' && item.points && item.points.length > 1) {
    ctx.beginPath();
    ctx.moveTo(item.points[0].x, item.points[0].y);
    for (let i = 1; i < item.points.length; i++) {
      ctx.lineTo(item.points[i].x, item.points[i].y);
    }
    ctx.stroke();
  } else if (item.type === 'rect' && item.rect) {
    ctx.beginPath();
    ctx.strokeRect(item.rect.x, item.rect.y, item.rect.w, item.rect.h);
  } else if (item.type === 'ellipse' && item.rect) {
    ctx.beginPath();
    const cx = item.rect.x + item.rect.w / 2;
    const cy = item.rect.y + item.rect.h / 2;
    const rx = Math.abs(item.rect.w / 2);
    const ry = Math.abs(item.rect.h / 2);
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item.type === 'arrow' && item.rect) {
    drawArrow(ctx, item.rect.x, item.rect.y, item.rect.x + item.rect.w, item.rect.y + item.rect.h, item.lineWidth);
  } else if (item.type === 'text' && item.rect && item.text) {
    ctx.font = `${Math.max(14, item.lineWidth * 4)}px sans-serif`;
    ctx.fillText(item.text, item.rect.x, item.rect.y);
  }

  ctx.restore();
}

/**
 * 绘制带箭头的线段
 */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  lineWidth: number
): void {
  const headLen = Math.max(12, lineWidth * 3);
  const angle = Math.atan2(toY - fromY, toX - fromX);

  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

/**
 * 局部区域像素级马赛克打码
 */
export function applyMosaicBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  blockSize = 12
): void {
  const startX = Math.max(0, Math.floor(x));
  const startY = Math.max(0, Math.floor(y));
  const width = Math.max(1, Math.floor(w));
  const height = Math.max(1, Math.floor(h));

  try {
    const imgData = ctx.getImageData(startX, startY, width, height);
    const data = imgData.data;

    for (let by = 0; by < height; by += blockSize) {
      for (let bx = 0; bx < width; bx += blockSize) {
        let r = 0, g = 0, b = 0, a = 0, count = 0;

        for (let py = 0; py < blockSize && by + py < height; py++) {
          for (let px = 0; px < blockSize && bx + px < width; px++) {
            const idx = ((by + py) * width + (bx + px)) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            a += data[idx + 3];
            count++;
          }
        }

        if (count > 0) {
          r = Math.floor(r / count);
          g = Math.floor(g / count);
          b = Math.floor(b / count);
          a = Math.floor(a / count);

          for (let py = 0; py < blockSize && by + py < height; py++) {
            for (let px = 0; px < blockSize && bx + px < width; px++) {
              const idx = ((by + py) * width + (bx + px)) * 4;
              data[idx] = r;
              data[idx + 1] = g;
              data[idx + 2] = b;
              data[idx + 3] = a;
            }
          }
        }
      }
    }

    ctx.putImageData(imgData, startX, startY);
  } catch {
    // 跨域或安全受限时降级为磨砂半透明方块
    ctx.fillStyle = 'rgba(128, 128, 128, 0.85)';
    ctx.fillRect(startX, startY, width, height);
  }
}
