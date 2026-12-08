/**
 * 流光画卷 - 观星阳台平台、全息天体 HUD 与桌宠停靠锚点绘制
 */
import { PlatformAnchor, CelestialBodyType } from './types';
import { PLANET_DEFINITIONS } from './planetData';

export class PlatformRenderer {
  /**
   * 获取观景阳台的屏幕像素锚点（供桌宠跨产品寻路与坐下对齐）
   */
  public getAnchor(w: number, h: number): PlatformAnchor {
    const platformW = Math.min(320, w * 0.28);
    const platformH = 76;
    // 放置在右下侧偏中区域（避让任务栏和右下角托盘，留出桌面宠物交互空间）
    const x = w * 0.72;
    const y = h - platformH - 42;
    const surfaceY = y + 14; // 阳台立面顶部站立基准线

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1.0 : 1.0;
    return {
      x,
      y,
      width: platformW,
      height: platformH,
      surfaceY,
      normX: w > 0 ? x / w : 0.72,
      normSurfaceY: h > 0 ? surfaceY / h : 0.88,
      dpr,
      ready: true,
    };
  }

  public render(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    planetType: CelestialBodyType,
    time: number
  ) {
    const anchor = this.getAnchor(w, h);
    const { x, y, width, height, surfaceY } = anchor;
    const halfW = width / 2;

    const pDef = PLANET_DEFINITIONS[planetType];

    ctx.save();

    // 1. 悬浮平台微光地暖投影
    const groundGlow = ctx.createRadialGradient(x, surfaceY + 20, 20, x, surfaceY + 20, halfW * 1.2);
    groundGlow.addColorStop(0, 'rgba(56, 189, 248, 0.18)');
    groundGlow.addColorStop(0.7, 'rgba(14, 165, 233, 0.04)');
    groundGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = groundGlow;
    ctx.fillRect(x - halfW * 1.2, surfaceY, width * 1.2, height + 40);

    // 2. 空间站观星台基座（科技感梯形倒角平板）
    ctx.beginPath();
    ctx.moveTo(x - halfW, surfaceY);
    ctx.lineTo(x + halfW, surfaceY);
    ctx.lineTo(x + halfW * 0.85, y + height);
    ctx.lineTo(x - halfW * 0.85, y + height);
    ctx.closePath();

    const deckGrad = ctx.createLinearGradient(x, surfaceY, x, y + height);
    deckGrad.addColorStop(0, '#1e293b');
    deckGrad.addColorStop(0.4, '#0f172a');
    deckGrad.addColorStop(1, '#020617');
    ctx.fillStyle = deckGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. 平台顶部站立防滑发光边缘
    ctx.beginPath();
    ctx.moveTo(x - halfW + 10, surfaceY);
    ctx.lineTo(x + halfW - 10, surfaceY);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // 4. 平台边缘全息安全光标与呼吸信标灯
    const beaconPulse = (Math.sin(time * 0.05) + 1) * 0.5;
    ctx.fillStyle = `rgba(56, 189, 248, ${0.4 + beaconPulse * 0.6})`;
    ctx.beginPath();
    ctx.arc(x - halfW + 18, surfaceY - 3, 2.5, 0, Math.PI * 2);
    ctx.arc(x + halfW - 18, surfaceY - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 5. 观景阳台上方全息 HUD 投影（观测天体信息，桌宠眺望时显得极具科技感）
    this.renderHologramHud(ctx, x, surfaceY - 45, pDef?.name || 'CELESTIAL');

    ctx.restore();
  }

  private renderHologramHud(ctx: CanvasRenderingContext2D, cx: number, cy: number, planetName: string) {
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';

    // HUD 瞄准括号
    const bracketW = 75;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1;

    // 左括号
    ctx.beginPath();
    ctx.moveTo(cx - bracketW, cy - 8);
    ctx.lineTo(cx - bracketW - 5, cy);
    ctx.lineTo(cx - bracketW, cy + 8);
    ctx.stroke();

    // 右括号
    ctx.beginPath();
    ctx.moveTo(cx + bracketW, cy - 8);
    ctx.lineTo(cx + bracketW + 5, cy);
    ctx.lineTo(cx + bracketW, cy + 8);
    ctx.stroke();

    // 文本指示
    ctx.fillText(`OBSERVATION // ${planetName.split(' ')[0]}`, cx, cy + 3);

    ctx.restore();
  }
}
