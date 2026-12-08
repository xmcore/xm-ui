/** DimensionFoldEngine — 3D 粒子大气压强向心挤压场引擎（≤300 行） */
import type { DimensionFoldOptions, CompressionNodeItem, VortexParticle, StarDust, PressureJet, CollisionSpark, ClickRipple } from './DimensionFoldTypes'
import { drawAtmosphericField, drawCelestialNode, drawSingularityBoundary } from './DimensionFoldRenderers'

export class DimensionFoldEngine {
  private canvas: HTMLCanvasElement; private ctx: CanvasRenderingContext2D
  private options: Required<DimensionFoldOptions>
  private animId = 0; private lastTime = 0
  private vortices: VortexParticle[] = []; private stars: StarDust[] = []
  private jets: PressureJet[] = []; private sparks: CollisionSpark[] = []
  private ripples: ClickRipple[] = []
  private hoveredNodeId: string | null = null
  private burstRadius = 0; private smoothProgress = 0
  private shakeX = 0; private shakeY = 0

  constructor(canvas: HTMLCanvasElement, options?: DimensionFoldOptions) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) throw new Error('Failed to get Canvas 2D context')
    this.ctx = ctx
    this.options = {
      mode: options?.mode ?? 'idle', progress: options?.progress ?? 0,
      outerRadiusRatio: options?.outerRadiusRatio ?? 1.0, innerRadiusRatio: options?.innerRadiusRatio ?? 0.45,
      primaryColor: options?.primaryColor ?? '#2563eb', accentColor: options?.accentColor ?? '#06b6d4',
      interactive: options?.interactive ?? true, compressMode: options?.compressMode ?? 'balanced',
      mediaInfo: options?.mediaInfo ?? null, outputPath: options?.outputPath ?? '',
      estBytes: options?.estBytes ?? 0, savedPercent: options?.savedPercent ?? 0,
      hasVideo: options?.hasVideo ?? false, isPlaying: options?.isPlaying ?? true,
      onModeChange: options?.onModeChange ?? (() => {}), onPickFile: options?.onPickFile ?? (() => {}),
      onSelectExportDir: options?.onSelectExportDir ?? (() => {}), onStartCompress: options?.onStartCompress ?? (() => {}),
      onCancelCompress: options?.onCancelCompress ?? (() => {}), onTogglePlay: options?.onTogglePlay ?? (() => {}),
      onTick: options?.onTick ?? (() => {}),
    }
    this.initCanvas(); this.initStars(); this.initVortices(); this.initJets(); this.bindEvents(); this.startLoop()
  }

  private initCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = this.canvas.getBoundingClientRect()
    this.canvas.width = (rect.width || 800) * dpr; this.canvas.height = (rect.height || 500) * dpr
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  private initStars() {
    const rect = this.canvas.getBoundingClientRect(), w = rect.width || 800, h = rect.height || 500
    this.stars = Array.from({ length: 85 }, () => ({
      x: Math.random() * w, y: Math.random() * h, size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.7 + 0.2, twinkleSpeed: Math.random() * 0.02 + 0.005,
    }))
  }

  private initVortices() {
    const rect = this.canvas.getBoundingClientRect(), maxR = Math.min(rect.width, rect.height) * 0.45 || 220
    const colors = ['#2563eb', '#06b6d4', '#38bdf8', '#60a5fa', '#ffffff', '#8b5cf6']
    this.vortices = Array.from({ length: 210 }, (_, i) => ({
      angle: Math.random() * Math.PI * 2, distance: Math.random() * maxR * 0.95 + 20,
      speed: (Math.random() * 0.003 + 0.001) * (i % 2 === 0 ? 1 : -1), radialSpeed: Math.random() * 0.4 + 0.2,
      size: Math.random() * 2.4 + 1.0, alpha: Math.random() * 0.7 + 0.25, color: colors[i % colors.length],
      z: Math.random() * 0.8 + 0.2, phase: Math.random() * Math.PI * 2,
    }))
  }

  private initJets() {
    const angles = [-Math.PI * 5 / 6, -Math.PI / 2, -Math.PI / 6, Math.PI * 5 / 6, Math.PI / 2, Math.PI / 6]
    this.jets = Array.from({ length: 54 }, (_, i) => ({
      id: i, progress: Math.random(), speed: Math.random() * 0.02 + 0.01,
      angle: angles[i % angles.length], spread: (Math.random() - 0.5) * 0.4,
      color: i % 3 === 0 ? '#2563eb' : i % 3 === 1 ? '#06b6d4' : '#38bdf8', size: Math.random() * 2.2 + 1.2,
    }))
  }

  private computeNodes(baseR: number): CompressionNodeItem[] {
    if (!this.options.hasVideo) return []
    const isProc = this.options.mode === 'folding', curM = this.options.compressMode
    const origBytes = this.options.mediaInfo?.fileSizeBytes || 0
    const origMb = origBytes > 0 ? (origBytes / (1024 * 1024)).toFixed(1) : '0'
    const isPlaying = this.options.isPlaying ?? true

    const defs: { id: CompressionNodeItem['id']; a: number; label: string; sub: string; col: string; act?: boolean; w: number; h: number }[] = [
      { id: 'wechat', a: -Math.PI * 5 / 6, label: '微信极简', sub: '≤ 25MB', col: '#06b6d4', act: curM === 'wechat', w: 110, h: 42 },
      { id: 'balanced', a: -Math.PI / 2, label: '黄金均衡', sub: '推荐', col: '#2563eb', act: curM === 'balanced', w: 110, h: 42 },
      { id: 'extreme', a: -Math.PI / 6, label: '极智深压', sub: 'AV1极限', col: '#8b5cf6', act: curM === 'extreme', w: 110, h: 42 },
      { id: 'source', a: Math.PI * 5 / 6, label: `${origMb} MB`, sub: '换片', col: '#38bdf8', w: 90, h: 42 },
      { id: 'folder', a: Math.PI / 6, label: (this.options.outputPath.split(/[/\\\\]/).pop() || '目录').slice(0, 8), sub: '路径', col: '#06b6d4', w: 100, h: 42 },
      { id: 'play', a: Math.PI * 4 / 5, label: isPlaying ? '暂停' : '播放', sub: '预览', col: isPlaying ? '#38bdf8' : '#94a3b8', act: isPlaying, w: 85, h: 42 },
      {
        id: 'launch', a: Math.PI / 2,
        label: isProc ? `正在压缩 ${Math.round(this.smoothProgress)}%` : '启动压缩',
        sub: '', col: isProc ? '#f59e0b' : '#2563eb', act: true, w: 150, h: 36,
      },
    ]

    const time = this.lastTime, beatPeriod = 750
    return defs.map((d, idx) => {
      // 默认随节拍向心律动敲打圆环；鼠标移上时静止定焦锁定 (敲击位移=0)
      let knockOffset = 0
      if (d.id !== 'launch' && this.hoveredNodeId !== d.id) {
        const phase = ((time + idx * 95) % beatPeriod) / beatPeriod
        if (phase < 0.18) knockOffset = Math.sin((phase / 0.18) * Math.PI) * 7.5
      }
      const dist = (baseR + 42) - knockOffset
      return {
        id: d.id, angle: d.a, label: d.label, subLabel: d.sub, color: d.col, active: d.act,
        x: Math.cos(d.a) * dist, y: Math.sin(d.a) * dist, radius: 24, hitW: d.w, hitH: d.h,
      }
    })
  }

  private bindEvents() {
    const getPos = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect()
      return { mx: e.clientX - rect.left - rect.width / 2, my: e.clientY - rect.top - rect.height / 2, baseR: Math.min(rect.width, rect.height) * 0.38 }
    }

    this.canvas.addEventListener('pointermove', (e) => {
      const { mx, my, baseR } = getPos(e)
      const nodes = this.computeNodes(baseR)
      let hitId: string | null = null
      for (const n of nodes) {
        if (Math.abs(mx - n.x) <= n.hitW / 2 + 10 && Math.abs(my - n.y) <= n.hitH / 2 + 10) {
          hitId = n.id; break
        }
      }
      this.hoveredNodeId = hitId
      this.canvas.style.cursor = hitId ? 'pointer' : 'default'
    })

    this.canvas.addEventListener('pointerdown', (e) => {
      const { mx, my, baseR } = getPos(e)
      const nodes = this.computeNodes(baseR)
      for (const n of nodes) {
        if (Math.abs(mx - n.x) <= n.hitW / 2 + 12 && Math.abs(my - n.y) <= n.hitH / 2 + 12) {
          this.ripples.push({ x: n.x, y: n.y, radius: 5, maxRadius: 55, color: n.color, alpha: 1.0 })
          if (n.id === 'wechat' || n.id === 'balanced' || n.id === 'extreme') this.options.onModeChange(n.id)
          else if (n.id === 'source') this.options.onPickFile()
          else if (n.id === 'folder') this.options.onSelectExportDir()
          else if (n.id === 'play') this.options.onTogglePlay()
          else if (n.id === 'launch') {
            this.options.mode === 'folding' ? this.options.onCancelCompress() : this.options.onStartCompress()
          }
          break
        }
      }
    })
    this.canvas.addEventListener('pointerleave', () => { this.hoveredNodeId = null; this.canvas.style.cursor = 'default' })
  }

  public setOptions(options: Partial<DimensionFoldOptions>) {
    if (options.mode && options.mode !== this.options.mode && options.mode === 'burst') this.burstRadius = 10
    Object.assign(this.options, options)
  }

  public handleResize() {
    this.initCanvas(); this.initStars()
  }

  private startLoop() {
    const loop = (now: number) => {
      const delta = Math.min(now - this.lastTime, 40)
      this.lastTime = now; this.update(delta); this.render()
      this.animId = requestAnimationFrame(loop)
    }
    this.animId = requestAnimationFrame(loop)
  }

  private update(delta: number) {
    const targetP = Math.max(0, Math.min(100, this.options.progress))
    if (targetP === 0 && this.smoothProgress > 95) this.smoothProgress = 0
    else {
      const diff = targetP - this.smoothProgress
      this.smoothProgress += Math.abs(diff) > 0.05 ? diff * 0.08 : diff
    }

    const isFolding = this.options.mode === 'folding'
    if (isFolding) {
      const freq = this.lastTime * 0.05
      const pScale = Math.min(3.5, 1.2 + (this.smoothProgress / 100) * 2.8)
      this.shakeX = (Math.sin(freq) * 2.0 + (Math.random() - 0.5) * 1.6) * pScale
      this.shakeY = (Math.cos(freq * 1.4) * 2.0 + (Math.random() - 0.5) * 1.6) * pScale
    } else {
      this.shakeX = 0; this.shakeY = 0
    }
    this.options.onTick(this.smoothProgress, this.shakeX, this.shakeY)

    for (const s of this.stars) {
      s.alpha += Math.sin(this.lastTime * s.twinkleSpeed) * 0.015
      s.alpha = Math.max(0.1, Math.min(0.9, s.alpha))
    }

    const rect = this.canvas.getBoundingClientRect()
    const baseR = Math.min(rect.width, rect.height) * 0.38
    const currentR = baseR * Math.max(0, 1 - this.smoothProgress / 100)

    // 旋涡吸积粒子物理模拟 (更震撼的向心旋流)
    for (const v of this.vortices) {
      const speedMult = isFolding ? 2.5 : 1.0
      v.angle += v.speed * speedMult * (delta * 0.06)
      if (isFolding) {
        v.distance -= v.radialSpeed * 1.8 * (delta * 0.06)
        if (v.distance < currentR + 10) {
          v.distance = baseR * 1.35 + Math.random() * 40
          if (this.sparks.length < 40) {
            this.sparks.push({
              x: Math.cos(v.angle) * currentR, y: Math.sin(v.angle) * currentR,
              vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3,
              life: 0, maxLife: 20, color: v.color, size: 2.2,
            })
          }
        }
      } else {
        v.distance += Math.sin(v.phase + this.lastTime * 0.002) * 0.25
      }
    }

    // 向心高压粒子喷射与碰撞火花
    for (const j of this.jets) {
      const speedMult = isFolding ? 3.0 : 1.2
      j.progress += j.speed * speedMult * (delta * 0.06)
      if (j.progress >= 1.0) {
        j.progress = 0
        if (currentR > 8 && this.sparks.length < 40) {
          this.sparks.push({
            x: Math.cos(j.angle) * currentR, y: Math.sin(j.angle) * currentR,
            vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
            life: 0, maxLife: 22, color: j.color, size: 2.0,
          })
        }
      }
    }

    // 碰撞火花与点击涟漪衰减
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i]
      sp.x += sp.vx; sp.y += sp.vy; sp.life += delta * 0.06
      if (sp.life >= sp.maxLife) this.sparks.splice(i, 1)
    }
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i]
      r.radius += delta * 0.12; r.alpha = Math.max(0, 1 - r.radius / r.maxRadius)
      if (r.radius >= r.maxRadius) this.ripples.splice(i, 1)
    }

    if (this.options.mode === 'burst' || (this.smoothProgress >= 99.5 && this.burstRadius === 0)) {
      this.burstRadius += delta * 0.75
      if (this.burstRadius > 450) this.burstRadius = 0
    }
  }

  private render() {
    const rect = this.canvas.getBoundingClientRect()
    const w = rect.width || 800, h = rect.height || 500, cx = w / 2, cy = h / 2, ctx = this.ctx
    ctx.clearRect(0, 0, w, h)

    for (const s of this.stars) {
      ctx.fillStyle = `rgba(56, 189, 248, ${s.alpha * 0.35})`
      ctx.fillRect(s.x, s.y, s.size, s.size)
    }

    const baseR = Math.min(w, h) * 0.38
    const currentR = baseR * Math.max(0, 1 - this.smoothProgress / 100)
    const isProc = this.options.mode === 'folding'

    ctx.save()
    ctx.translate(cx + this.shakeX, cy + this.shakeY)

    // 1. 大气压强等压波环与向心粒子轰击
    drawAtmosphericField(ctx, currentR, baseR, this.jets, this.sparks, this.ripples, this.lastTime, isProc)

    // 2. 奇点边界环与电流进度圈
    drawSingularityBoundary(ctx, baseR, currentR, this.smoothProgress, this.burstRadius, this.lastTime)

    // 3. 旋涡吸积粒子群 (200+ 3D 深度粒子流)
    for (const v of this.vortices) {
      const vx = Math.cos(v.angle) * v.distance, vy = Math.sin(v.angle) * (v.distance * 0.82)
      ctx.beginPath()
      ctx.arc(vx, vy, v.size * v.z, 0, Math.PI * 2)
      ctx.fillStyle = v.color
      ctx.globalAlpha = v.alpha * v.z
      ctx.fill()
    }
    ctx.globalAlpha = 1.0

    // 4. 原生 Canvas 渲染星轨天体能量核心 (彻底告别死板矩形卡片)
    const nodes = this.computeNodes(baseR)
    for (const node of nodes) {
      drawCelestialNode(ctx, node, this.hoveredNodeId === node.id, isProc, this.lastTime)
    }

    ctx.restore()
  }

  public destroy() {
    cancelAnimationFrame(this.animId)
  }
}
