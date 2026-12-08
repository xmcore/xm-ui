/**
 * @file drawer.ts
 * @description PersonaGalaxy3D 高通透水晶质感球体、全息商业雷达与晶圆徽章绘制器
 * 绝无黑漆漆实心阴影，绝无违规 emoji，呈现通透晶莹的水晶玻璃质感。
 * 遵循单文件 ≤ 300 行死锁红线规范。
 */

import type { OrbitNode3D, PersonaGalaxyData } from './types';

/** 绘制 3D 倾斜六维商业雷达底盘与通透多边形 */
export function drawRadarFloor(
  ctx: CanvasRenderingContext2D,
  data: PersonaGalaxyData | null,
  isDark: boolean,
  project: (x: number, y: number, z: number) => { sx: number; sy: number; scale: number; z: number },
  cx: number,
  cy: number
) {
  const dims = data?.dimensions || [];
  const n = Math.max(3, dims.length);
  const floorY = 46;

  ctx.save();
  const tiers = [0.35, 0.7, 1.0];
  for (let t = 0; t < tiers.length; t++) {
    const maxR = 150 * tiers[t];
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const p = project(Math.cos(ang) * maxR, floorY, Math.sin(ang) * maxR);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.strokeStyle = isDark ? `rgba(99, 102, 241, ${0.12 + t * 0.08})` : `rgba(79, 70, 229, ${0.08 + t * 0.06})`;
    ctx.lineWidth = t === tiers.length - 1 ? 1.2 : 0.8;
    ctx.stroke();
  }

  const polyPoints: Array<{ sx: number; sy: number }> = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2;
    const originP = project(0, floorY, 0);
    const edgeP = project(Math.cos(ang) * 150, floorY, Math.sin(ang) * 150);
    ctx.beginPath();
    ctx.moveTo(originP.sx, originP.sy);
    ctx.lineTo(edgeP.sx, edgeP.sy);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(100, 116, 139, 0.12)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    const score = dims[i]?.score ?? 60;
    const scoreR = (Math.max(25, score) / 100) * 150;
    polyPoints.push(project(Math.cos(ang) * scoreR, floorY, Math.sin(ang) * scoreR));
  }

  if (polyPoints.length > 2) {
    ctx.beginPath();
    polyPoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
    ctx.closePath();
    const polyGrad = ctx.createLinearGradient(cx - 100, cy, cx + 100, cy + 60);
    polyGrad.addColorStop(0, isDark ? 'rgba(168, 85, 247, 0.22)' : 'rgba(79, 70, 229, 0.16)');
    polyGrad.addColorStop(1, isDark ? 'rgba(34, 211, 238, 0.18)' : 'rgba(6, 182, 212, 0.14)');
    ctx.fillStyle = polyGrad;
    ctx.fill();
    ctx.strokeStyle = isDark ? 'rgba(168, 85, 247, 0.6)' : 'rgba(79, 70, 229, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();
}

