/**
 * 2D 星图降级层 — WebGL 不可用或强制扁平时使用
 */
import { Show, createMemo, onSettled } from 'solid-js'
import { NERVE_QUALITY_COLOR, type NerveLinkSpec, type StarMapPresenceNode } from './types'

export interface StarMapFlatFallbackProps {
  nodes: StarMapPresenceNode[]
  nerve?: NerveLinkSpec | null
  brandColor?: string
  /** muted=独立区块底色；transparent=叠在其它 Canvas 背景上 */
  backdrop?: 'muted' | 'transparent'
  class?: string
  onNodeClick?: (id: string) => void
}

function project(lat: number, lng: number, w: number, h: number) {
  const x = ((lng + 180) / 360) * w
  const y = ((90 - lat) / 180) * h
  return { x, y }
}

function brandStroke(hex: string | undefined, alpha: number) {
  const raw = (hex || '#7c3aed').replace('#', '')
  const n = parseInt(raw, 16)
  if (!Number.isFinite(n)) return `rgba(124,58,237,${alpha})`
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`
}

export function StarMapFlatFallback(props: StarMapFlatFallbackProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let wrapRef: HTMLDivElement | undefined
  let animId: number | null = null

  const nerveEnds = createMemo(() => {
    const n = props.nerve
    if (!n) return null
    const from = props.nodes.find((x) => x.id === n.fromId)
    const to = props.nodes.find((x) => x.id === n.toId)
    if (!from || !to) return null
    return { from, to, nerve: n }
  })

  onSettled(() => {
    if (!canvasRef || !wrapRef) return
    const canvas = canvasRef
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const draw = (t: number) => {
      animId = requestAnimationFrame(draw)
      const rect = wrapRef!.getBoundingClientRect()
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)

      const transparent = (props.backdrop || 'muted') === 'transparent'
      if (!transparent) {
        ctx.fillStyle = '#f1f5f9'
        ctx.fillRect(0, 0, w, h)
      }
      ctx.strokeStyle = transparent ? brandStroke(props.brandColor, 0.14) : 'rgba(148,163,184,0.35)'
      ctx.lineWidth = 1
      for (let i = 1; i < 6; i++) {
        const x = (w / 6) * i
        const y = (h / 4) * i
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
        if (i < 4) {
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(w, y)
          ctx.stroke()
        }
      }

      const ends = nerveEnds()
      if (ends) {
        const a = project(ends.from.lat, ends.from.lng, w, h)
        const b = project(ends.to.lat, ends.to.lng, w, h)
        const q = ends.nerve.quality || 'fair'
        const color = NERVE_QUALITY_COLOR[q]
        const prog = ends.nerve.progress ?? 1
        const drawProg =
          ends.nerve.phase === 'shooting'
            ? prog
            : ends.nerve.phase === 'retracting'
              ? 1 - prog
              : 1
        const mx = (a.x + b.x) / 2
        const my = Math.min(a.y, b.y) - h * 0.12
        ctx.beginPath()
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.moveTo(a.x, a.y)
        const cx = a.x + (mx - a.x) * drawProg
        const cy = a.y + (my - a.y) * drawProg
        const dx = a.x + (b.x - a.x) * drawProg
        const dy = a.y + (b.y - a.y) * drawProg
        if (drawProg < 1) {
          ctx.quadraticCurveTo(cx, cy, dx, dy)
        } else {
          ctx.quadraticCurveTo(mx, my, b.x, b.y)
        }
        ctx.stroke()

        if (ends.nerve.phase === 'flowing' || ends.nerve.phase === 'locked') {
          const pulse = (Math.sin(t * 0.006) + 1) / 2
          const px = a.x + (b.x - a.x) * ((t * 0.0004) % 1)
          const py = a.y + (b.y - a.y) * ((t * 0.0004) % 1) - Math.sin(((t * 0.0004) % 1) * Math.PI) * h * 0.12
          ctx.beginPath()
          ctx.fillStyle = color
          ctx.globalAlpha = 0.55 + pulse * 0.4
          ctx.arc(px, py, 3.5, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
        }
      }

      for (const node of props.nodes) {
        const p = project(node.lat, node.lng, w, h)
        ctx.beginPath()
        ctx.fillStyle = node.isCurrent
          ? props.brandColor || '#0ea5e9'
          : node.isOnline === false
            ? '#94a3b8'
            : '#38bdf8'
        ctx.arc(p.x, p.y, node.isCurrent ? 6 : 4.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#475569'
        ctx.font = '10px sans-serif'
        ctx.fillText(node.label.slice(0, 8), p.x + 8, p.y + 3)
      }
    }
    animId = requestAnimationFrame(draw)

    const onClick = (e: MouseEvent) => {
      if (!props.onNodeClick || !wrapRef) return
      const rect = wrapRef.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      let best: StarMapPresenceNode | null = null
      let bestD = 16
      for (const node of props.nodes) {
        const p = project(node.lat, node.lng, rect.width, rect.height)
        const d = Math.hypot(p.x - x, p.y - y)
        if (d < bestD) {
          bestD = d
          best = node
        }
      }
      if (best) props.onNodeClick(best.id)
    }
    wrapRef.addEventListener('click', onClick)

    return () => {
      if (animId != null) cancelAnimationFrame(animId)
      wrapRef?.removeEventListener('click', onClick)
    }
  })

  return (
    <div
      ref={wrapRef}
      class={[
        'relative w-full h-full',
        (props.backdrop || 'muted') === 'transparent' ? 'bg-transparent' : 'bg-[#f1f5f9]',
        props.class,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <canvas ref={canvasRef} class="block w-full h-full" />
      <Show when={props.nodes.length === 0}>
        <div class="absolute inset-0 flex items-center justify-center text-xs text-slate-400 pointer-events-none">
          2D 星图待命
        </div>
      </Show>
    </div>
  )
}
