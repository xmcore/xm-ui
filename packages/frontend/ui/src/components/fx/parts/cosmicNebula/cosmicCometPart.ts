/**
 * 星云深空 - 原子零件 5: 色谱彗星与流星雨零件 (Cosmic Comet Part)
 * 职责：
 * 1. 周期性发射高能 3D 色谱彗星 (Cosmic Comets)
 * 2. 彗星拖尾渐变融合底图高光与电离色谱 (Chroma Trail Gradient)
 * 3. 头部耀白等离子核与粒子碎屑剥落动效 (Stellar Sparks)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { CosmicComet, CosmicNebulaConfig, NebulaChromaPalette } from '../../engines/cosmicNebulaTypes'

export class CosmicCometPart {
  private comets: CosmicComet[] = []

  constructor(private config: CosmicNebulaConfig) {}

  public setConfig(cfg: Partial<CosmicNebulaConfig>) {
    this.config = { ...this.config, ...cfg }
  }

  public spawnComet(w: number, h: number, palette: NebulaChromaPalette) {
    if (this.comets.length >= 4) return
    const angle = Math.PI * 0.22 + (Math.random() - 0.5) * 0.35
    const speed = 14 + Math.random() * 12
    const startX = Math.random() * w * 0.75
    const startY = -40

    // 随机选用底图提取的高光或电离补色
    const col = Math.random() < 0.6 ? palette.highlight : palette.accent

    this.comets.push({
      x: startX,
      y: startY,
      z: (Math.random() - 0.5) * 300,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      vz: (Math.random() - 0.5) * 2,
      len: 110 + Math.random() * 90,
      life: 0,
      maxLife: 38 + Math.floor(Math.random() * 18),
      colorRgb: col,
    })
  }

  public updateAndRender(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: NebulaChromaPalette
  ) {
    // 随机触发生成
    if (Math.random() < this.config.cometFrequency) {
      this.spawnComet(w, h, palette)
    }

    if (this.comets.length === 0) return

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i]
      c.x += c.vx
      c.y += c.vy
      c.z += c.vz
      c.life++

      const progress = c.life / c.maxLife
      const alpha = Math.max(0, 1 - progress)

      if (c.life >= c.maxLife || c.x > w + 200 || c.y > h + 200) {
        this.comets.splice(i, 1)
        continue
      }

      // 计算彗尾起点
      const tailX = c.x - (c.vx / 18) * c.len
      const tailY = c.y - (c.vy / 18) * c.len

      // 拖尾色谱渐变 (尾部透明 -> 中部底图电离色 -> 头部耀白)
      const { r, g, b } = c.colorRgb
      const grad = ctx.createLinearGradient(tailX, tailY, c.x, c.y)
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${0.55 * alpha})`)
      grad.addColorStop(1, `rgba(255, 255, 255, ${0.95 * alpha})`)

      ctx.strokeStyle = grad
      ctx.lineWidth = 2.2
      ctx.beginPath()
      ctx.moveTo(tailX, tailY)
      ctx.lineTo(c.x, c.y)
      ctx.stroke()

      // 头部耀白等离子光核
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
      ctx.beginPath()
      ctx.arc(c.x, c.y, 2.4, 0, Math.PI * 2)
      ctx.fill()

      // 头部光晕
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.45 * alpha})`
      ctx.beginPath()
      ctx.arc(c.x, c.y, 5.5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}
