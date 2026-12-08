/** VanGoghTreeEngine — 梵高之树旗舰视效引擎（≤300 行） */
import { IEffectEngine } from './effectTypes'
import { resolveImageDataUrl, loadImageSafe } from './imageResolver'
import { VanGoghSpiralNode, TreeBranch, SwirlLeafParticle, AmbientFloatingLeaf, VAN_GOGH_CANOPY_PALETTE } from './vanGoghTreeTypes'
import { drawVanGoghSky, drawTrunkAndBranches, drawVanGoghSpiral, drawLeafParticles, drawAmbientLeaves } from './vanGoghTreeRenderer'

export class VanGoghTreeEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private nodes: VanGoghSpiralNode[] = []
  private branches: TreeBranch[] = []
  private swirlParticles: SwirlLeafParticle[] = []
  private ambientLeaves: AmbientFloatingLeaf[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private imgEl: HTMLImageElement | null = null
  private mouse = { x: -999, y: -999, active: false, down: false }
  private tiltX = 0
  private shockwave = { active: false, x: 0, y: 0, radius: 0, maxRadius: 400 }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    this.w = canvas.width || 1280; this.h = canvas.height || 720;
    this.bindEvents(); this.initTreeWorld();
  }

  async loadImage(url: string): Promise<void> {
    try {
      const resolved = await resolveImageDataUrl(url)
      const el = await loadImageSafe(resolved)
      if (el) this.imgEl = el
    } catch {
      // 降级使用程序化自然穹顶
    }
    if (!this.isRunning) this.start()
  }

  private initTreeWorld() {
    const { w, h } = this
    this.nodes = []
    this.branches = []
    this.swirlParticles = []
    this.ambientLeaves = []

    // 1. 生成 24~36 个有机分布的树冠螺旋漩涡核心
    const count = Math.min(38, Math.max(22, Math.floor((w * h) / 32000)))
    const trunkTopX = w * 0.5
    const trunkTopY = h * 0.46

    for (let i = 0; i < count; i++) {
      // 扇形向上仰视展开分布
      const angle = -Math.PI * 0.85 + (Math.PI * 0.7) * (i / (count - 1)) + (Math.random() - 0.5) * 0.35
      const dist = Math.min(w, h) * (0.28 + Math.random() * 0.48)
      const x = trunkTopX + Math.cos(angle) * dist
      const y = trunkTopY + Math.sin(angle) * dist * 0.75

      const pal = VAN_GOGH_CANOPY_PALETTE[Math.floor(Math.random() * VAN_GOGH_CANOPY_PALETTE.length)]
      const radius = Math.min(w, h) * (0.075 + Math.random() * 0.08)
      const arms = Math.random() > 0.4 ? 3 : 2
      const spinDirection = (i % 2 === 0 ? 1 : -1)

      this.nodes.push({
        x,
        y,
        baseX: x,
        baseY: y,
        radius,
        rotation: Math.random() * Math.PI * 2,
        spinSpeed: (0.006 + Math.random() * 0.008) * spinDirection,
        arms,
        swirlDensity: 4 + Math.floor(Math.random() * 3),
        primaryColor: pal.primary,
        secondaryColor: pal.secondary,
        accentColor: pal.accent,
        strokeWidth: Math.max(3.5, radius * 0.09),
        pulsePhase: Math.random() * Math.PI * 2,
      })

      // 为主要漩涡搭建自然树枝连线
      if (i < 16) {
        this.branches.push({
          startX: trunkTopX,
          startY: trunkTopY,
          cp1X: trunkTopX + (x - trunkTopX) * 0.35 + (Math.random() - 0.5) * 40,
          cp1Y: trunkTopY + (y - trunkTopY) * 0.3,
          cp2X: trunkTopX + (x - trunkTopX) * 0.75,
          cp2Y: trunkTopY + (y - trunkTopY) * 0.7,
          endX: x,
          endY: y,
          thickness: Math.max(4, 18 * (1 - dist / Math.max(w, h))),
          color: '#3e2723',
        })
      }

      // 每个漩涡绑定环绕自转飞叶粒子 (6~10 片)
      const leafCount = Math.floor(Math.random() * 5) + 6
      for (let l = 0; l < leafCount; l++) {
        this.swirlParticles.push({
          nodeIndex: i,
          angle: (l / leafCount) * Math.PI * 2,
          dist: radius * (0.25 + Math.random() * 0.7),
          speed: (0.015 + Math.random() * 0.02) * spinDirection,
          size: Math.max(3, radius * 0.06),
          color: pal.accent,
          opacity: 0.6 + Math.random() * 0.4,
          wobblePhase: Math.random() * Math.PI * 2,
        })
      }
    }

    // 2. 生成全景随风轻舞的微风落叶
    const ambientCount = 36
    for (let a = 0; a < ambientCount; a++) {
      this.ambientLeaves.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.4 + Math.random() * 0.8,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        size: 4 + Math.random() * 5,
        color: VAN_GOGH_CANOPY_PALETTE[Math.floor(Math.random() * VAN_GOGH_CANOPY_PALETTE.length)].accent,
        opacity: 0.4 + Math.random() * 0.5,
      })
    }
  }

  private bindEvents() {
    const updateCoord = (clientX: number, clientY: number) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = Math.round((clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((clientY - r.top) * (this.h / r.height))
      this.mouse.active = true
    }

    const onMove = (e: MouseEvent) => updateCoord(e.clientX, e.clientY)
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) updateCoord(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onLeave = () => {
      this.mouse.active = false
      this.mouse.down = false
    }

    const triggerPulse = (clientX: number, clientY: number) => {
      updateCoord(clientX, clientY)
      this.mouse.down = true
      this.shockwave.active = true
      this.shockwave.x = this.mouse.x
      this.shockwave.y = this.mouse.y
      this.shockwave.radius = 10
    }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('mousedown', (e) => triggerPulse(e.clientX, e.clientY))
    this.canvas.addEventListener('mouseup', () => { this.mouse.down = false })
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) triggerPulse(e.touches[0].clientX, e.touches[0].clientY)
    }, { passive: true })
    this.canvas.addEventListener('touchmove', onTouch, { passive: true })
    this.canvas.addEventListener('touchend', onLeave)
  }

  private update() {
    const { w, h, nodes, swirlParticles, ambientLeaves, mouse, shockwave } = this
    this.time++

    // 1. 鼠标悬停 3D 仰视轻微透视视差 (Parallax Tilt)
    if (mouse.active) {
      const targetTilt = (mouse.x - w * 0.5) * 0.08
      this.tiltX += (targetTilt - this.tiltX) * 0.06
    } else {
      this.tiltX *= 0.94
    }

    // 2. 冲击波扩散衰减
    if (shockwave.active) {
      shockwave.radius += 12
      if (shockwave.radius > shockwave.maxRadius) shockwave.active = false
    }

    // 3. 漩涡节点物理动力学：自转 + 鼠标微风力场 + 冲击波共振
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]
      let currentSpin = n.spinSpeed

      if (mouse.active) {
        const dx = n.x - mouse.x
        const dy = n.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 260) {
          const factor = (1 - dist / 260)
          // 靠近鼠标时风暴加速旋转
          currentSpin *= (1 + factor * 2.5)
          // 树枝轻柔推避弹簧恢复
          n.x += (dx / (dist + 1)) * factor * 2
          n.y += (dy / (dist + 1)) * factor * 2
        }
      }

      if (shockwave.active) {
        const sDist = Math.hypot(n.x - shockwave.x, n.y - shockwave.y)
        if (Math.abs(sDist - shockwave.radius) < 60) {
          currentSpin *= 3
          n.radius = Math.min(n.radius * 1.02, 160)
        }
      }

      // 弹性回位
      n.x += (n.baseX + this.tiltX * 0.4 - n.x) * 0.05
      n.y += (n.baseY - n.y) * 0.05

      n.rotation += currentSpin
    }

    // 4. 环绕旋叶自转
    for (let i = 0; i < swirlParticles.length; i++) {
      const p = swirlParticles[i]
      p.angle += p.speed
    }

    // 5. 飘拂散叶全景循环
    for (let i = 0; i < ambientLeaves.length; i++) {
      const l = ambientLeaves[i]
      l.x += l.vx + Math.sin(this.time * 0.02 + i) * 0.5
      l.y += l.vy
      l.rotation += l.rotSpeed
      if (l.y > h + 20) {
        l.y = -20
        l.x = Math.random() * w
      }
    }
  }

  private render() {
    const { ctx, w, h, imgEl, time, branches, tiltX, nodes, swirlParticles, ambientLeaves } = this
    ctx.clearRect(0, 0, w, h)

    // 1. 苍穹与神光
    drawVanGoghSky(ctx, w, h, imgEl, time)

    // 2. 树干与飞檐
    drawTrunkAndBranches(ctx, w, h, branches, tiltX)

    // 3. 梵高旋转厚涂树冠漩涡
    for (let i = 0; i < nodes.length; i++) {
      drawVanGoghSpiral(ctx, nodes[i])
    }

    // 4. 漩涡飞叶
    drawLeafParticles(ctx, swirlParticles, nodes)

    // 5. 环境微风飘叶
    drawAmbientLeaves(ctx, ambientLeaves)
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.update()
      this.render()
      this.animFrameId = requestAnimationFrame(loop)
    }
    this.animFrameId = requestAnimationFrame(loop)
  }

  public stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  public resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.w = w
    this.h = h
    this.canvas.width = w
    this.canvas.height = h
    this.initTreeWorld()
  }

  public destroy() {
    this.stop()
    this.nodes = []
    this.branches = []
    this.swirlParticles = []
    this.ambientLeaves = []
    this.imgEl = null
  }
}
