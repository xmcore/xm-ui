import { onCleanup, createSignal, Show, For, merge, JSX, createEffect, omit } from '../utils/solidCompat';
export interface BackTopProps extends JSX.HTMLAttributes<HTMLDivElement> {
  visibilityHeight?: number
  themeColor?: string
  enableBurst?: boolean
  burstCount?: number
  burstDuration?: number
  burstParticles?: string[]
  onComplete?: () => void
  onClick?: (e: MouseEvent) => void
  target?: () => HTMLElement | Window | null
  /** 是否启用全生态统一液态毛玻璃效果（默认 true） */
  glass?: boolean
  /** 是否始终显示（用于文档预览与静态调试场景，默认 false） */
  alwaysVisible?: boolean
}

interface Particle {
  id: number
  content: string
  isUrl: boolean
  isUno: boolean
  color: string
  x: number; y: number
  vx: number; vy: number
  rotation: number; vr: number
  scale: number; opacity: number
  life: number
}

let pid = 0
// 全生态特批动效：BackTop 默认使用高色彩饱和度的鲜花/彩屑 Emoji 粒子特效
const DEFAULT_PARTICLES = ['🌸', '🌺', '🌼', '🌻', '🌷', '🌹', '✨', '🎈', '🎉', '💐', '🍃', '🎊', '💫', '🌟']
const DEFAULT_COLORS = ['#ff4d4f', '#ff7a45', '#ffa940', '#ffec3d', '#73d13d', '#36cfc9', '#4096ff', '#9254de', '#f759ab']

