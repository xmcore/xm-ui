/**
 * 圆形彩虹零件 3: 天堑大桥与车流景深零件 (GrandBridgePart)
 * 横跨两岸的特大公路悬索桥梁、青绿桁架、双向车道与穿梭微光车流
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { GrandBridgeConfig } from '../../engines/circularRainbowTypes'

interface Vehicle {
  x: number
  lane: number // 0: 上行车道, 1: 下行车道
  speed: number
  length: number
  color: string
}

export class GrandBridgePart {
  private vehicles: Vehicle[] = []

  constructor(private config: GrandBridgeConfig) {
    this.initTraffic()
  }

  public setConfig(config: GrandBridgeConfig) {
    this.config = config
    this.initTraffic()
  }

  private initTraffic() {
    this.vehicles = []
    const count = this.config.trafficCount
    for (let i = 0; i < count; i++) {
      this.vehicles.push({
        x: Math.random() * 2000,
        lane: i % 2,
        speed: (this.config.trafficSpeed * (0.8 + Math.random() * 0.4)) * (i % 2 === 0 ? 1 : -1),
        length: 12 + Math.random() * 16,
        color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#38bdf8' : '#cbd5e1'),
      })
    }
  }

  public update(dt: number, width: number) {
    if (!this.config.enabled) return
    for (const v of this.vehicles) {
      v.x += v.speed * dt
      if (v.speed > 0 && v.x > width + 60) v.x = -60
      if (v.speed < 0 && v.x < -60) v.x = width + 60
    }
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number) {
    if (!this.config.enabled) return
    ctx.save()

    const bridgeY = height * this.config.bridgeY
    const bridgeHeight = 36
    const halfH = bridgeHeight * 0.5

    // 1. 桥梁在峡谷水雾中的投影与主钢桁架下层阴影
    ctx.fillStyle = 'rgba(15, 23, 42, 0.45)'
    ctx.fillRect(0, bridgeY + halfH, width, 8)

    // 2. 桥梁主梁底部青绿色桁架层 (花江大桥特有青蓝色钢构)
    ctx.fillStyle = '#0d9488'
    ctx.fillRect(0, bridgeY + halfH - 4, width, 5)

    // 绘制桁架交叉斜撑
    ctx.strokeStyle = '#14b8a6'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    for (let x = 0; x < width; x += 28) {
      ctx.moveTo(x, bridgeY + halfH - 4)
      ctx.lineTo(x + 14, bridgeY + halfH + 1)
      ctx.lineTo(x + 28, bridgeY + halfH - 4)
    }
    ctx.stroke()

    // 3. 桥面柏油公路路面 (深灰)
    ctx.fillStyle = '#334155'
    ctx.fillRect(0, bridgeY - halfH, width, bridgeHeight)

    // 4. 白色金属防撞护栏 (上下双边)
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(0, bridgeY - halfH, width, 3)
    ctx.fillRect(0, bridgeY + halfH - 3, width, 3)

    // 5. 双向车道中间隔离带与虚线
    ctx.strokeStyle = '#e2e8f0'
    ctx.lineWidth = 1.5
    ctx.setLineDash([12, 10])
    ctx.beginPath()
    ctx.moveTo(0, bridgeY)
    ctx.lineTo(width, bridgeY)
    ctx.stroke()
    ctx.setLineDash([])

    // 6. 穿梭行驶的微型车辆
    for (const v of this.vehicles) {
      const vY = v.lane === 0 ? bridgeY - 8 : bridgeY + 3
      ctx.fillStyle = v.color
      ctx.fillRect(v.x, vY, v.length, 5)

      // 车灯微弱前照光晕
      ctx.beginPath()
      ctx.arc(v.speed > 0 ? v.x + v.length + 2 : v.x - 2, vY + 2.5, 3, 0, Math.PI * 2)
      ctx.fillStyle = v.speed > 0 ? 'rgba(254, 240, 138, 0.75)' : 'rgba(239, 68, 68, 0.75)'
      ctx.fill()
    }

    ctx.restore()
  }
}
