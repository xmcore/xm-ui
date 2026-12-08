import { createSignal, createEffect, omit, JSX, Show, createTrackedEffect } from '../utils/solidCompat';
import { ParticleAvatar, resolveParticleConfigFromUrl, type AvatarConfig } from './ParticleAvatar';
/**
 * Avatar — XM统一头像展示零件
 *
 * 职责：纯展示。支持动容视界动态生命体 / 图片 / 首字母渐变回退 / 在线状态 / Pro金边 / 缓存击穿。
 * 不含任何上传逻辑，上传行为由 AvatarUpload 组合器注入。
 */

export interface AvatarProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 头像图片 URL 或动容视界生命体协议 */
  src?: string
  /** 用户名（用于生成生命体种子、首字母和渐变色） */
  name?: string
  /** 尺寸：预设或像素数值 */
  size?: 'xs' | 'sm' | 'md' | 'lg' | number
  /** 形状 */
  shape?: 'circle' | 'square'
  /** 是否显示在线状态点 */
  showStatus?: boolean
  /** 在线状态 */
  online?: boolean
  /** 是否 Pro 会员（显示金色渐变边框） */
  isPro?: boolean
  /** 是否启用缓存击穿（src 变化时自动追加版本参数） */
  cacheBust?: boolean
  /** 背景渲染模式：哈希多色(默认) | 当前产品主题色(brand) */
  bgMode?: 'hash' | 'brand'
}

// 6 组哈希渐变色——根据用户名首字母自动匹配
const gradients = [
  'linear-gradient(135deg, #FF7A00, #FF0066)', // 橘彩
  'linear-gradient(135deg, #00E3FF, #0066FF)', // 炫蓝
  'linear-gradient(135deg, #00FF87, #60EFFF)', // 翠青
  'linear-gradient(135deg, #7114FF, #C400FF)', // 秘紫
  'linear-gradient(135deg, #FF00E6, #9D00FF)', // 梦粉
  'linear-gradient(135deg, #FFE600, #FF5C00)', // 暖阳
]

// 尺寸映射（预设档位 → 像素）
const SIZE_MAP: Record<string, number> = { xs: 24, sm: 32, md: 40, lg: 64 }

