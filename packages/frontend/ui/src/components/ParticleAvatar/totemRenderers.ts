import type { AvatarConfig, RippleEffect, TotemStyle } from './types';

export function renderThemeAtmosphere(ctx: CanvasRenderingContext2D, config: AvatarConfig, cx: number, cy: number, w: number, t: number) {
  const pulse = Math.sin(t * 2) * 0.05;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.48);
  grad.addColorStop(0, `${config.primaryColor}22`);
  grad.addColorStop(0.5, `${config.secondaryColor}10`);
  grad.addColorStop(0.85 + pulse, `${config.primaryColor}06`);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, w);
}

export function renderThemeRings(ctx: CanvasRenderingContext2D, config: AvatarConfig, cx: number, cy: number, w: number, t: number) {
  const rings = config.theme === 'zen' ? 3 : 2;
  const tiltRad = ((config.tiltAngle || 0) * Math.PI) / 180;

  for (let r = 1; r <= rings; r++) {
    ctx.save();
    ctx.beginPath();
    const radius = (w * 0.44 * r) / rings;
    const ry = radius * (config.tiltAngle ? 0.65 : 1);
    ctx.ellipse(cx, cy, radius, ry, tiltRad, 0, Math.PI * 2);
    ctx.strokeStyle = r % 2 === 0 ? config.primaryColor : config.secondaryColor;
    ctx.lineWidth = config.theme === 'zen' ? 1.5 : 1.0;
    ctx.globalAlpha = 0.2 + Math.sin(t * 1.5 * r) * 0.1;
    if (config.theme === 'cyber') {
      ctx.setLineDash([6 * r, 6 * r]);
      ctx.lineDashOffset = -t * 40 * r;
    } else {
      ctx.setLineDash([4 * r, 8 * r]);
      ctx.lineDashOffset = -t * 15 * r;
    }
    ctx.stroke();
    ctx.restore();
  }
}

export function renderRipples(ctx: CanvasRenderingContext2D, ripples: RippleEffect[]) {
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rip = ripples[i];
    rip.radius += 2.8;
    rip.alpha *= 0.94;
    if (rip.alpha <= 0.02 || rip.radius >= rip.maxRadius) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
    ctx.strokeStyle = rip.color;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = rip.alpha;
    ctx.shadowColor = rip.color;
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
  }
}

export function renderCustomTotem(ctx: CanvasRenderingContext2D, config: AvatarConfig, cx: number, cy: number, t: number) {
  const style: TotemStyle = config.totemStyle || (config.theme === 'zen' ? 'yin_yang' : config.theme === 'blackhole' ? 'singularity' : config.theme === 'cyber' ? 'gem' : 'crosshair');
  if (style === 'none') return;

  ctx.save();
  ctx.translate(cx, cy);

  switch (style) {
    case 'yin_yang': {
      // 太极太虚印
      const r = 7 + Math.sin(t * 2) * 1.5;
      ctx.rotate(t * 1.2);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = `${config.primaryColor}33`;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // 两极阳眼阴眼
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -r * 0.45, r * 0.25, 0, Math.PI * 2);
      ctx.arc(0, r * 0.45, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'gem': {
      // 八面晶石
      const gr = 6 + Math.sin(t * 3) * 1.5;
      ctx.rotate(t * 0.8);
      ctx.beginPath();
      for (let g = 0; g < 8; g++) {
        const ga = (g * Math.PI) / 4;
        const dist = g % 2 === 0 ? gr : gr * 0.65;
        ctx.lineTo(Math.cos(ga) * dist, Math.sin(ga) * dist);
      }
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = config.primaryColor;
      ctx.shadowBlur = 12;
      ctx.fill();
      break;
    }
    case 'singularity': {
      // 黑洞视界微核
      const sr = 5 + Math.sin(t * 4) * 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, sr, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = config.secondaryColor;
      ctx.shadowColor = config.primaryColor;
      ctx.shadowBlur = 14;
      ctx.stroke();
      break;
    }
    case 'star': {
      // 六芒圣星
      const sr = 7 + Math.sin(t * 2.5) * 1.5;
      ctx.rotate(t * 0.6);
      ctx.beginPath();
      for (let s = 0; s < 6; s++) {
        const sa = (s * Math.PI) / 3;
        ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
        const sb = sa + Math.PI / 6;
        ctx.lineTo(Math.cos(sb) * (sr * 0.45), Math.sin(sb) * (sr * 0.45));
      }
      ctx.closePath();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = config.primaryColor;
      ctx.shadowBlur = 12;
      ctx.fill();
      break;
    }
    case 'lotus': {
      // 禅意宝莲花
      const lr = 7 + Math.sin(t * 2) * 1.2;
      ctx.rotate(t * 0.5);
      for (let p = 0; p < 6; p++) {
        const pa = (p * Math.PI) / 3;
        ctx.save();
        ctx.rotate(pa);
        ctx.beginPath();
        ctx.ellipse(0, lr * 0.6, lr * 0.35, lr * 0.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = `${config.primaryColor}99`;
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, lr * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      break;
    }
    case 'crosshair':
    default: {
      const coreR = 5 + Math.sin(t * 3) * 2;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = config.primaryColor;
      ctx.shadowBlur = 12;
      ctx.fill();

      const flareL = 10 + Math.sin(t * 4) * 4;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(-flareL, 0);
      ctx.lineTo(flareL, 0);
      ctx.moveTo(0, -flareL);
      ctx.lineTo(0, flareL);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function renderPhotoWithHalo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  config: AvatarConfig,
  cx: number,
  cy: number,
  w: number,
  _t: number
) {
  const photoR = (w * 0.5) * (config.haloScale || 0.52);
  const d = photoR * 2;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR + 2, 0, Math.PI * 2);
  const glowColor = config.palette?.highlight || config.primaryColor;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = (config.glowIntensity || 8) * 1.5;
  ctx.strokeStyle = `${glowColor}cc`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR, 0, Math.PI * 2);
  ctx.clip();

  const nw = img.naturalWidth || img.width;
  const nh = img.naturalHeight || img.height;
  if (nw > 0 && nh > 0) {
    const scale = Math.max(d / nw, d / nh);
    const sw = d / scale;
    const sh = d / scale;
    const sx = (nw - sw) / 2;
    const sy = (nh - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, cx - photoR, cy - photoR, d, d);
  } else {
    ctx.drawImage(img, cx - photoR, cy - photoR, d, d);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoR - 0.75, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
