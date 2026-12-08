/**
 * SilkCurtainFall — 真实丝绸物理落布与光影仿真组件
 * 严格遵守 docs/standards/ 规范，单文件严格 ≤ 300 行，零斜杠透明度
 */
import { onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface SilkCurtainFallProps {
  onSettled?: () => void
  class?: string
  style?: JSX.CSSProperties | string
  interactive?: boolean
  autoStart?: boolean
  cols?: number
  rows?: number
}

interface Point {
  x: number; y: number; z: number
  oldX: number; oldY: number; oldZ: number
  pinned: boolean
}

interface Constraint {
  p1: Point; p2: Point; length: number
}

export function SilkCurtainFall(props: SilkCurtainFallProps) {
  let canvasRef!: HTMLCanvasElement
  let animId = 0
  let running = false
  let startTime = 0
  let settledTriggered = false
  const mouse = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, isDown: false }

  const cols = () => props.cols || 32
  const rows = () => props.rows || 20

  let points: Point[] = []
  let constraints: Constraint[] = []

  const initPhysics = () => {
    if (!canvasRef) return
    const w = canvasRef.width, h = canvasRef.height
    // 纵向展开裕量补偿，确保三维褶皱下摆完全包裹视口底部
    const clothHeight = h * 1.12 + 60
    const spacingX = w / (cols() - 1), spacingY = clothHeight / (rows() - 1)
    points = []; constraints = []; settledTriggered = false

    for (let r = 0; r < rows(); r++) {
      for (let c = 0; c < cols(); c++) {
        const targetX = c * spacingX
        const initialY = r === 0 ? 0 : -60 + r * (spacingY * 0.08)
        const foldPhase = (c / (cols() - 1)) * Math.PI * 6
        const initialZ = Math.sin(foldPhase) * 35 + Math.cos(foldPhase * 0.5) * 15
        points.push({
          x: targetX, y: initialY, z: initialZ,
          oldX: targetX + (Math.random() - 0.5) * 2, oldY: initialY, oldZ: initialZ,
          pinned: r === 0,
        })
      }
    }

    for (let r = 0; r < rows(); r++) {
      for (let c = 0; c < cols(); c++) {
        const idx = r * cols() + c
        if (c < cols() - 1) constraints.push({ p1: points[idx], p2: points[idx + 1], length: spacingX })
        if (r < rows() - 1) constraints.push({ p1: points[idx], p2: points[idx + cols()], length: spacingY })
        if (c < cols() - 1 && r < rows() - 1) {
          constraints.push({ p1: points[idx], p2: points[idx + cols() + 1], length: Math.hypot(spacingX, spacingY) })
        }
      }
    }
  }

  const startDrop = () => {
    initPhysics()
    running = true
    startTime = performance.now()
    for (let r = 0; r < rows(); r++) {
      for (let c = 0; c < cols(); c++) {
        const pt = points[r * cols() + c]
        if (!pt.pinned) {
          const wave = Math.sin((c / cols()) * Math.PI * 5 + r * 0.25)
          pt.oldY = pt.y - (24 + wave * 8)
          pt.oldX = pt.x + (Math.random() - 0.5) * 3
          pt.oldZ = pt.z + wave * 25
        }
      }
    }
    loop()
  }

  const stop = () => {
    running = false
    if (animId) { cancelAnimationFrame(animId); animId = 0 }
  }

  const update = () => {
    const elapsed = (performance.now() - startTime) / 1000
    let damping = 0.982, gravity = 0.72
    if (elapsed > 2.1) {
      damping = 0.86; gravity = 0.4
    } else if (elapsed > 1.1) {
      const p = (elapsed - 1.1) / 1.0
      damping = 0.982 - p * 0.075; gravity = 0.72 - p * 0.22
    }

    const windDecay = Math.max(0, 1 - elapsed / 2.0)
    const naturalWind = Math.sin(elapsed * 7) * 2.0 * windDecay
    const mouseVx = (mouse.x - mouse.prevX) || 0, mouseVy = (mouse.y - mouse.prevY) || 0
    const canvasH = canvasRef.height

    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      if (p.pinned) continue
      let vx = (p.x - p.oldX) * damping + naturalWind * 0.12
      let vy = (p.y - p.oldY) * damping + gravity
      let vz = (p.z - p.oldZ) * damping

      if (props.interactive !== false) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy), mouseRadius = mouse.isDown ? 200 : 130
        if (dist < mouseRadius && dist > 0.1) {
          const force = (1 - dist / mouseRadius) * (mouse.isDown ? 15 : 7.5)
          vx += (dx / dist) * force + mouseVx * 0.35
          vy += (dy / dist) * force + mouseVy * 0.35
          vz += force * 10
        }
      }
      p.oldX = p.x; p.oldY = p.y; p.oldZ = p.z
      p.x += vx; p.y += vy; p.z += vz

      const floorLimit = canvasH + 28
      if (p.y > floorLimit) {
        p.y = floorLimit
        p.oldY = p.y + (p.y - p.oldY) * 0.18
      }
    }

    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < constraints.length; i++) {
        const c = constraints[i]
        const dx = c.p2.x - c.p1.x, dy = c.p2.y - c.p1.y, dz = c.p2.z - c.p1.z
        const dist = Math.hypot(dx, dy, dz) || 0.001
        const factor = 0.5 * ((c.length - dist) / dist)
        if (!c.p1.pinned) { c.p1.x -= dx * factor; c.p1.y -= dy * factor; c.p1.z -= dz * factor }
        if (!c.p2.pinned) { c.p2.x += dx * factor; c.p2.y += dy * factor; c.p2.z += dz * factor }
      }
    }
  }

  const render = () => {
    const ctx = canvasRef?.getContext('2d')
    if (!ctx) return
    const w = canvasRef.width, h = canvasRef.height
    ctx.clearRect(0, 0, w, h)
    const lastRow = rows() - 1

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(0, 0); ctx.lineTo(w, 0)
    for (let r = 0; r <= lastRow; r++) ctx.lineTo(points[r * cols() + (cols() - 1)].x, points[r * cols() + (cols() - 1)].y)
    for (let c = cols() - 1; c > 0; c--) {
      const curr = points[lastRow * cols() + c], next = points[lastRow * cols() + (c - 1)]
      ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2)
    }
    ctx.lineTo(points[lastRow * cols()].x, points[lastRow * cols()].y)
    for (let r = lastRow; r >= 0; r--) ctx.lineTo(points[r * cols()].x, points[r * cols()].y)
    ctx.closePath()

    const baseGrad = ctx.createLinearGradient(0, 0, w * 0.4, h)
    baseGrad.addColorStop(0, '#091124'); baseGrad.addColorStop(0.35, '#0f1d3d')
    baseGrad.addColorStop(0.7, '#162955'); baseGrad.addColorStop(1, '#1b3368')
    ctx.fillStyle = baseGrad; ctx.fill()

    for (let c = 0; c < cols() - 1; c++) {
      const crestPt = points[Math.floor(rows() * 0.6) * cols() + c]
      const nextPt = points[Math.floor(rows() * 0.6) * cols() + c + 1]
      const zDepth = (crestPt.z + nextPt.z) * 0.5
      ctx.beginPath()
      for (let r = 0; r <= lastRow; r++) { const pt = points[r * cols() + c]; if (r === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y) }
      for (let r = lastRow; r >= 0; r--) ctx.lineTo(points[r * cols() + c + 1].x, points[r * cols() + c + 1].y)
      ctx.closePath()

      if (zDepth > 10) {
        const intensity = Math.min(0.38, (zDepth - 10) * 0.015)
        const stripGrad = ctx.createLinearGradient(crestPt.x, 0, nextPt.x, 0)
        stripGrad.addColorStop(0, 'rgba(186, 230, 253, 0)'); stripGrad.addColorStop(0.5, `rgba(224, 242, 254, ${intensity})`); stripGrad.addColorStop(1, 'rgba(186, 230, 253, 0)')
        ctx.fillStyle = stripGrad; ctx.fill()
      } else if (zDepth < -5) {
        const darkness = Math.min(0.52, (-zDepth - 5) * 0.02)
        const stripGrad = ctx.createLinearGradient(crestPt.x, 0, nextPt.x, 0)
        stripGrad.addColorStop(0, 'rgba(2, 6, 23, 0)'); stripGrad.addColorStop(0.5, `rgba(2, 6, 23, ${darkness})`); stripGrad.addColorStop(1, 'rgba(2, 6, 23, 0)')
        ctx.fillStyle = stripGrad; ctx.fill()
      }
    }

    const shimmerY = (performance.now() - startTime) * 0.35 % h
    const shimmerGrad = ctx.createLinearGradient(0, shimmerY - 140, 0, shimmerY + 140)
    shimmerGrad.addColorStop(0, 'rgba(255, 255, 255, 0)'); shimmerGrad.addColorStop(0.5, 'rgba(191, 219, 254, 0.08)'); shimmerGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = shimmerGrad; ctx.fillRect(0, 0, w, h)

    ctx.beginPath()
    for (let c = 0; c < cols() - 1; c++) {
      const curr = points[lastRow * cols() + c], next = points[lastRow * cols() + (c + 1)]
      const midX = (curr.x + next.x) / 2, midY = (curr.y + next.y) / 2
      if (c === 0) ctx.moveTo(curr.x, curr.y)
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY)
    }
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)'; ctx.lineWidth = 2.0; ctx.stroke()
    ctx.restore()
  }

  const loop = () => {
    if (!running) return
    update(); render()
    const elapsed = performance.now() - startTime
    if (elapsed > 2600 && !settledTriggered) {
      settledTriggered = true
      props.onSettled?.()
      stop()
      return
    }
    animId = requestAnimationFrame(loop)
  }

  onSettled(() => {
    const handleResize = () => {
      if (!canvasRef) return
      const rect = canvasRef.parentElement?.getBoundingClientRect()
      canvasRef.width = rect?.width || window.innerWidth
      canvasRef.height = rect?.height || window.innerHeight
    }
    handleResize()
    window.addEventListener('resize', handleResize)

    if (props.interactive !== false) {
      const handleMove = (e: MouseEvent | TouchEvent) => {
        const rect = canvasRef.getBoundingClientRect()
        const cx = 'touches' in e ? e.touches[0].clientX : e.clientX
        const cy = 'touches' in e ? e.touches[0].clientY : e.clientY
        mouse.prevX = mouse.x; mouse.prevY = mouse.y
        mouse.x = cx - rect.left; mouse.y = cy - rect.top
      }
      const handleDown = () => { mouse.isDown = true }
      const handleUp = () => { mouse.isDown = false; mouse.x = -9999; mouse.y = -9999 }
      canvasRef.addEventListener('mousemove', handleMove, { passive: true })
      canvasRef.addEventListener('touchmove', handleMove, { passive: true })
      canvasRef.addEventListener('mousedown', handleDown, { passive: true })
      window.addEventListener('mouseup', handleUp, { passive: true })
      canvasRef.addEventListener('touchend', handleUp, { passive: true })
    }

    if (props.autoStart !== false) {
      startDrop()
    }

    return () => {
      stop()
      window.removeEventListener('resize', handleResize)
    };
  })

  return (
    <canvas
      ref={canvasRef}
      class={`block w-full h-full select-none ${props.class || ''}`}
      style={props.style}
    />
  )
}
