/**
 * @file ringDrawer.ts
 * @description PersonaGalaxy3D 外环全息多维导航仪与能量激光引线绘制器
 * 遵循单文件 ≤ 300 行死锁红线规范。
 */

import type { GalaxyDimensionItem, OrbitNode3D } from './types';

export interface RingCapsuleLayout {
  key: string;
  item: GalaxyDimensionItem;
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
}

/** 跨浏览器兼容的圆角矩形路径绘制 */
export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

/** 计算外环维度胶囊卡片的环形几何布局 */
export function calculateRingLayout(
  cx: number,
  cy: number,
  dims: GalaxyDimensionItem[]
): { rx: number; ry: number; capsules: RingCapsuleLayout[] } {
  const count = dims.length || 1;
  const rx = Math.max(160, Math.min(cx - 90, (cy - 48) * 1.18, 255));
  const ry = Math.max(130, Math.min(cy - 48, rx / 1.18, 210));
  const w = 134;
  const h = 32;

  const capsules: RingCapsuleLayout[] = dims.map((dim, i) => {
    const angle = -Math.PI / 2 + (i / count) * Math.PI * 2;
    const x = cx + Math.cos(angle) * rx;
    const y = cy + Math.sin(angle) * ry;
    return {
      key: dim.key,
      item: dim,
      x,
      y,
      w,
      h,
      angle,
    };
  });

  return { rx, ry, capsules };
}

/** 绘制全息外环轨道背景（刻度环、同心细虚线、科技感星环） */
export function drawOuterRingTrack(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  isDark: boolean,
  animTime: number
) {
  ctx.save();

  // 1. 主环轨道光晕与纤细主线
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = isDark ? 'rgba(99, 102, 241, 0.16)' : 'rgba(79, 70, 229, 0.12)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 2. 外部同心动态旋转细虚线环
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx + 14, ry + 12, 0, 0, Math.PI * 2);
  ctx.setLineDash([3, 10]);
  ctx.lineDashOffset = -(animTime * 0.012) % 26;
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(100, 116, 139, 0.15)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();

  // 3. 罗盘微刻度线（每 15 度一根纤细刻度）
  const tickCount = 24;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const len = isMajor ? 5 : 2.5;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const x1 = cx + cos * (rx - len);
    const y1 = cy + sin * (ry - len * (ry / rx));
    const x2 = cx + cos * (rx + len);
    const y2 = cy + sin * (ry + len * (ry / rx));

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = isMajor
      ? (isDark ? 'rgba(99, 102, 241, 0.25)' : 'rgba(79, 70, 229, 0.2)')
      : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(148, 163, 184, 0.12)');
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  ctx.restore();
}

/** 绘制外环卡片与内部 3D 卫星之间的动态能量激光引线 */
export function drawConnectingLaser(
  ctx: CanvasRenderingContext2D,
  capsule: RingCapsuleLayout,
  node: OrbitNode3D,
  color: string,
  isDark: boolean,
  isSelected: boolean,
  animTime: number
) {
  ctx.save();

  // 引线主体
  ctx.beginPath();
  ctx.moveTo(capsule.x, capsule.y);
  ctx.lineTo(node.screenX, node.screenY);
  ctx.strokeStyle = isSelected ? color : (isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(79, 70, 229, 0.25)');
  ctx.lineWidth = isSelected ? 1.6 : 1.0;
  ctx.stroke();

  // 沿引线流动的定向光子微粒
  const particleT = (animTime * 0.0015) % 1;
  const px = capsule.x + (node.screenX - capsule.x) * particleT;
  const py = capsule.y + (node.screenY - capsule.y) * particleT;
  ctx.beginPath();
  ctx.arc(px, py, isSelected ? 2.5 : 1.8, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = color;
  ctx.shadowBlur = 6;
  ctx.fill();

  ctx.restore();
}

/** 绘制外环交互胶囊卡片（高通透琉璃晶体质感，拒绝实黑） */
export function drawRingCapsule(
  ctx: CanvasRenderingContext2D,
  cap: RingCapsuleLayout,
  isHovered: boolean,
  isSelected: boolean,
  isDark: boolean,
  animTime: number
) {
  const { x, y, w, h, item } = cap;
  const color = item.color || '#6366f1';
  const scale = isSelected ? 1.05 : isHovered ? 1.03 : 1.0;

  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1.0) {
    ctx.scale(scale, scale);
  }

  const left = -w / 2;
  const top = -h / 2;

  // 1. 选中时的脉冲光晕波纹
  if (isSelected) {
    const pulseProgress = (animTime * 0.002) % 1;
    const pulseOffset = pulseProgress * 7;
    const pulseAlpha = (1 - pulseProgress) * 0.45;
    ctx.save();
    ctx.beginPath();
    drawRoundedRect(ctx, left - pulseOffset, top - pulseOffset, w + pulseOffset * 2, h + pulseOffset * 2, 16 + pulseOffset);
    ctx.strokeStyle = color;
    ctx.globalAlpha = pulseAlpha;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // 2. 胶囊卡片主体背景 (琉璃高透微光)
  ctx.beginPath();
  drawRoundedRect(ctx, left, top, w, h, 16);

  if (isSelected) {
    ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.92)' : 'rgba(255, 255, 255, 0.96)';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
  } else if (isHovered) {
    ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.88)' : 'rgba(255, 255, 255, 0.95)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
    ctx.shadowBlur = 6;
  } else {
    ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.88)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.04)';
    ctx.shadowBlur = 3;
  }
  ctx.fill();

  // 3. 晶圆描边
  ctx.strokeStyle = isSelected
    ? color
    : isHovered
    ? (isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(79, 70, 229, 0.4)')
    : (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(226, 232, 240, 0.9)');
  ctx.lineWidth = isSelected ? 1.8 : 1.0;
  ctx.stroke();

  // 4. 左侧灵动宝石光核
  const dotX = left + 14;
  const dotY = 0;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = isSelected ? 6 : 2;
  ctx.fill();

  // 5. 维度标题文本
  ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isSelected
    ? (isDark ? '#ffffff' : '#0f172a')
    : isHovered
    ? (isDark ? '#f1f5f9' : '#1e293b')
    : (isDark ? 'rgba(255, 255, 255, 0.88)' : 'rgba(30, 41, 59, 0.9)');
  ctx.shadowBlur = 0;
  ctx.fillText(item.name, left + 23, 0.5);

  // 6. 右侧精巧分值徽章胶囊
  const badgeW = 28;
  const badgeH = 17;
  const badgeX = left + w - badgeW - 6;
  const badgeY = -badgeH / 2;

  ctx.beginPath();
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 8.5);
  ctx.fillStyle = isSelected ? `${color}28` : (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(241, 245, 249, 0.9)');
  ctx.fill();
  ctx.strokeStyle = isSelected ? color : `${color}40`;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.font = '800 9.5px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(`${item.score}`, badgeX + badgeW / 2, 0.5);

  ctx.restore();
}