/** 绘制高通透全息水晶质感球体与特征说明 */
export function drawSatellite(
  ctx: CanvasRenderingContext2D,
  node: OrbitNode3D,
  cx: number,
  cy: number,
  isDark: boolean,
  isSelected: boolean,
  photons: Array<{ t: number; nodeIndex: number }>,
  allNodes: OrbitNode3D[]
) {
  const color = node.item.color || '#8b5cf6';
  const isHovered = node.hovered;
  const scale = node.scale;

  ctx.save();
  // 纤细定向能量连线
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(node.screenX, node.screenY);
  ctx.strokeStyle = isSelected || isHovered ? color : (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(148, 163, 184, 0.25)');
  ctx.lineWidth = isSelected ? 1.8 : 0.8;
  ctx.stroke();

  // 定向脉冲光子
  for (const p of photons) {
    if (allNodes[p.nodeIndex]?.item.key === node.item.key) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx + (node.screenX - cx) * p.t, cy + (node.screenY - cy) * p.t, 1.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const r = (16 + (node.item.score / 100) * 6) * scale * (isSelected ? 1.2 : isHovered ? 1.1 : 1.0);

  // 1. 柔和环境光晕 (无黑边)
  const glow = ctx.createRadialGradient(node.screenX, node.screenY, r * 0.3, node.screenX, node.screenY, r * 1.8);
  glow.addColorStop(0, `${color}55`);
  glow.addColorStop(0.6, `${color}18`);
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(node.screenX, node.screenY, r * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // 2. 高通透水晶琉璃球体（拒绝深黑，采用高光透光渲染）
  const crystal = ctx.createRadialGradient(
    node.screenX - r * 0.35,
    node.screenY - r * 0.35,
    r * 0.05,
    node.screenX,
    node.screenY,
    r
  );
  crystal.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); // 顶部高光亮核
  crystal.addColorStop(0.25, `${color}bb`);              // 通透纯粹主色
  crystal.addColorStop(0.65, `${color}44`);              // 晶体中层透光
  crystal.addColorStop(0.9, `${color}88`);               // 菲涅尔深层色彩
  crystal.addColorStop(1, 'rgba(255, 255, 255, 0.7)');   // 晶莹边缘反光
  ctx.fillStyle = crystal;
  ctx.beginPath();
  ctx.arc(node.screenX, node.screenY, r, 0, Math.PI * 2);
  ctx.fill();

  // 3. 水晶顶端弯月高光弧（晶莹感点睛之笔）
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(
    node.screenX - r * 0.3,
    node.screenY - r * 0.32,
    r * 0.42,
    r * 0.22,
    -Math.PI / 4,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
  ctx.restore();

  // 选中或悬浮时的水晶高亮描边
  if (isSelected || isHovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // 4. 清晰通透的微型特征标签（避免与外环及中央徽章文字挤压重叠）
  ctx.textAlign = 'center';
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.9)';
  ctx.shadowBlur = isDark ? 4 : 2;

  if (isSelected || isHovered) {
    ctx.font = `bold ${Math.max(10, Math.round(11 * scale))}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
    ctx.fillText(node.item.name, node.screenX, node.screenY + r + 13 * scale);

    ctx.font = `600 ${Math.max(9, Math.round(9.5 * scale))}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(`${node.item.score}分 · ${node.item.tag}`, node.screenX, node.screenY + r + 25 * scale);
  } else {
    ctx.font = `bold ${Math.max(9, Math.round(10 * scale))}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(node.item.tag || node.item.name, node.screenX, node.screenY + r + 12 * scale);
  }
  ctx.restore();
}

/** 绘制中央高通透水晶全息商业徽章（拒绝黑团，绝无违规 emoji） */
export function drawCoreBadge(
  ctx: CanvasRenderingContext2D,
  data: PersonaGalaxyData | null,
  cx: number,
  cy: number,
  zoom: number,
  isDark: boolean
) {
  const coreR = 26 * zoom;
  const name = data?.nickname || '客户画像';
  const dims = data?.dimensions || [];
  const avgScore = dims.length ? Math.round(dims.reduce((sum, d) => sum + d.score, 0) / dims.length) : 80;
  const rank = avgScore >= 85 ? 'SSS' : avgScore >= 75 ? 'S' : avgScore >= 65 ? 'A' : 'B';
  const rankTitle = rank === 'SSS' ? '顶级核心商机' : rank === 'S' ? '高价值决策客' : rank === 'A' ? '潜力培育客' : '常态客户';

  ctx.save();
  // 柔和脉冲微光
  const pulseR = coreR + Math.sin(Date.now() * 0.003) * 4;
  const glow = ctx.createRadialGradient(cx, cy, coreR * 0.4, cx, cy, pulseR * 2.2);
  glow.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
  glow.addColorStop(0.5, 'rgba(99, 102, 241, 0.15)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, pulseR * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // 中央通透水晶晶片（拒绝死黑，采用蓝金双色琉璃透光）
  const disc = ctx.createRadialGradient(cx - coreR * 0.3, cy - coreR * 0.3, coreR * 0.1, cx, cy, coreR);
  disc.addColorStop(0, '#ffffff');
  disc.addColorStop(0.3, 'rgba(99, 102, 241, 0.85)');
  disc.addColorStop(0.7, 'rgba(79, 70, 229, 0.65)');
  disc.addColorStop(1, 'rgba(168, 85, 247, 0.5)');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fill();

  // 双层金珀细环
  ctx.strokeStyle = rank === 'SSS' || rank === 'S' ? 'rgba(245, 158, 11, 0.9)' : 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // 纯文字商业等级标识（严禁 emoji）
  ctx.font = '900 13px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 3;
  ctx.fillText(rank, cx, cy + 4.5);

  // 客户名称
  ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
  ctx.shadowBlur = isDark ? 4 : 2;
  ctx.fillText(name, cx, cy + coreR + 15);

  // 商业评级简述
  ctx.font = '600 10px system-ui, -apple-system, sans-serif';
  ctx.fillStyle = rank === 'SSS' || rank === 'S' ? '#d97706' : (isDark ? '#38bdf8' : '#0284c7');
  ctx.fillText(`${rank}级 · ${rankTitle}`, cx, cy + coreR + 28);
  ctx.restore();
}
