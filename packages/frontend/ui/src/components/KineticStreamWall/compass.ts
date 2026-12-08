/**
 * 360° 交互式动力学倾角罗盘引擎 (Kinetic Angle Compass)
 * 支持用户在画布上按住即刻唤起全息空间罗盘，随鼠标滑动自由旋转版面角度 (0° ~ 360°)
 * ≤300行规范
 */

export interface CompassOptions {
  onAngleChange: (angleDeg: number) => void
  onCompassActiveChange?: (active: boolean) => void
}

export class AngleCompass {
  public active = false
  public animProgress = 0
  public centerX = 0
  public centerY = 0
  public currentAngle = 45
  public pointerDist = 0

  private targetProgress = 0
  private options: CompassOptions

  constructor(options: CompassOptions, initialAngle = 45) {
    this.options = options
    this.currentAngle = initialAngle
  }

  public activate(x: number, y: number, currentAngle: number) {
    this.active = true
    this.targetProgress = 1
    this.centerX = x
    this.centerY = y
    this.currentAngle = currentAngle
    this.pointerDist = 45
    this.options.onCompassActiveChange?.(true)
  }

  public deactivate() {
    if (!this.active) return
    this.active = false
    this.targetProgress = 0
    this.options.onCompassActiveChange?.(false)
  }

  public updatePointer(x: number, y: number) {
    if (!this.active) return
    const dx = x - this.centerX
    const dy = y - this.centerY
    const dist = Math.sqrt(dx * dx + dy * dy)
    this.pointerDist = dist

    // 远离中心时计算极坐标角度 (0° ~ 360°)
    if (dist > 12) {
      const rad = Math.atan2(dy, dx)
      let deg = (rad * 180) / Math.PI
      if (deg < 0) deg += 360

      // 在主要方位角 (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°) 附近设置 ±2.5° 磁吸手感
      const snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360]
      for (const snap of snapAngles) {
        if (Math.abs(deg - snap) < 2.5) {
          deg = snap === 360 ? 0 : snap
          break
        }
      }

      this.currentAngle = Math.round(deg * 10) / 10
      this.options.onAngleChange(this.currentAngle)
    }
  }

  public step(dt: number) {
    // 平滑淡入淡出动画过渡
    const speed = this.active ? 0.22 : 0.26
    this.animProgress += (this.targetProgress - this.animProgress) * speed * dt
    if (!this.active && this.animProgress < 0.005) {
      this.animProgress = 0
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    if (this.animProgress <= 0.005) return
    drawCompass(ctx, this)
  }
}

function drawCompass(ctx: CanvasRenderingContext2D, c: AngleCompass) {
  const p = c.animProgress
  const cx = c.centerX
  const cy = c.centerY
  const angleRad = (c.currentAngle * Math.PI) / 180
  const radius = 78
  const scale = 0.7 + 0.3 * p

  ctx.save()
  ctx.globalAlpha = p

  // 1. 背景暗色全息光晕
  const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.5 * scale)
  bgGrad.addColorStop(0, 'rgba(15, 23, 42, 0.75)')
  bgGrad.addColorStop(0.65, 'rgba(15, 23, 42, 0.45)')
  bgGrad.addColorStop(1, 'rgba(15, 23, 42, 0)')
  ctx.fillStyle = bgGrad
  ctx.beginPath()
  ctx.arc(cx, cy, radius * 1.5 * scale, 0, Math.PI * 2)
  ctx.fill()

  // 2. 外部主刻度圆环
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(scale, scale)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.stroke()

  // 内部虚线环
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
  ctx.lineWidth = 1
  ctx.setLineDash([3, 5])
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.52, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])

  // 3. 360° 放射刻度线
  for (let deg = 0; deg < 360; deg += 15) {
    const rad = (deg * Math.PI) / 180
    const isMajor = deg % 45 === 0
    const isClassic = deg === 45
    const len = isMajor ? (isClassic ? 10 : 8) : 4

    ctx.strokeStyle = isClassic
      ? 'rgba(0, 242, 254, 0.95)'
      : isMajor
        ? 'rgba(99, 102, 241, 0.85)'
        : 'rgba(255, 255, 255, 0.22)'
    ctx.lineWidth = isMajor ? 2 : 1

    const x1 = Math.cos(rad) * (radius - len)
    const y1 = Math.sin(rad) * (radius - len)
    const x2 = Math.cos(rad) * radius
    const y2 = Math.sin(rad) * radius

    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
  }

  // 4. 当前角度激光指示器 (Laser Pointer)
  const pointerLen = Math.max(radius * 0.92, Math.min(c.pointerDist / scale, radius * 1.35))
  const px = Math.cos(angleRad) * pointerLen
  const py = Math.sin(angleRad) * pointerLen

  // 发光激光束
  const laserGrad = ctx.createLinearGradient(0, 0, px, py)
  laserGrad.addColorStop(0, 'rgba(99, 102, 241, 0.2)')
  laserGrad.addColorStop(0.5, 'rgba(99, 102, 241, 0.8)')
  laserGrad.addColorStop(1, 'rgba(0, 242, 254, 1)')

  ctx.strokeStyle = laserGrad
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(px, py)
  ctx.stroke()

  // 激光端点光球
  ctx.fillStyle = '#00f2fe'
  ctx.shadowColor = '#00f2fe'
  ctx.shadowBlur = 12
  ctx.beginPath()
  ctx.arc(px, py, 4.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // 5. 圆心枢纽晶体
  ctx.fillStyle = 'rgba(99, 102, 241, 0.9)'
  ctx.beginPath()
  ctx.arc(0, 0, 8, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.restore()

  // 6. 顶部实时角度 HUD 胶囊
  drawAngleHud(ctx, cx, cy - (radius + 36) * scale, c.currentAngle)

  ctx.restore()
}

function drawAngleHud(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  const text = `${Math.round(angle)}°`
  const subText = '360° 旋转排版'
  const pillW = 110
  const pillH = 34
  const pillX = x - pillW / 2
  const pillY = y - pillH / 2

  // 胶囊背景
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 4

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)'
  ctx.beginPath()
  ctx.roundRect(pillX, pillY, pillW, pillH, 17)
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.strokeStyle = 'rgba(99, 102, 241, 0.55)'
  ctx.lineWidth = 1
  ctx.stroke()

  // 文本渲染
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#00f2fe'
  ctx.font = 'bold 14px system-ui, -apple-system, sans-serif'
  ctx.fillText(text, x, y - 5)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
  ctx.font = '9px system-ui, -apple-system, sans-serif'
  ctx.fillText(subText, x, y + 9)

  ctx.restore()
}
