export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  alpha: number
  life: number
  maxLife: number
  size: number
}

export interface ParticleContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  color: string
  frameCount: number
  particles: Particle[]
  active?: boolean
  justActivated?: boolean
}

export function handleParticleSystem(type: string, c: ParticleContext) {
  const { ctx, width, height, color, frameCount, particles, active = false, justActivated = false } = c
  const cx = width / 2
  const cy = height / 2
  const speedMul = active ? 1.4 : 1.0
  const maxMul = active ? 1.6 : 1.15
  const isInit = particles.length === 0 && width > 0 && height > 0
  const steadyBatch = active ? 3 : 2

  // 1. 生成粒子（首帧预热 + 稳态多颗补给 + 优雅飘浮驻留速度，确保永久饱满不稀疏）
  if (type === 'charging' && particles.length < 28 * maxMul) {
    const batch = isInit ? 24 : steadyBatch
    for (let i = 0; i < batch && particles.length < 28 * maxMul; i++) {
      const angle = Math.random() * Math.PI * 2
      const ratio = isInit ? (0.3 + Math.random() * 0.65) : (0.85 + Math.random() * 0.2)
      const rx = Math.max(12, width * 0.48) * ratio
      const ry = Math.max(10, height * 0.48) * ratio
      particles.push({
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
        vx: 0, vy: 0,
        alpha: (active ? 0.9 : 0.78) + Math.random() * 0.2,
        life: isInit ? Math.floor(Math.random() * 24) : 0,
        maxLife: active ? 52 : 64,
        size: (active ? 2.6 : 2.2) + Math.random() * 1.4
      })
    }
  } else if (type === 'explosion' && (justActivated || particles.length < 10 || (frameCount % (active ? 12 : 18) === 0 && particles.length < 30 * maxMul))) {
    const count = active ? 26 : 20
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = (0.4 + Math.random() * 1.05) * speedMul
      particles.push({
        x: cx + (Math.random() - 0.5) * (width * 0.35),
        y: cy + (Math.random() - 0.5) * (height * 0.35),
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        alpha: 0.95, life: 0,
        maxLife: 42 + Math.random() * 24,
        size: (active ? 2.5 : 2.1) + Math.random() * 1.5
      })
    }
  } else if (type === 'snow' && particles.length < 30 * maxMul) {
    const batch = isInit ? 26 : steadyBatch
    for (let i = 0; i < batch && particles.length < 30 * maxMul; i++) {
      particles.push({
        x: Math.random() * width,
        y: isInit ? Math.random() * height : -2,
        vx: (Math.random() - 0.5) * 0.35 * speedMul,
        vy: (0.28 + Math.random() * 0.38) * speedMul,
        alpha: (active ? 0.9 : 0.78) + Math.random() * 0.2,
        life: isInit ? Math.floor(Math.random() * 50) : 0,
        maxLife: 110, size: (active ? 2.4 : 2.0) + Math.random() * 1.5
      })
    }
  } else if (type === 'sand' && particles.length < 36 * maxMul) {
    const batch = isInit ? 28 : steadyBatch
    for (let i = 0; i < batch && particles.length < 36 * maxMul; i++) {
      particles.push({
        x: isInit ? Math.random() * width : -4,
        y: Math.random() * height,
        vx: (1.1 + Math.random() * 1.4) * speedMul,
        vy: (-0.25 + Math.random() * 0.5) * speedMul,
        alpha: (active ? 0.88 : 0.74) + Math.random() * 0.22,
        life: isInit ? Math.floor(Math.random() * 30) : 0,
        maxLife: 75, size: (active ? 2.1 : 1.8) + Math.random() * 1.2
      })
    }
  } else if (type === 'spark' && particles.length < 30 * maxMul) {
    const batch = isInit ? 26 : steadyBatch
    for (let i = 0; i < batch && particles.length < 30 * maxMul; i++) {
      particles.push({
        x: Math.random() * width,
        y: isInit ? Math.random() * height : height + 2,
        vx: (Math.random() - 0.5) * 0.55 * speedMul,
        vy: (-0.35 - Math.random() * 0.48) * speedMul,
        alpha: 0.92 + Math.random() * 0.08,
        life: isInit ? Math.floor(Math.random() * 30) : 0,
        maxLife: 68 + Math.random() * 24,
        size: (active ? 3.2 : 2.6) + Math.random() * 2.0
      })
    }
  } else if (type === 'torrent' && particles.length < 18 * maxMul) {
    const batch = isInit ? 14 : steadyBatch
    for (let i = 0; i < batch && particles.length < 18 * maxMul; i++) {
      particles.push({
        x: isInit ? Math.random() * width : -14,
        y: Math.random() * height,
        vx: (1.5 + Math.random() * 2.2) * speedMul,
        vy: (Math.random() - 0.5) * 0.15,
        alpha: (active ? 0.88 : 0.76) + Math.random() * 0.2,
        life: isInit ? Math.floor(Math.random() * 25) : 1,
        maxLife: 72, size: (active ? 20 : 16) + Math.random() * 22
      })
    }
  }

  // 2. 绘制与更新粒子
  ctx.shadowBlur = type === 'snow' ? (active ? 8 : 5) : (active ? 14 : 10)
  ctx.shadowColor = type === 'snow' ? '#ffffff' : (type === 'spark' ? '#fb923c' : (type === 'torrent' ? '#facc15' : color))
  ctx.fillStyle = type === 'snow' ? '#ffffff' : (type === 'sand' ? '#facc15' : (type === 'spark' ? '#fb923c' : (type === 'torrent' ? '#facc15' : color)))

  for (let idx = particles.length - 1; idx >= 0; idx--) {
    const p = particles[idx]
    if (type === 'charging') {
      const dx = cx - p.x
      const dy = cy - p.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 4) { particles.splice(idx, 1); continue }
      const f = (active ? 0.14 : 0.08) + (p.life / p.maxLife) * 0.12
      p.vx += (dx / dist) * f
      p.vy += (dy / dist) * f
      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.94
      p.vy *= 0.94
    } else {
      p.x += p.vx
      p.y += p.vy
      if (type === 'explosion') p.vy += 0.02
      if (type === 'snow') p.vx += Math.sin(p.life * 0.04) * 0.03
    }
    p.life++

    ctx.globalAlpha = Math.max(0, p.alpha * (1 - p.life / p.maxLife))
    if (type === 'torrent') {
      ctx.fillRect(p.x, p.y, p.size, active ? 2.2 : 1.5)
    } else {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    }

    if (p.life >= p.maxLife || p.x > width + 25 || p.y < -15 || p.y > height + 15) {
      particles.splice(idx, 1)
    }
  }
  ctx.globalAlpha = 1.0
}
