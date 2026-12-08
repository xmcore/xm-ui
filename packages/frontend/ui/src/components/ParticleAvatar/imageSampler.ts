import type { Particle } from './types';

export interface SamplerOptions {
  /** 采样网格横向/纵向密度，默认 36 (即最大 36x36 采样点阵) */
  density?: number;
  /** 是否保留透明度阈值，低于此值不生成粒子，默认 20 */
  alphaThreshold?: number;
  /** 粒子基准尺寸，默认 2.2 */
  particleSize?: number;
}

/**
 * 客户端离屏采样图片像素，将其转化为物理点阵微粒生命体 (0 假数据，100% 真实像素计算)
 */
export function sampleImageToParticles(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  options: SamplerOptions = {}
): Particle[] {
  if (typeof document === 'undefined') return [];

  const density = options.density || 36;
  const alphaThreshold = options.alphaThreshold ?? 20;
  const baseSize = options.particleSize || 2.4;

  const offscreen = document.createElement('canvas');
  offscreen.width = density;
  offscreen.height = density;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  // 将图片居中裁剪并等比绘制在采样网格中
  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (!nw || !nh) return [];

  const minDim = Math.min(nw, nh);
  const sx = (nw - minDim) / 2;
  const sy = (nh - minDim) / 2;

  ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, density, density);

  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, density, density);
  } catch (err) {
    console.warn('[ImageSampler] 无法读取跨域图片数据:', err);
    return [];
  }

  const data = imgData.data;
  const particles: Particle[] = [];
  const stepX = targetWidth / density;
  const stepY = targetHeight / density;
  const cx = targetWidth / 2;
  const cy = targetHeight / 2;
  const maxRadius = Math.min(targetWidth, targetHeight) * 0.48;

  for (let y = 0; y < density; y++) {
    for (let x = 0; x < density; x++) {
      const idx = (y * density + x) * 4;
      const a = data[idx + 3];
      if (a < alphaThreshold) continue;

      const posX = x * stepX + stepX / 2;
      const posY = y * stepY + stepY / 2;

      // 仅保留圆形视界内的点阵，避免方角溢出
      const distToCenter = Math.sqrt((posX - cx) ** 2 + (posY - cy) ** 2);
      if (distToCenter > maxRadius) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const color = `rgb(${r},${g},${b})`;
      const alpha = a / 255;

      particles.push({
        x: posX + (Math.random() - 0.5) * 4,
        y: posY + (Math.random() - 0.5) * 4,
        baseX: posX,
        baseY: posY,
        vx: 0,
        vy: 0,
        size: baseSize * (0.8 + (a / 255) * 0.4),
        color,
        alpha: Math.max(0.35, alpha * 0.95),
        angle: Math.atan2(posY - cy, posX - cx),
        orbitRadius: distToCenter,
        speed: 0.008 + Math.random() * 0.012,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }
  }

  return particles;
}
