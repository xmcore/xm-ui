import { onSettled, createSignal, Show } from 'solid-js'

export interface MatrixRainProps {
  /** 屏幕中央悬浮展示的自定义文本/标语 */
  text?: string
  /** 代码雨基准配色，默认 '#10b981' (经典黑客绿) */
  color?: string
  /** 单字符大小 (px)，默认 16 */
  fontSize?: number
  /** 背景基底透明度遮罩 (控制拖尾长度 0.03 ~ 0.2)，默认 0.08 */
  fadeOpacity?: number
}

const CHARACTERS = '0123456789ABCDEF010101XYZΩΨλπµ§±><=[]{}/*&^%$#@!XM-CORE'

export function MatrixRain(props: MatrixRainProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let animId: number | null = null
  const [activeText] = createSignal(props.text || '')

  onSettled(() => {
    if (!canvasRef || typeof window === 'undefined') return
    const canvas = canvasRef
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const baseColor = props.color || '#10b981'
    const fontSize = props.fontSize || 16
    const fade = props.fadeOpacity || 0.08

    let width = 0
    let height = 0
    let columns = 0
    let drops: number[] = []

    const syncSize = () => {
      const host = canvas.parentElement
      const w = Math.max(1, host?.clientWidth || window.innerWidth)
      const h = Math.max(1, host?.clientHeight || window.innerHeight)
      if (canvas.width !== w || canvas.height !== h) {
        width = canvas.width = w
        height = canvas.height = h
        columns = Math.max(1, Math.floor(width / fontSize))
        drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -20))
      }
    }

    syncSize()
    const ro = typeof ResizeObserver !== 'undefined' && canvas.parentElement
      ? new ResizeObserver(syncSize)
      : null
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement)
    window.addEventListener('resize', syncSize)

    let lastDraw = 0
    const frameInterval = 33 // 约 30 FPS 刷新字符，保持经典终端下坠节奏

    const draw = (now: number) => {
      animId = requestAnimationFrame(draw)
      if (now - lastDraw < frameInterval) return
      lastDraw = now

      // 1. 半透明黑色底板层叠，制造拖尾渐隐（Fade Trail）
      ctx.fillStyle = `rgba(10, 15, 29, ${fade})`
      ctx.fillRect(0, 0, width, height)

      ctx.font = `${fontSize}px monospace`

      for (let i = 0; i < drops.length; i++) {
        const char = CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length))
        const x = i * fontSize
        const y = drops[i] * fontSize

        // 随机头部字符绘制为纯白高光（模拟脉冲电流点）
        if (Math.random() > 0.88) {
          ctx.fillStyle = '#ffffff'
          ctx.shadowColor = '#ffffff'
          ctx.shadowBlur = 8
        } else {
          ctx.fillStyle = baseColor
          ctx.shadowColor = baseColor
          ctx.shadowBlur = 4
        }

        ctx.fillText(char, x, y)
        ctx.shadowBlur = 0 // 重置阴影避免开销扩散

        // 字符掉落到底部后，概率重置到顶部重新下坠
        if (y > height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i]++
      }
    }

    animId = requestAnimationFrame(draw)

    return () => {
      if (animId) cancelAnimationFrame(animId)
      ro?.disconnect()
      window.removeEventListener('resize', syncSize)
    }
  })

  return (
    <div class="relative w-full h-full bg-[#0a0f1d] overflow-hidden select-none">
      {/* 原生 Canvas 60FPS 代码雨背景 */}
      <canvas ref={canvasRef} class="absolute inset-0 w-full h-full block" />

      {/* 极客暗纹扫描线微粒效果 */}
      <div
        class="absolute inset-0 pointer-events-none opacity-20"
        style={{
          'background-image': 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.4) 50%)',
          'background-size': '100% 4px'
        }}
      />

      {/* 屏幕中央 HUD 自定义标语卡片（仅在显式传入文本时展示，无硬编码英文） */}
      <Show when={(props.text || activeText()).trim()}>
        <div class="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
          <div class="max-w-md w-full bg-[rgba(15,23,42,0.82)] border border-[rgba(16,185,129,0.35)] rounded-2xl px-6 py-4 shadow-2xl text-center ring-1 ring-inset ring-[rgba(16,185,129,0.2)]">
            <h3 class="text-lg font-bold font-mono text-white tracking-wider break-all">
              {props.text || activeText()}
            </h3>
          </div>
        </div>
      </Show>
    </div>
  )
}
