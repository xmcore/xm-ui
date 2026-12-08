import { createSignal, omit, JSX, merge, Show } from '../utils/solidCompat';
import { Popconfirm } from './Popconfirm';
import { Tooltip } from './Tooltip';
import { CanvasEffect } from './CanvasEffect';
import { useGlass } from '../contexts/GlassContext';
/**
 * 🎨 XM 视觉规范红线:
 * ⚠️ 全生态所有按钮【绝对禁止】使用背景阴影、外阴影或彩色发光投影（如 shadow-md/shadow-lg/shadow-brand 等）。
 * ⚠️ 必须保持 Flat 扁平化设计，不允许在业务层通过 class 强行覆盖或追加任何阴影。
 */
/**
 * Button — XM通用按钮
 */

export interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gradient' | 'warning' | 'light' | 'soft-circle'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'small' | 'medium' | 'large'
  loading?: boolean
  fullWidth?: boolean
  icon?: string
  danger?: boolean

  // 二次确认气泡配置
  confirmTitle?: string | JSX.Element
  confirmDescription?: string | JSX.Element
  confirmOkText?: string
  confirmCancelText?: string
  confirmOkVariant?: 'primary' | 'danger' | 'warning'
  confirmPlacement?: 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'
  confirmDisabled?: boolean
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void

  // 气泡提示配置
  tooltip?: string | JSX.Element
  tooltipPlacement?: 'top' | 'bottom' | 'left' | 'right'

  /** 简约配置：不带 padding、不限最小宽高，只渲染图标/内容，适合超紧凑场景或纯图标悬浮提示 */
  minimal?: boolean

  /** 毛玻璃/透光背景适配模式：针对 3 段式毛玻璃弹窗等场景， hover 时维持高对比度白字与半透明边框 */
  glass?: boolean

  /** 数据驱动配置：是否开启全息科幻流光按钮特效 */
  cyber?: boolean
  cyberConfig?: {
    glow?: string
    border?: string
    gradientStart?: string
    gradientEnd?: string
  }
  /** 数据驱动可选的内部 Canvas 动画特效 */
  cyberEffect?: 'lightning' | 'charging' | 'explosion' | 'torrent' | 'current' | 'spotlight' | 'crack' | 'water' | 'snow' | 'ice' | 'tornado' | 'sand' | 'cloud' | 'tsunami' | 'spark'
}

