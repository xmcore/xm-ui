/**
 * 参数圈圆线：压在画面上的段落按该点亮暗换墨，
 * 透明处（桌面壁纸）用白边加深芯，深浅背景都看得见。
 */
import { onSettled } from 'solid-js'
import { DESKTOP_INK_CORE, DESKTOP_INK_HALO, inkForOpaquePixel } from './desktopSurfaceInk'

const SAMPLE = 80

let ringProbe: HTMLCanvasElement | undefined
let ringProbeCtx: CanvasRenderingContext2D | null = null

function stagePixels(stage: HTMLCanvasElement | null): ImageData | null {
  if (!stage || stage.width < 2 || stage.height < 2) return null
  if (!ringProbe) ringProbe = document.createElement('canvas')
  if (ringProbe.width !== SAMPLE || ringProbe.height !== SAMPLE) {
    ringProbe.width = SAMPLE
    ringProbe.height = SAMPLE
    ringProbeCtx = ringProbe.getContext('2d', { willReadFrequently: true })
  }
  if (!ringProbeCtx) return null
  try {
    ringProbeCtx.clearRect(0, 0, SAMPLE, SAMPLE)
    ringProbeCtx.drawImage(stage, 0, 0, SAMPLE, SAMPLE)
    return ringProbeCtx.getImageData(0, 0, SAMPLE, SAMPLE)
  } catch {
    return null
  }
}

function inkAt(data: ImageData | null, nx: number, ny: number): string | null {
  if (!data) return null
  const x = Math.max(0, Math.min(SAMPLE - 1, Math.floor(nx * SAMPLE)))
  const y = Math.max(0, Math.min(SAMPLE - 1, Math.floor(ny * SAMPLE)))
  const i = (y * SAMPLE + x) * 4
  return inkForOpaquePixel(data.data[i], data.data[i + 1], data.data[i + 2], data.data[i + 3])
}

function strokeArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  a0: number,
  a1: number,
  color: string,
  width: number,
) {
  ctx.beginPath()
  ctx.arc(cx, cy, radius, a0, a1)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function paintOrbitRings(canvas: HTMLCanvasElement, rings: readonly number[]) {
  const rect = canvas.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.round(rect.width * dpr))
  const h = Math.max(1, Math.round(rect.height * dpr))
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, w, h)
  ctx.lineCap = 'butt'
  const host = canvas.parentElement?.parentElement
  const stage = host?.querySelector('canvas')
  const pixels = stagePixels(stage && stage !== canvas ? stage : null)
  const cx = w / 2
  const cy = h / 2
  const span = Math.min(w, h)
  for (const size of rings) {
    const radius = (size / 100) * span / 2
    for (let deg = 0; deg < 360; deg += 10) {
      const a0 = (deg * Math.PI) / 180
      const a1 = ((deg + 10) * Math.PI) / 180
      const mid = ((deg + 5) * Math.PI) / 180
      const nx = 0.5 + Math.cos(mid) * (size / 200)
      const ny = 0.5 + Math.sin(mid) * (size / 200)
      const ink = inkAt(pixels, nx, ny)
      if (!ink) {
        strokeArc(ctx, cx, cy, radius, a0, a1, DESKTOP_INK_HALO, dpr * 2.4)
        strokeArc(ctx, cx, cy, radius, a0, a1, DESKTOP_INK_CORE, dpr * 1.15)
      } else {
        strokeArc(ctx, cx, cy, radius, a0, a1, ink, dpr * 1.7)
      }
    }
  }
}

export function OrbitRingInk(props: { rings: readonly number[] }) {
  let canvas: HTMLCanvasElement | undefined
  onSettled(() => {
    const rings = props.rings
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (!canvas || now - last < 140) return
      last = now
      paintOrbitRings(canvas, rings)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  })
  return <canvas ref={canvas} class="pointer-events-none absolute inset-0 z-[1] h-full w-full" />
}
