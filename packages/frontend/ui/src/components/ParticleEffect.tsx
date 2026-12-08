import { render } from '../utils/solidCompat';
export interface ScatterParticlesOptions {
  /** 可以传入指定的 DOM 元素，效果会从该元素的顶部中心散开 */
  el?: HTMLElement
  /** 也可以直接指定屏幕 X 坐标（如果传了 el 则忽略） */
  x?: number
  /** 也可以直接指定屏幕 Y 坐标（如果传了 el 则忽略） */
  y?: number
  /** 要飘起的图标，可以是单个字符（如 '❤'），也可以是数组随机取（如 ['🎉', '❤️', '🌺']） */
  particles?: string | string[]
  /** 颜色，不传则默认 '#ff6b8b' */
  color?: string
  /** 粒子数量，默认 12 */
  count?: number
}

/**
 * 全局特效服务：在屏幕指定位置或元素上方播放「抖音点赞」散开漂浮特效
 */
export function scatterParticles(opts: ScatterParticlesOptions) {
  let startX = opts.x || 0
  let startY = opts.y || 0

  if (opts.el) {
    const rect = opts.el.getBoundingClientRect()
    startX = rect.left + rect.width / 2
    startY = rect.top
  }

  const container = document.createElement('div')
  container.style.position = 'fixed'
  container.style.left = `${startX}px`
  container.style.top = `${startY}px`
  container.style.zIndex = '999999'
  container.style.pointerEvents = 'none'
  document.body.appendChild(container)

  const count = opts.count || 12
  const particlesInput = opts.particles || '❤'
  const particleArr = Array.isArray(particlesInput) ? particlesInput : [particlesInput]
  
  const colors = ['#ff6b8b', '#ff4757', '#ff6348', '#ff8fb1', '#ffb6c1', '#dc3250', '#ff82ab', '#e91e63']
  const baseColor = opts.color || '#ff6b8b'

  const particles = Array.from({ length: count }).map((_, i) => {
    const r1 = Math.random()
    const r2 = Math.random()
    const r3 = Math.random()
    const delay = i * 0.05
    const angle = -Math.PI / 2 + (r2 - 0.5) * Math.PI * 0.9
    const speed = 40 + r3 * 60
    const dx = Math.cos(angle) * speed
    const dy = Math.sin(angle) * speed
    const scale = 0.6 + r1 * 0.8
    
    const pStr = particleArr[Math.floor(Math.random() * particleArr.length)]
    const isHeart = pStr === '❤' || pStr === '❤️'
    const color = isHeart ? colors[Math.floor(r1 * colors.length)] : baseColor

    return (
      <div
        class="absolute pointer-events-none"
        style={{
          color: color,
          'font-size': '20px',
          'text-shadow': `0 2px 4px ${color}66`,
          '--xm-dx': `${dx}px`,
          '--xm-dy': `${dy - 20}px`,
          '--xm-s1': `${scale * 1.3}`,
          '--xm-s2': `${scale}`,
          animation: `xm-scatter-particle 1.5s ease-out forwards ${delay}s`,
          opacity: 0,
          transform: `translate(0, 0) scale(0)`,
          position: 'absolute'
        }}
      >
        {pStr}
      </div>
    )
  })

  if (!document.getElementById('xm-scatter-particle-style')) {
    const style = document.createElement('style')
    style.id = 'xm-scatter-particle-style'
    style.textContent = `
      @keyframes xm-scatter-particle {
        0% { opacity: 0; transform: translate(0, 0) scale(0) rotate(0deg); }
        15% { opacity: 1; transform: translate(calc(var(--xm-dx) * 0.2), calc(var(--xm-dy) * 0.2)) scale(var(--xm-s1)) rotate(-10deg); }
        30% { opacity: 1; transform: translate(calc(var(--xm-dx) * 0.4), calc(var(--xm-dy) * 0.4)) scale(var(--xm-s2)) rotate(10deg); }
        80% { opacity: 0.8; transform: translate(calc(var(--xm-dx) * 0.8), calc(var(--xm-dy) * 0.8)) scale(var(--xm-s2)) rotate(-5deg); }
        100% { opacity: 0; transform: translate(var(--xm-dx), var(--xm-dy)) scale(calc(var(--xm-s2) * 0.8)) rotate(0deg); }
      }
    `
    document.head.appendChild(style)
  }

  const dispose = render(() => <>{particles}</>, container)

  setTimeout(() => {
    dispose()
    container.remove()
  }, 2000)
}
