import { createSignal, onSettled, merge, JSX, omit } from '../utils/solidCompat';
/**
 * Affix — 固钉组件
 *
 * 用于将页面元素固定在特定可视区域。滚动到设定的阈值时，自动浮动固定。
 */

export interface AffixProps {
  offsetTop?: number
  offsetBottom?: number
  target?: () => HTMLElement | Window | null
  onChange?: (affixed: boolean) => void
  class?: string
  style?: JSX.CSSProperties | string
  children?: JSX.Element
}

export function Affix(props: AffixProps) {
  const merged = merge({ offsetTop: undefined, offsetBottom: undefined }, props)
  const others = omit(merged, 'offsetTop', 'offsetBottom', 'target', 'onChange', 'class', 'style', 'children')

  let placeholderRef!: HTMLDivElement
  const [affixed, setAffixed] = createSignal(false)
  const [fixedStyles, setFixedStyles] = createSignal<JSX.CSSProperties>({})
  const [placeholderStyles, setPlaceholderStyles] = createSignal<JSX.CSSProperties>({})

  const getScrollContainer = (): HTMLElement | Window => {
    if (merged.target) {
      const custom = merged.target()
      if (custom) return custom
    }
    return window
  }

  const updatePosition = () => {
    if (!placeholderRef) return

    const rect = placeholderRef.getBoundingClientRect()
    const container = getScrollContainer()
    
    let isFixed = false
    let newStyles: JSX.CSSProperties = {}

    // 1. offsetTop 处理
    if (merged.offsetTop !== undefined) {
      if (rect.top < merged.offsetTop) {
        isFixed = true
        newStyles = {
          position: 'fixed',
          top: `${merged.offsetTop}px`,
          left: `${rect.left}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          'z-index': 900
        }
      }
    } 
    // 2. offsetBottom 处理
    else if (merged.offsetBottom !== undefined) {
      const clientHeight = container === window 
        ? window.innerHeight 
        : (container as HTMLElement).clientHeight

      if (clientHeight - rect.bottom < merged.offsetBottom) {
        isFixed = true
        newStyles = {
          position: 'fixed',
          bottom: `${merged.offsetBottom}px`,
          left: `${rect.left}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          'z-index': 900
        }
      }
    }

    if (isFixed !== affixed()) {
      setAffixed(isFixed)
      if (merged.onChange) {
        merged.onChange(isFixed)
      }
    }

    if (isFixed) {
      setFixedStyles(newStyles)
      setPlaceholderStyles({
        width: `${rect.width}px`,
        height: `${rect.height}px`
      })
    } else {
      setFixedStyles({})
      setPlaceholderStyles({})
    }
  }

  onSettled(() => {
    const container = getScrollContainer()
    
    // 初始化计算
    updatePosition()
    
    container.addEventListener('scroll', updatePosition, { passive: true })
    window.addEventListener('resize', updatePosition)

    return () => {
      container.removeEventListener('scroll', updatePosition)
      window.removeEventListener('resize', updatePosition)
    };
  })

  return (
    <div 
      ref={placeholderRef} 
      style={placeholderStyles()}
      class={merged.class || ''}
    >
      <div 
        style={affixed() ? { ...fixedStyles(), ...others.style as any } : (others.style as any)} 
        class={affixed() ? 'xm-affix-pinned' : ''}
      >
        {merged.children}
      </div>
    </div>
  )
}
