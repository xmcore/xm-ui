/**
 * forcefieldDriver.ts — 真实物理手势触控碰撞场驱动器
 * 计算瞬时运动速度矢量、流体力学惯性阻尼及点击产生的各向异性冲击波
 */

export interface ForcefieldState {
  mouse: [number, number, number];           // x, y (归一化), active
  velocity: [number, number];                // vx, vy (瞬时速度矢量)
  shockwave: [number, number, number, number]; // cx, cy, radius, intensity
}

export class ForcefieldDriver {
  private lastX = 0;
  private lastY = 0;
  private currentX = 0;
  private currentY = 0;
  private vx = 0;
  private vy = 0;
  private active = 0;
  private down = 0;

  // 冲击波生命周期
  private shockCenterX = 0;
  private shockCenterY = 0;
  private shockProgress = 1.0; // 0..1, 1 为结束
  private shockIntensity = 0.0;

  onPointerMove(clientX: number, clientY: number, rect: DOMRect): void {
    const normX = ((clientX - rect.left) / rect.width - 0.5) * 2.0;
    const normY = -(((clientY - rect.top) / rect.height - 0.5) * 2.0); // WebGL Y 轴向上

    const dx = normX - this.currentX;
    const dy = normY - this.currentY;

    // 速度平滑滤波 (EMA: 指数移动平均)
    this.vx = this.vx * 0.4 + dx * 0.6;
    this.vy = this.vy * 0.4 + dy * 0.6;

    this.lastX = this.currentX;
    this.lastY = this.currentY;
    this.currentX = normX;
    this.currentY = normY;
    this.active = 1.0;
  }

  onPointerDown(clientX: number, clientY: number, rect: DOMRect): void {
    this.down = 1.0;
    const normX = ((clientX - rect.left) / rect.width - 0.5) * 2.0;
    const normY = -(((clientY - rect.top) / rect.height - 0.5) * 2.0);
    this.currentX = normX;
    this.currentY = normY;

    // 激发引力冲击波
    this.shockCenterX = normX;
    this.shockCenterY = normY;
    this.shockProgress = 0.0;
    this.shockIntensity = 1.0;
  }

  onPointerUp(): void {
    this.down = 0.0;
  }

  onPointerLeave(): void {
    this.active = 0.0;
    this.down = 0.0;
  }

  update(dtSec = 0.016): ForcefieldState {
    // 1. 动量惯性阻尼衰减 (Inertial Friction Damping)
    this.vx *= 0.91;
    this.vy *= 0.91;

    // 2. 冲击波向外同心扩散与能量衰减
    if (this.shockProgress < 1.0) {
      this.shockProgress += dtSec * 1.8; // 约 0.55 秒内扩散完毕
      if (this.shockProgress >= 1.0) {
        this.shockProgress = 1.0;
        this.shockIntensity = 0.0;
      } else {
        // 强度非线性衰减
        const remaining = 1.0 - this.shockProgress;
        this.shockIntensity = remaining * remaining;
      }
    }

    const shockRadius = this.shockProgress * 1.4; // 最大扩散至视口外围

    return {
      mouse: [this.currentX, this.currentY, this.down > 0 ? 1.0 : this.active],
      velocity: [this.vx, this.vy],
      shockwave: [this.shockCenterX, this.shockCenterY, shockRadius, this.shockIntensity],
    };
  }
}
