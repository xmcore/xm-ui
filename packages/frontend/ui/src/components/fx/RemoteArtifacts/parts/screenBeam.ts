/**
 * 整屏光束：画在 document 上，不受法宝矩形裁切。音效走系统播放，穿透点击也能出声。
 */
import { invoke } from '@tauri-apps/api/core'

type Spark = { a: number; sp: number; lift: number }
type Shot = { x0: number; y0: number; x1: number; y1: number; born: number; sparks: Spark[]; smoke: Spark[] }

const LIFE = 860
const shots: Shot[] = []
let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let raf = 0
let lastZap = 0

export function playDesktopZap(): void {
  const now = performance.now()
  if (now - lastZap < 60) return
  lastZap = now
  if (typeof window === 'undefined' || !(window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__) return
  void invoke('play_desktop_zap').catch(() => {})
}

function spray(n: number, lift: boolean): Spark[] {
  const out: Spark[] = []
  for (let i = 0; i < n; i++) out.push({ a: (i / n) * Math.PI * 2 + Math.random() * 0.4, sp: 0.45 + Math.random() * 0.9, lift: lift ? Math.random() : 0 })
  return out
}

export function fireScreenBeam(x0: number, y0: number, x1: number, y1: number): void {
  ensureCanvas()
  shots.push({ x0, y0, x1, y1, born: performance.now(), sparks: spray(56, false), smoke: spray(28, true) })
  if (shots.length > 6) shots.shift()
  playDesktopZap()
  kick()
}

function ensureCanvas(): void {
  if (canvas || typeof document === 'undefined') return
  const el = document.createElement('canvas')
  el.setAttribute('data-screen-beam', '')
  el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60;background:transparent'
  document.body.appendChild(el)
  canvas = el
  ctx = el.getContext('2d')
}

function resize(): void {
  if (!canvas) return
  const dpr = window.devicePixelRatio || 1
  const w = window.innerWidth
  const h = window.innerHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
}

function kick(): void {
  if (raf) return
  const frame = (now: number) => {
    raf = 0
    if (!ctx || !canvas) return
    resize()
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    for (let i = shots.length - 1; i >= 0; i--) {
      const age = now - shots[i].born
      if (age >= LIFE) {
        shots.splice(i, 1)
        continue
      }
      drawShot(ctx, shots[i], age / LIFE)
    }
    if (shots.length) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
}

function strokeBeam(g: CanvasRenderingContext2D, s: Shot, x: number, y: number, width: number, color: string): void {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  g.moveTo(s.x0, s.y0)
  const steps = 14
  for (let i = 1; i <= steps; i++) {
    const u = i / steps
    const px = s.x0 + (x - s.x0) * u
    const py = s.y0 + (y - s.y0) * u
    const wobble = (1 - u) * 7 * Math.sin(i * 2.4 + s.born * 0.02)
    g.lineTo(px + wobble, py + wobble * 0.65)
  }
  g.stroke()
}

function drawShot(g: CanvasRenderingContext2D, s: Shot, t: number): void {
  const head = Math.min(1, t / 0.34)
  const tail = Math.max(0, head - 0.38)
  const fade = 1 - t
  const x = s.x0 + (s.x1 - s.x0) * head
  const y = s.y0 + (s.y1 - s.y0) * head
  const tx = s.x0 + (s.x1 - s.x0) * tail
  const ty = s.y0 + (s.y1 - s.y0) * tail
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const beam = { ...s, x0: tx, y0: ty }
  strokeBeam(g, beam, x, y, 26, `rgba(168,85,247,${0.35 * fade})`)
  strokeBeam(g, beam, x, y, 12, `rgba(216,180,254,${0.8 * fade})`)
  strokeBeam(g, beam, x, y, 4, `rgba(255,255,255,${fade})`)
  g.fillStyle = `rgba(255,255,255,${0.85 * (1 - head)})`
  g.beginPath()
  g.arc(s.x0, s.y0, 10 + head * 16, 0, Math.PI * 2)
  g.fill()
  const spread = t * 92
  for (const p of s.sparks) {
    const r = spread * p.sp
    g.fillStyle = `rgba(233,213,255,${0.9 * fade})`
    g.beginPath()
    g.arc(s.x1 + Math.cos(p.a) * r, s.y1 + Math.sin(p.a) * r * 0.82, 2.4, 0, Math.PI * 2)
    g.fill()
  }
  for (const p of s.smoke) {
    const r = spread * 0.35 * p.sp
    const rise = t * 70 * (0.4 + p.lift)
    g.fillStyle = `rgba(180,170,200,${0.35 * fade})`
    g.beginPath()
    g.arc(s.x1 + Math.cos(p.a) * r, s.y1 - rise + Math.sin(p.a) * r * 0.4, 5 + t * 8, 0, Math.PI * 2)
    g.fill()
  }
  g.strokeStyle = `rgba(255,255,255,${0.7 * fade})`
  g.lineWidth = 2
  g.beginPath()
  g.arc(s.x1, s.y1, 12 + t * 64, 0, Math.PI * 2)
  g.stroke()
  g.restore()
}
