import { onSettled, createSignal, Show } from 'solid-js'

export interface WarpSpacefieldProps {
  /** 屏幕中央悬浮展示的自定义标语 */
  text?: string
  /** 粒子总数，默认 700 */
  starCount?: number
  /** 曲率驱动巡航速度，默认 18 */
  speed?: number
  class?: string
}

interface Star {
  x: number
  y: number
  z: number
}

function readBrandRgb(el: HTMLElement): string {
  if (typeof window === 'undefined') return '47, 126, 246'
  const raw = getComputedStyle(el).getPropertyValue('--brand-rgb').trim()
  if (/^\d+\s*,\s*\d+\s*,\s*\d+$/.test(raw)) return raw
  return '47, 126, 246'
}

export function WarpSpacefield(props: WarpSpacefieldProps) {
  let rootRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  const [timeStr, setTimeStr] = createSignal('')
  const [dateStr, setDateStr] = createSignal('')

  onSettled(() => {
    if (!canvasRef || !rootRef || typeof window === 'undefined') return
    const canvas = canvasRef
    const host = rootRef
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let width = Math.max(1, host.clientWidth || 320)
    let height = Math.max(1, host.clientHeight || 180)
    let cx = width / 2
    let cy = height / 2
    let depthMax = Math.max(width, height, 320)
    let brandRgb = readBrandRgb(host)

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, host.clientWidth || 320)
      height = Math.max(1, host.clientHeight || 180)
      cx = width / 2
      cy = height / 2
      depthMax = Math.max(width, height, 320)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      brandRgb = readBrandRgb(host)
    }
    syncCanvasSize()

    const spawnStar = (randomDepth: boolean): Star => ({
      x: (Math.random() - 0.5) * width * 2.2,
      y: (Math.random() - 0.5) * height * 2.2,
      z: randomDepth ? Math.max(8, Math.random() * depthMax) : depthMax,
    })

    const stars: Star[] = Array.from({ length: Math.max(60, props.starCount || 700) }, () => spawnStar(true))

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncCanvasSize) : null
    ro?.observe(host)

    const updateTime = () => {
      const now = new Date()
      setTimeStr(now.toTimeString().substring(0, 8))
      setDateStr(now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }))
    }
    updateTime()
    const clockTimer = setInterval(updateTime, 1000)

    const draw = () => {
      animId = requestAnimationFrame(draw)

      const targetCount = Math.max(60, props.starCount || 700)
      if (stars.length < targetCount) {
        while (stars.length < targetCount) stars.push(spawnStar(true))
      } else if (stars.length > targetCount) {
        stars.length = targetCount
      }

      const warpSpeed = Math.max(2, props.speed || 18)

      ctx.fillStyle = 'rgba(248, 250, 252, 0.34)'
      ctx.fillRect(0, 0, width, height)

      const focal = Math.min(width, height) * 0.72

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]!
        const prevZ = Math.min(depthMax, s.z + warpSpeed * 2.6)
        s.z -= warpSpeed

        if (s.z <= 4) {
          const next = spawnStar(false)
          s.x = next.x
          s.y = next.y
          s.z = next.z
          continue
        }

        const k = focal / s.z
        const px = s.x * k + cx
        const py = s.y * k + cy

        const pk = focal / prevZ
        const prevX = s.x * pk + cx
        const prevY = s.y * pk + cy

        if ((px >= -20 && px <= width + 20 && py >= -20 && py <= height + 20) || (prevX >= 0 && prevX <= width && prevY >= 0 && prevY <= height)) {
          const progress = 1 - s.z / depthMax
          const lineW = Math.max(0.75, progress * 2.6)
          const alpha = Math.min(0.88, Math.max(0.18, progress * 0.95))

          ctx.beginPath()
          ctx.strokeStyle = `rgba(${brandRgb}, ${alpha.toFixed(3)})`
          ctx.lineWidth = lineW
          ctx.lineCap = 'round'
          ctx.moveTo(prevX, prevY)
          ctx.lineTo(px, py)
          ctx.stroke()
        }
      }
    }

    animId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animId)
      clearInterval(clockTimer)
      ro?.disconnect()
    }
  })

  return (
    <div ref={rootRef} class={`relative w-full h-full bg-[#f8fafc] overflow-hidden select-none ${props.class || ''}`}>
      {/* 3D 原生 Canvas 主题色星轨跃迁层 */}
      <canvas ref={canvasRef} class="absolute inset-0 w-full h-full block" />

      {/* 柔和中心径向微光 */}
      <div
        class="absolute inset-0 pointer-events-none"
        style={{
          'background-image':
            'radial-gradient(circle at 50% 50%, rgba(var(--brand-rgb, 47, 126, 246), 0.1) 0%, transparent 72%)',
        }}
      />

      {/* 中央紧凑纯净白底时钟铭牌（去除顶部冗余遥测胶囊与大面积空白内边距） */}
      <div class="absolute inset-0 flex items-center justify-center p-3 pointer-events-none">
        <div class="w-fit max-w-full bg-[rgba(255,255,255,0.9)] border border-[var(--border,#e2e8f0)] rounded-xl px-4 py-2.5 shadow-xs text-center">
          <div class="text-2xl sm:text-3xl font-mono font-semibold text-[var(--text-primary,#0f172a)] tabular-nums tracking-wider leading-tight">
            {timeStr()}
          </div>
          <div class="text-[11px] font-sans text-[var(--text-secondary,#64748b)] mt-1 whitespace-nowrap">
            {dateStr()}
          </div>
          <Show when={props.text?.trim()}>
            <div class="mt-2 pt-1.5 border-t border-[var(--border,#f1f5f9)]">
              <p class="text-[11px] font-medium text-[var(--brand)] truncate max-w-[220px]">
                {props.text}
              </p>
            </div>
          </Show>
        </div>
      </div>
    </div>
  )
}
