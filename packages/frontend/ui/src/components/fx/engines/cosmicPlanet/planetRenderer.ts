/**
 * 流光画卷 - 3D 拟真星球球面、光影、自转与光环着色渲染器
 */
import { PLANET_DEFINITIONS, PlanetDef } from './planetData';
import { CelestialBodyType } from './types';
export class PlanetRenderer {
  public render(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    type: CelestialBodyType,
    rotAngle: number,
    tiltAngle = 0.28
  ) {
    const def = PLANET_DEFINITIONS[type];
    if (!def) return;
    if (def.isBlackHole) {
      this.renderBlackHole(ctx, cx, cy, radius, rotAngle);
      return;
    }
    // 若有土星环，先绘制后半段光环（被星球遮挡部分）
    if (def.hasRings) {
      this.renderSaturnRing(ctx, cx, cy, radius, rotAngle, true);
    }
    // 1. 绘制星球外层大气泛光（Atmosphere Glow）
    if (def.hasAtmosphere) {
      this.renderAtmosphereGlow(ctx, cx, cy, radius, def);
    }
    // 2. 绘制球体表面（剪裁蒙版）
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    // 2.1 球体底色
    ctx.fillStyle = def.baseColor;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    // 2.2 纬度带条纹
    this.renderLatBands(ctx, cx, cy, radius, def, tiltAngle);
    // 2.3 大陆板块旋转投影
    this.renderContinents(ctx, cx, cy, radius, def, rotAngle, tiltAngle);
    // 2.4 动态自转白云层（如地球）
    if (def.hasClouds) {
      this.renderClouds(ctx, cx, cy, radius, def, rotAngle * 1.25, tiltAngle);
    }
    // 2.5 3D 球体昼夜晨昏光影罩（左上方光源入射，右下方阴影）
    this.renderShading(ctx, cx, cy, radius, def);
    ctx.restore();
    // 3. 绘制前半段光环（遮挡在星球前面的部分）
    if (def.hasRings) {
      this.renderSaturnRing(ctx, cx, cy, radius, rotAngle, false);
    }
  }
  private renderAtmosphereGlow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    def: PlanetDef
  ) {
    const rSafe = Math.max(1, r);
    const glowGrad = ctx.createRadialGradient(cx, cy, rSafe * 0.95, cx, cy, rSafe * 1.18);
    glowGrad.addColorStop(0, def.atmosphereGlowRgba);
    glowGrad.addColorStop(0.6, def.atmosphereGlowRgba.replace('0.45', '0.15').replace('0.35', '0.12').replace('0.4', '0.15'));
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
    ctx.fill();
  }
  private renderLatBands(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    def: PlanetDef,
    tilt: number
  ) {
    for (const b of def.features.latBands) {
      ctx.fillStyle = b.color;
      const bandY = cy + b.yNorm * r * Math.cos(tilt);
      const bandH = b.hNorm * r;
      ctx.beginPath();
      ctx.ellipse(cx, bandY, r * 1.05, bandH, tilt, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  private renderContinents(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    def: PlanetDef,
    rot: number,
    tilt: number
  ) {
    for (const c of def.features.continents) {
      // 经度加上自转角并归一化到 [-PI, PI]
      let lon = (c.lon * Math.PI * 2 + rot) % (Math.PI * 2);
      if (lon > Math.PI) lon -= Math.PI * 2;
      if (lon < -Math.PI) lon += Math.PI * 2;
      // 只有在正面才可见（余弦 > 0）
      const cosLon = Math.cos(lon);
      if (cosLon < -0.1) continue;
      // 正交投影坐标
      const normX = Math.sin(lon) * Math.cos(c.lat);
      const normY = Math.sin(c.lat);
      // 倾角变换
      const projX = cx + (normX * Math.cos(tilt) - normY * Math.sin(tilt)) * r;
      const projY = cy + (normX * Math.sin(tilt) + normY * Math.cos(tilt)) * r;
      const size = c.r * r * Math.max(0.2, cosLon);
      const sSafe = Math.max(0.5, size);
      const grad = ctx.createRadialGradient(projX, projY, sSafe * 0.2, projX, projY, sSafe);
      grad.addColorStop(0, c.color);
      grad.addColorStop(0.85, c.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(projX, projY, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  private renderClouds(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    def: PlanetDef,
    cloudRot: number,
    tilt: number
  ) {
    ctx.save();
    ctx.globalAlpha = def.cloudOpacity;
    ctx.fillStyle = def.cloudColor;
    const cloudPuffs = [
      { lat: 0.1, lon: 0.1, sz: 0.3 },
      { lat: -0.25, lon: 0.45, sz: 0.25 },
      { lat: 0.35, lon: -0.3, sz: 0.35 },
      { lat: -0.1, lon: -0.6, sz: 0.28 },
    ];
    for (const p of cloudPuffs) {
      let lon = (p.lon * Math.PI * 2 + cloudRot) % (Math.PI * 2);
      if (lon > Math.PI) lon -= Math.PI * 2;
      if (lon < -Math.PI) lon += Math.PI * 2;
      if (Math.cos(lon) < 0) continue;
      const normX = Math.sin(lon) * Math.cos(p.lat);
      const normY = Math.sin(p.lat);
      const px = cx + (normX * Math.cos(tilt) - normY * Math.sin(tilt)) * r;
      const py = cy + (normX * Math.sin(tilt) + normY * Math.cos(tilt)) * r;
      ctx.beginPath();
      ctx.ellipse(px, py, p.sz * r * 1.2, p.sz * r * 0.6, tilt + 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  private renderShading(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    def: PlanetDef
  ) {
    // 太阳光从左上方 -0.35r, -0.35r 入射
    const lightX = cx - r * 0.35;
    const lightY = cy - r * 0.35;
    // 阴影与暗夜面
    const rPos = Math.max(0.5, r);
    const shadowGrad = ctx.createRadialGradient(lightX, lightY, rPos * 0.3, cx, cy, rPos * 1.05);
    shadowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)'); // 高光区
    shadowGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
    shadowGrad.addColorStop(0.72, 'rgba(0, 0, 0, 0.65)'); // 晨昏线渐变
    shadowGrad.addColorStop(1, def.shadowColor);            // 暗夜面实心黑
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    // 边缘内发光（Fresnel 菲涅尔效应）
    const rimGrad = ctx.createRadialGradient(cx, cy, rPos * 0.75, cx, cy, rPos);
    rimGrad.addColorStop(0, 'rgba(0,0,0,0)');
    rimGrad.addColorStop(0.9, def.atmosphereGlowRgba);
    rimGrad.addColorStop(1, 'rgba(255,255,255,0.4)');
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  private renderSaturnRing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    _rotAngle: number,
    isBack: boolean
  ) {
    ctx.save();
    ctx.beginPath();
    if (isBack) {
      // 仅绘制上半弧（被球体遮挡在后面）
      ctx.rect(cx - r * 2.8, cy - r * 1.5, r * 5.6, r * 1.5);
    } else {
      // 仅绘制下半弧（在球体前面）
      ctx.rect(cx - r * 2.8, cy, r * 5.6, r * 1.5);
    }
    ctx.clip();
    // 倾斜光环
    const ringAngle = -0.26;
    const rInner = r * 1.35;
    const rOuter = r * 2.35;
    ctx.translate(cx, cy);
    ctx.rotate(ringAngle);
    const grad = ctx.createRadialGradient(0, 0, Math.max(0, rInner), 0, 0, Math.max(1, rOuter));
    grad.addColorStop(0, 'rgba(217, 119, 6, 0.1)');
    grad.addColorStop(0.2, 'rgba(253, 224, 71, 0.75)');
    grad.addColorStop(0.55, 'rgba(161, 98, 7, 0.25)'); // 卡西尼环缝
    grad.addColorStop(0.7, 'rgba(234, 179, 8, 0.85)');
    grad.addColorStop(1, 'rgba(202, 138, 4, 0.05)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rOuter, rOuter * 0.28, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, rInner, rInner * 0.28, 0, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.restore();
  }
  private renderBlackHole(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    rotAngle: number
  ) {
    ctx.save();
    // 1. 引力透镜超热等离子体吸积盘（上部倾斜透镜）
    const diskR = Math.max(1, r * 2.4);
    const grad = ctx.createRadialGradient(cx, cy, Math.max(0, r * 0.8), cx, cy, diskR);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.15, 'rgba(254, 215, 170, 0.9)');
    grad.addColorStop(0.35, 'rgba(249, 115, 22, 0.8)');
    grad.addColorStop(0.7, 'rgba(225, 29, 72, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.translate(cx, cy);
    ctx.rotate(-0.25 + Math.sin(rotAngle * 0.5) * 0.05);
    // 吸积盘
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, diskR, diskR * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    // 爱因斯坦引力偏折垂直光环
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.55, r * 1.8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
    // 2. 绝对事件视界（Event Horizon · 纯粹黑洞本体）
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // 视界边缘白炽发光环（Photon Sphere）
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}