export function BackTop(props: BackTopProps) {
  const merged = merge({
    visibilityHeight: 200,
    enableBurst: true,
    burstCount: 18,
    burstDuration: 1000,
    burstParticles: DEFAULT_PARTICLES,
    glass: true,
    alwaysVisible: false,
  }, props)

  const others = omit(merged, 'visibilityHeight', 'themeColor', 'enableBurst', 'burstCount', 'burstDuration', 'burstParticles', 'onComplete', 'onClick', 'target', 'class', 'style', 'glass', 'alwaysVisible')

  const [visible, setVisible] = createSignal(false)
  const [particles, setParticles] = createSignal<Particle[]>([])
  const [bursting, setBursting] = createSignal(false)
  const [progress, setProgress] = createSignal(0)
  
  let animFrame: number | undefined
  let burstTimer: ReturnType<typeof setTimeout> | undefined
  let progressFrame: number | undefined
  let containerRef: HTMLDivElement | undefined

  // target 懒挂载（如 KeepAliveView 首访动态 import）时绑定时机早于元素出现，用轮询 tick 驱动就绪后重绑
  const [bindTick, setBindTick] = createSignal(0)

  createEffect(
    () => {
      bindTick()
      return typeof props.target === 'function' ? props.target() : window
    },
    (targetEl) => {
      if (!targetEl) {
        setVisible(false)
        const retry = setInterval(() => setBindTick((t) => t + 1), 300)
        return () => clearInterval(retry)
      }

      let checkRaf: number | undefined

      const checkVisibility = () => {
        if (!targetEl) {
          setVisible(false)
          return
        }

        if (targetEl instanceof HTMLElement) {
          // 1. 检查元素当前是否在前台可见（如果被 KeepAliveView、display:none、hidden 隐藏则强制隐藏）
          const isHidden = (targetEl.offsetParent === null && targetEl.style.position !== 'fixed') ||
            targetEl.clientWidth === 0 || targetEl.clientHeight === 0
          if (isHidden) {
            setVisible(false)
            return
          }
          // 2. 检查元素是否真实存在内容溢出（若内容仅有几条无法滚动，即使有残留 scrollTop 也强制隐藏）
          const isOverflow = targetEl.scrollHeight > targetEl.clientHeight + 40
          const scrollTop = targetEl.scrollTop
          setVisible(isOverflow && scrollTop >= merged.visibilityHeight)
        } else {
          const doc = document.documentElement
          const isOverflow = (doc.scrollHeight || document.body.scrollHeight) > window.innerHeight + 40
          const scrollTop = window.scrollY || doc.scrollTop || 0
          setVisible(isOverflow && scrollTop >= merged.visibilityHeight)
        }
      }

      const scheduleCheck = () => {
        if (checkRaf) cancelAnimationFrame(checkRaf)
        checkRaf = requestAnimationFrame(checkVisibility)
      }

      targetEl.addEventListener('scroll', scheduleCheck, { passive: true })
      scheduleCheck()

      let ro: ResizeObserver | null = null
      if (typeof ResizeObserver !== 'undefined') {
        const obsTarget = targetEl instanceof HTMLElement ? targetEl : document.body
        if (obsTarget) {
          ro = new ResizeObserver(scheduleCheck)
          ro.observe(obsTarget)
        }
      }

      return () => {
        if (checkRaf) cancelAnimationFrame(checkRaf)
        targetEl.removeEventListener('scroll', scheduleCheck)
        ro?.disconnect()
      }
    }
  )

  onCleanup(() => {
    if (animFrame) cancelAnimationFrame(animFrame)
    if (burstTimer) clearTimeout(burstTimer)
    if (progressFrame) cancelAnimationFrame(progressFrame)
  })

  const isImageUrl = (s: string) => s.startsWith('http') || s.startsWith('/') || s.startsWith('data:') || s.endsWith('.svg') || s.endsWith('.png')
  const isUnoCssIcon = (s: string) => s.startsWith('i-')

  const startProgress = () => {
    const start = performance.now(), dur = merged.burstDuration
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / dur)
      setProgress(p)
      if (p < 1) progressFrame = requestAnimationFrame(tick)
    }
    progressFrame = requestAnimationFrame(tick)
  }

  const spawnParticles = () => {
    const rect = containerRef?.getBoundingClientRect()
    const cx = rect ? rect.width / 2 : 24, cy = rect ? rect.height / 2 : 24
    const count = merged.burstCount, list: Particle[] = []

    for (let i = 0; i < count; i++) {
      // 主要往斜上方与两侧扇形飞散喷发（呈现礼花喷泉效果）
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.70
      const speed = 4.0 + Math.random() * 6.5
      const content = merged.burstParticles[Math.floor(Math.random() * merged.burstParticles.length)]
      const color = DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)]
      const isUno = isUnoCssIcon(content)
      const isUrl = isImageUrl(content)
      list.push({
        id: ++pid, content, isUrl, isUno, color,
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotation: (Math.random() - 0.5) * 60,
        vr: (Math.random() - 0.5) * 20,
        scale: 0.9 + Math.random() * 0.8,
        opacity: 1,
        life: 1,
      })
    }
    setParticles(list)
  }

  const updateParticles = () => {
    setParticles((prev) => {
      if (!prev.length) return []
      const next: Particle[] = []
      for (const p of prev) {
        const decay = 0.016
        const life = p.life - decay
        if (life <= 0) continue
        next.push({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: (p.vy - 0.08) * 0.96, // 优雅减速并上浮
          vx: p.vx * 0.96,
          rotation: p.rotation + p.vr,
          opacity: life > 0.3 ? 1 : life / 0.3,
          scale: p.scale * 0.997,
          life,
        })
      }
      return next
    })
    if (bursting()) animFrame = requestAnimationFrame(updateParticles)
  }

  const handleClick = (e: MouseEvent) => {
    merged.onClick?.(e)

    if (merged.enableBurst) {
      if (bursting()) return // 动画进行中防止重复触发
      setBursting(true)
      setProgress(0)
      spawnParticles()
      startProgress()
      animFrame = requestAnimationFrame(updateParticles)

      // 等待爆炸鲜花与环形进度条动效播放完整后，再执行平滑滚动回到顶部
      burstTimer = setTimeout(() => {
        const el = merged.target?.() || window
        if (el === window) {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else if (el) {
          (el as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' })
        }
        setBursting(false)
        setParticles([])
        merged.onComplete?.()
      }, merged.burstDuration)
    } else {
      const el = merged.target?.() || window
      if (el === window) window.scrollTo({ top: 0, behavior: 'smooth' })
      else (el as HTMLElement).scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (

    <div
      ref={containerRef}
      class={`fixed select-none transition-all duration-300 right-3.5 md:right-6 bottom-[76px] md:bottom-8 ${
        (merged.alwaysVisible || visible()) ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-75 pointer-events-none'
      } ${merged.class || ''}`}
      style={{ 'z-index': 9999, ...((merged.style as any) || {}) }}
      {...others}
    >
      <div class="absolute inset-0 pointer-events-none overflow-visible">
        <For keyed={false} each={particles()}>
          {(p) => (
            <span
              class="absolute pointer-events-none transition-none flex items-center justify-center"
              style={{
                left: `${p().x}px`, top: `${p().y}px`,
                transform: `translate(-50%, -50%) rotate(${p().rotation}deg) scale(${p().scale})`,
                opacity: p().opacity, color: p().color,
                filter: p().isUno ? `drop-shadow(0 0 6px ${p().color})` : 'drop-shadow(0 2px 6px rgba(0,0,0,0.15))',
                'font-size': '20px',
                'line-height': 1,
              }}
            >
              <Show when={!p().isUrl} fallback={<img src={p().content} class="w-5 h-5 object-contain" alt="" />}>
                <Show when={p().isUno} fallback={<span class="select-none inline-block">{p().content}</span>}>
                  <i class={`${p().content} block text-base md:text-lg`} />
                </Show>
              </Show>
            </span>
          )}
        </For>
      </div>

      <Show when={bursting()}>
        <svg class="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] pointer-events-none -rotate-90" viewBox="0 0 48 48">
          <circle
            cx="24" cy="24" r="21" fill="none"
            stroke={merged.themeColor || 'var(--brand, #2C77E5)'} stroke-width="2.5"
            stroke-dasharray="132" stroke-dashoffset={`${132 * (1 - progress())}`} stroke-linecap="round"
          />
        </svg>
      </Show>

      <div
        onClick={handleClick}
        class={`w-9 h-9 md:w-11 md:h-11 rounded-full cursor-pointer flex items-center justify-center transition-all duration-300 hover:scale-105 active:scale-95 z-10 text-[var(--brand,#2C77E5)] ${
          merged.glass !== false
            ? 'xm-glass-acrylic'
            : 'bg-[#ffffff] border border-[#e5e7eb] shadow-md hover:shadow-lg'
        }`}
        style={merged.themeColor ? { color: merged.themeColor } : undefined}
        title="回到顶部"
        aria-label="回到顶部"
      >
        <svg class="w-4 h-4 md:w-5 md:h-5 fill-none stroke-current" viewBox="0 0 24 24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </div>
    </div>
  )
}

export { BackTop as ScrollToTop }