// ⚠️ 视觉设计铁律：全生态所有按钮严禁在业务层强行通过 class 覆盖或直接添加 any 背景阴影（如 shadow-md / shadow-lg），必须保持 Flat 扁平化设计！
export function Button(props: ButtonProps) {
  const merged = merge({ type: 'button' as const, variant: 'primary' as const, size: 'sm' as const, loading: false, fullWidth: false, danger: false }, props)
  const others = omit(
    merged,
    'variant', 'size', 'loading', 'fullWidth', 'icon', 'class', 'children', 'disabled', 'style', 'danger', 'minimal', 'glass', 'cyber', 'cyberConfig', 'cyberEffect', 'confirmTitle', 'confirmDescription', 'confirmOkText', 'confirmCancelText', 'confirmOkVariant', 'confirmPlacement', 'confirmDisabled', 'onConfirm', 'onCancel', 'onClick', 'tooltip', 'tooltipPlacement', 'onPointerDown', 'onPointerUp', 'onPointerLeave', 'onPointerCancel', 'onPointerEnter'
  )

  const effectiveSize = () => {
    const s = merged.size
    if (s === 'small') return 'sm'
    if (s === 'medium') return 'md'
    if (s === 'large') return 'lg'
    return s || 'sm'
  }

  const [isPressed, setIsPressed] = createSignal(false)
  const [isHovered, setIsHovered] = createSignal(false)
  const currentEffect = () => merged.cyberEffect
  const responsiveClass = () => (effectiveSize() === 'md' && !merged.minimal) ? 'lt-md:!py-2.5 lt-md:!px-5 lt-md:!min-h-42px' : ''
  const baseVariant = () => {
    if (merged.danger) {
      return 'danger'
    }
    return merged.variant!
  }

  // 1. UnoCSS (保留颜色、圆角、字号和交互逻辑，移除了原生的 active: 去交由 js 手动极速接管，规避移动端 Touch 延迟)
  /**
   * focus-visible：键鼠焦点才出环，点击不残留粗描边。
   * ring-inset：焦点环画在盒内。父级若有 overflow-y-auto，CSS 会强制横向裁切，
   * 外扩 ring/box-shadow 左侧必被啃边（见 docs/standards/frontend.md §11）。
   */
  // focus:ring-0 压鼠标点击默认黑框；仅键盘 focus-visible 出环
  const baseClass = () =>
    `font-600 rounded-[var(--radius-control,10px)] transition-all outline-none focus:outline-none focus:ring-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-offset-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none select-none whitespace-nowrap shrink-0 [-webkit-tap-highlight-color:transparent] ${responsiveClass()}`

  const sizeClasses: Record<string, string> = {
    xs: "text-[11px]",
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base tracking-wide",
  }

  const inheritedGlass = useGlass()
  const _isGlassMode = () => merged.glass ?? inheritedGlass()

  const getVariantClass = () => {
    const v = baseVariant()
    switch (v) {
      case 'primary':
        return 'xm-btn-primary bg-[var(--brand)] text-white hover:brightness-108 focus-visible:ring-[var(--brand-20)] border border-transparent shadow-none'
      case 'secondary':
        return 'xm-btn-secondary bg-[var(--bg-card,#ffffff)] text-[var(--text-primary)] border border-[var(--border,rgba(15,23,42,0.08))] hover:bg-[#f8fafc] hover:border-[var(--border-strong,rgba(15,23,42,0.14))] shadow-none'
      case 'outline':
        return 'xm-btn-outline bg-[var(--brand-04,rgba(var(--brand-rgb,37,99,235),0.03))] text-[var(--brand)] border border-[var(--brand-30,rgba(var(--brand-rgb,37,99,235),0.28))] hover:bg-[var(--brand-10,rgba(var(--brand-rgb,37,99,235),0.09))] hover:border-[var(--brand-50,rgba(var(--brand-rgb,37,99,235),0.48))] focus-visible:ring-[var(--brand-20)] shadow-none'
      case 'ghost':
        return 'xm-btn-ghost bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] focus-visible:ring-[var(--brand-20)]'
      case 'danger':
        return 'xm-btn-danger bg-red-500 text-white hover:bg-red-600 focus-visible:ring-[rgba(239,68,68,0.3)] border border-transparent shadow-none'
      case 'warning':
        return 'xm-btn-warning bg-amber-500 text-white hover:bg-amber-600 focus-visible:ring-[rgba(251,191,36,0.3)] border border-transparent shadow-none'
      case 'gradient':
        return 'xm-btn-gradient bg-gradient-to-r from-[var(--product-brand,#6366f1)] to-[var(--product-brand-secondary,#ec4899)] text-white border-transparent hover:scale-[1.02] focus-visible:ring-[var(--brand-20)] shadow-none'
      case 'light':
        return 'xm-btn-light bg-[var(--brand-10)] text-[var(--brand)] hover:bg-[var(--brand-20)] focus-visible:ring-[var(--brand-20)] border border-transparent'
      case 'soft-circle':
        return 'xm-btn-soft-circle bg-[var(--brand-10)] text-[var(--brand)] hover:brightness-95 focus-visible:ring-[var(--brand-20)] border border-transparent'
      default:
        return ''
    }
  }

  // 2. 原生内联样式（仅用于占位防坍塌 CLS）
  const inlineSizeStyles: Record<string, JSX.CSSProperties> = {
    xs: { padding: '4px 8px' },
    sm: { padding: '6px 12px' },
    md: { padding: '8px 16px' },
    lg: { padding: '12px 24px' },
  }

  const layoutStyle = (): JSX.CSSProperties => {
    const isSoftCircle = merged.variant === 'soft-circle'
    return {
      display: 'inline-flex',
      'align-items': 'center',
      'justify-content': 'center',
      'white-space': 'nowrap',
      'flex-shrink': merged.fullWidth ? 1 : 0,
      gap: '8px',
      'box-sizing': 'border-box',
      ...(merged.fullWidth ? { width: '100%' } : {}),
      ...(merged.minimal 
        ? { padding: '0px', 'min-height': '0px', 'min-width': '0px' } 
        : (isSoftCircle 
            ? { width: '32px', height: '32px', padding: '0px', 'border-radius': '12px' } 
            : inlineSizeStyles[effectiveSize()]
          )
      ),
      ...(merged.cyber && merged.cyberConfig ? {
        '--btn-cyber-glow': merged.cyberConfig.glow || 'rgba(255, 255, 255, 0.15)',
        '--btn-cyber-border': merged.cyberConfig.border || 'rgba(255, 255, 255, 0.2)',
        '--btn-cyber-start': merged.cyberConfig.gradientStart || '#ffffff',
        '--btn-cyber-end': merged.cyberConfig.gradientEnd || '#cccccc',
      } : {}),
      ...(typeof merged.style === 'object' ? merged.style as JSX.CSSProperties : {}),
    }
  }

  // 根据 JS 接管的状态，手动写入极速回弹的缩放与调光
  const pressEffectClass = () => {
    if (merged.disabled || merged.loading) return 'duration-300'
    return isPressed() ? 'scale-95 duration-75 brightness-90 shadow-inner' : 'scale-100 duration-300'
  }

  const buttonElement = (
    <>
      <button
        class={`${baseClass()} ${sizeClasses[effectiveSize()]} ${merged.cyber ? 'cyber-btn' : getVariantClass()} ${pressEffectClass()} ${merged.class || ''}`}
        style={layoutStyle()}
        disabled={merged.disabled || merged.loading}
        onPointerDown={(e) => {
          // 二次确认走 Popconfirm；主键 preventDefault 会阻合成 click
          if (e.pointerType === 'mouse' && e.button === 0 && !merged.confirmTitle) e.preventDefault()
          setIsPressed(true)
          if (typeof merged.onPointerDown === 'function') merged.onPointerDown(e)
        }}
        onPointerUp={(e) => {
          setIsPressed(false)
          if (typeof merged.onPointerUp === 'function') merged.onPointerUp(e)
        }}
        onPointerLeave={(e) => {
          setIsPressed(false)
          setIsHovered(false)
          if (typeof merged.onPointerLeave === 'function') merged.onPointerLeave(e)
        }}
        onPointerEnter={(e) => {
          setIsHovered(true)
          if (typeof merged.onPointerEnter === 'function') merged.onPointerEnter(e)
        }}
        onPointerCancel={(e) => {
          setIsPressed(false)
          setIsHovered(false)
          if (typeof merged.onPointerCancel === 'function') merged.onPointerCancel(e)
        }}
        onClick={(e) => {
          if (merged.disabled || merged.loading) { e.preventDefault(); e.stopPropagation(); return }
          // 二次确认由外层 Popconfirm 在 capture 阶段拦截；此处仅防漏网直调业务
          if (merged.confirmTitle) { e.preventDefault(); return }
          const h = merged.onClick || merged.onConfirm
          if (typeof h === 'function') h(e)
          else if (Array.isArray(h) && typeof h[0] === 'function') h[0](h[1], e)
        }}
        {...others}
      >
        <Show when={merged.cyber && currentEffect()}>
          <CanvasEffect type={currentEffect()!} color={merged.cyberConfig?.glow || '#ffffff'} active={isHovered()} />
        </Show>
        <Show
          when={merged.cyber}
          fallback={
            <>
              <Show when={merged.loading}>
                <span class="i-carbon-circle-dash animate-spin text-current" />
              </Show>
              <Show when={!merged.loading}>
                <Show 
                  when={merged.variant === 'soft-circle'}
                  fallback={
                    <>
                      <Show when={merged.icon}>
                        <span class={`${merged.icon} text-current`} />
                      </Show>
                      {merged.children}
                    </>
                  }
                >
                  <div class="w-6 h-6 rounded-full bg-[var(--brand)] flex items-center justify-center text-white shrink-0">
                    <Show when={merged.icon} fallback={merged.children}>
                      <span class={`${merged.icon} text-current text-[11px]`} />
                    </Show>
                  </div>
                </Show>
              </Show>
            </>
          }
        >
          {/* Cyber 特效内容包装层：确保无论是文本还是组件，均能被外层 class 精准捕获并进行透明度过渡淡化 */}
          <div class="cyber-btn-content inline-flex items-center justify-center gap-2 w-full h-full relative z-10 pointer-events-none">
            <Show when={merged.loading}>
              <span class="i-carbon-circle-dash animate-spin text-current" />
            </Show>
            <Show when={!merged.loading}>
              <Show when={merged.icon}>
                <span class={`${merged.icon} text-current`} />
              </Show>
              {merged.children}
            </Show>
          </div>
        </Show>
      </button>
      <Show when={merged.cyber}>
        <style>{`.cyber-btn{position:relative;color:#fff!important;background:rgba(18,22,36,0.85)!important;border-radius:99px!important;border:1px solid rgba(255,255,255,0.12)!important;cursor:pointer;overflow:hidden;transition:all 0.35s cubic-bezier(0.165,0.84,0.44,1)!important;box-shadow:0 4px 12px rgba(0,0,0,0.22),inset 0 1px 1px rgba(255,255,255,0.08)!important}.cyber-btn:hover{transform:translateY(-3px) scale(1.03)!important;background:rgba(18,22,36,0.92)!important;border-color:var(--btn-cyber-border,rgba(255,255,255,0.55))!important;box-shadow:0 14px 28px -5px rgba(0,0,0,0.55),0 0 24px -2px var(--btn-cyber-glow,rgba(255,255,255,0.3)),inset 0 1px 2px rgba(255,255,255,0.2)!important}.cyber-btn:active{transform:translateY(-1px) scale(0.98)!important}.cyber-btn::after{content:'';position:absolute;top:0;left:-150%;width:60%;height:100%;background:linear-gradient(to right,transparent,rgba(255,255,255,0.16),transparent);transform:skewX(-30deg);animation:cyber-shine-loop 6s infinite ease-in-out;pointer-events:none}.cyber-btn:hover::after{animation:cyber-shine-loop 2s infinite ease-in-out}.cyber-btn::before{content:'';position:absolute;inset:0;border-radius:99px;padding:1.5px;background:linear-gradient(135deg,var(--btn-cyber-start,rgba(255,255,255,0.48)),var(--btn-cyber-end,rgba(255,255,255,0.16)));-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none;transition:all 0.35s ease}.cyber-btn-content{color:#fff!important;text-shadow:0 1px 3px rgba(0,0,0,0.65);transition:opacity 0.35s cubic-bezier(0.165,0.84,0.44,1)}.cyber-btn:hover .cyber-btn-content{color:#fff!important;opacity:0.92}@keyframes cyber-shine-loop{0%{left:-150%}50%{left:200%}100%{left:200%}}`}</style>
      </Show>
    </>
  )

  const coreElement = (
    <Show when={merged.confirmTitle} fallback={buttonElement}>
      <Popconfirm
        title={merged.confirmTitle}
        description={merged.confirmDescription}
        okText={merged.confirmOkText}
        cancelText={merged.confirmCancelText}
        okVariant={merged.confirmOkVariant}
        placement={merged.confirmPlacement}
        disabled={merged.confirmDisabled}
        onConfirm={async () => {
          await merged.onConfirm?.()
        }}
        onCancel={() => merged.onCancel?.()}
      >
        {buttonElement}
      </Popconfirm>
    </Show>
  )

  return (
    <Show when={merged.tooltip} fallback={coreElement}>
      <Tooltip content={merged.tooltip} placement={merged.tooltipPlacement}>
        {coreElement}
      </Tooltip>
    </Show>
  )
}