export function Avatar(props: AvatarProps) {
  const others = omit(props, 'src', 'name', 'size', 'shape', 'class', 'showStatus', 'online', 'isPro', 'cacheBust', 'bgMode')
  const [imgErr, setImgErr] = createSignal(false)

  // 当外部 src 真正发生变化时，才重置错误状态以重新尝试渲染
  let lastObservedSrc: string | undefined = undefined
  createTrackedEffect(() => {
    const current = props.src
    if (current !== lastObservedSrc) {
      lastObservedSrc = current
      setImgErr(false)
    }
  })

  // 🌟 探测当前头像是否为「动容视界」粒子流体生命体
  const particleConfig = (): AvatarConfig | null => {
    return resolveParticleConfigFromUrl(props.src, props.name, props.online || !props.src)
  }

  const displaySrc = () => {
    const raw = props.src
    if (!raw) return ''
    if (typeof raw === 'string' && raw.startsWith('http://')) {
      // 🛡️ 本地回环与内网私有地址（127.0.0.1、localhost、内网 IP 等）仅为 HTTP 协议，严禁替换为 HTTPS
      const isLocalOrPrivate = /^http:\/\/(127\.0\.0\.1|localhost|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/i.test(raw)
      if (!isLocalOrPrivate) {
        return raw.replace(/^http:\/\//i, 'https://')
      }
    }
    return raw
  }

  // 渐变色哈希
  const bg = (text: string) => {
    if (props.bgMode === 'brand') {
      return 'linear-gradient(135deg, var(--brand, #3b82f6), var(--brand-80, #1d4ed8))'
    }
    let hash = 0
    for (let i = 0; i < text.length; i++) hash = text.charCodeAt(i) + ((hash << 5) - hash)
    return gradients[Math.abs(hash) % gradients.length]
  }

  // 首字母提取（支持中文和 Emoji 等多字节符号）
  const initial = () => {
    if (!props.name) return ''
    const chars = Array.from(props.name.trim())
    const firstChar = chars[0]
    if (!firstChar) return ''
    
    if (firstChar.length > 1) return firstChar
    
    const c = firstChar.charCodeAt(0)
    return c >= 0x4e00 && c <= 0x9fa5 ? firstChar : firstChar.toUpperCase()
  }

  // 最终像素尺寸
  const sz = () => typeof props.size === 'number' ? props.size : SIZE_MAP[props.size || 'md']
  /** 方头像圆角随边长缩放：大图约 8px，小图仍是矩形圆角，避免 18px 被 8px 圆角裁成圆 */
  const squareRadius = () => `${Math.max(3, Math.round(sz() * 0.22))}px`
  const sizeStyle = () => ({
    width: `${sz()}px`,
    height: `${sz()}px`,
    'font-size': `${sz() * 0.4}px`,
    'border-radius': props.shape === 'square' ? squareRadius() : undefined,
  })

  // 在线状态指示点尺寸
  const dotSz = () => Math.max(6, sz() * 0.25)

  return (
    <div
      class={`relative inline-flex items-center justify-center shrink-0 overflow-visible font-600
        ${props.shape === 'square' ? '' : 'rounded-full'}
        ${props.class || ''}
      `}
      style={sizeStyle()}
      {...others}
    >
      {/* Pro 金边（最底层） */}
      <Show when={props.isPro}>
        <div style={{
          position: 'absolute', inset: '-3px', 'border-radius': '50%',
          background: 'linear-gradient(135deg, #f5af19, #f12711)', 'z-index': '0',
        }} />
      </Show>

      {/* 头像主体 */}
      <div
        class={`relative w-full h-full overflow-hidden flex items-center justify-center ${particleConfig() || (displaySrc() && !imgErr()) ? '' : 'shadow-inner'}
          ${props.shape === 'square' ? '' : 'rounded-full'}
        `}
        style={{
          'border-radius': props.shape === 'square' ? squareRadius() : undefined,
          background: (particleConfig() || (displaySrc() && !imgErr())) ? 'var(--bg-tertiary, #f1f5f9)' : (props.name ? bg(props.name) : 'var(--brand-10)'),
          color: (!displaySrc() || imgErr()) && !props.name ? 'var(--brand)' : 'white', 
          'z-index': '1',
          border: props.isPro ? '2px solid var(--bg-elevated, #fff)' : (particleConfig() || (displaySrc() && !imgErr())) ? 'none' : '1px solid rgba(255,255,255,0.15)',
          'box-shadow': (particleConfig() || (displaySrc() && !imgErr())) ? 'none' : 'inset 0px -4px 8px rgba(0,0,0,0.1), inset 0px 4px 8px rgba(255,255,255,0.2)'
        }}
      >
        <Show
          when={particleConfig()}
          fallback={
            <Show
              when={displaySrc() && !imgErr()}
              fallback={
                <span class="select-none">
                  {initial() || <span class="i-carbon-user text-current opacity-60" />}
                </span>
              }
            >
              <img
                src={displaySrc()}
                alt={props.name || ''}
                referrerpolicy="no-referrer"
                loading="eager"
                decoding="async"
                class="w-full h-full object-cover"
                onError={() => setImgErr(true)}
              />
            </Show>
          }
        >
          {(cfg) => {
            const adaptiveConfig = () => {
              const base = cfg()
              if (sz() <= 40) {
                return {
                  ...base,
                  particleCount: Math.min(base.particleCount, 38),
                  speed: Math.max(base.speed * 0.9, 0.7),
                }
              }
              return base
            }
            return (
              <ParticleAvatar
                config={adaptiveConfig()}
                size={sz()}
                interactive={true}
              />
            )
          }}
        </Show>
      </div>

      {/* 在线状态点 */}
      <Show when={props.showStatus}>
        <div style={{
          position: 'absolute', bottom: '0', right: '0',
          width: `${dotSz()}px`, height: `${dotSz()}px`,
          'border-radius': '50%',
          background: props.online ? '#22c55e' : '#9ca3af',
          border: '2px solid var(--bg-elevated, #fff)',
          'z-index': '10',
        }} />
      </Show>
    </div>
  )
}
