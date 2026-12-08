import { createSignal, createMemo, onSettled, Show, JSX, createEffect, omit, createTrackedEffect } from '../utils/solidCompat';
export interface TourStep {
  /** 目标元素的 Selector 字符串或获取函数 */
  target: string | (() => HTMLElement | null)
  title: string | JSX.Element
  description?: string | JSX.Element
  /** 浮沉定位，默认 bottom */
  placement?: 'top' | 'bottom' | 'left' | 'right'
}

export interface TourProps {
  steps: TourStep[]
  open?: boolean
  current?: number
  onChange?: (current: number) => void
  onClose?: () => void
  class?: string
}

export function Tour(props: TourProps) {

  const [internalStep, setInternalStep] = createSignal(props.current || 0)
  const currentStep = createMemo(() => props.current !== undefined ? props.current : internalStep())
  const setCurrentStep = (s: number | ((prev: number) => number)) => setInternalStep(s)
  const [targetRect, setTargetRect] = createSignal<{ left: number; top: number; width: number; height: number } | null>(null)
  const [windowSize, setWindowSize] = createSignal({ w: window.innerWidth, h: window.innerHeight })

  const isOpen = () => props.open !== false
  const activeStep = () => props.steps[currentStep()]

  // 获得当前的物理 DOM 节点
  const getTargetElement = (): HTMLElement | null => {
    const step = activeStep()
    if (!step) return null
    if (typeof step.target === 'function') {
      return step.target()
    }
    return document.querySelector(step.target)
  }

  // 测量并更新高亮遮罩的位置
  const measureTarget = () => {
    if (!isOpen()) return
    const el = getTargetElement()
    if (el) {
      // 滚动目标元素到视口中心
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' })
      
      // 定时延时测量，等待平滑滚动完成
      setTimeout(() => {
        const rect = el.getBoundingClientRect()
        setTargetRect({
          left: rect.left + window.scrollX,
          top: rect.top + window.scrollY,
          width: rect.width,
          height: rect.height
        })
      }, 300)
    } else {
      setTargetRect(null)
    }
  }

  // currentStep 采用 createMemo 自动响应外部 props.current，无需中继 effect

  // 响应步骤变更
  createTrackedEffect(() => {
    if (isOpen() && props.steps.length > 0) {
      measureTarget()
    }
  })

  const updateWindowSize = () => {
    setWindowSize({ w: window.innerWidth, h: window.innerHeight })
    measureTarget()
  }

  onSettled(() => {
    window.addEventListener('resize', updateWindowSize)
    window.addEventListener('scroll', measureTarget)
    return () => {
      window.removeEventListener('resize', updateWindowSize)
      window.removeEventListener('scroll', measureTarget)
    };
  })

  const handleNext = () => {
    const nextIdx = currentStep() + 1
    if (nextIdx < props.steps.length) {
      setCurrentStep(nextIdx)
      props.onChange?.(nextIdx)
    } else {
      props.onClose?.()
    }
  }

  const handlePrev = () => {
    const prevIdx = currentStep() - 1
    if (prevIdx >= 0) {
      setCurrentStep(prevIdx)
      props.onChange?.(prevIdx)
    }
  }

  // 渲染 SVG 挖空路径遮罩
  const getMaskPath = () => {
    const rect = targetRect()
    const w = windowSize().w
    const h = windowSize().h
    
    // 默认遮罩全屏
    const fullScreenPath = `M 0,0 L ${w},0 L ${w},${h} L 0,${h} Z`
    if (!rect) return fullScreenPath

    const pad = 6 // 高亮外边距微调值
    const x = rect.left - window.scrollX - pad
    const y = rect.top - window.scrollY - pad
    const width = rect.width + pad * 2
    const height = rect.height + pad * 2

    // 采用逆时针孔切（Outer CW, Inner CCW）生成镂空蒙层
    return `M 0,0 L ${w},0 L ${w},${h} L 0,${h} Z M ${x},${y} L ${x},${y + height} L ${x + width},${y + height} L ${x + width},${y} Z`
  }

  // 计算卡片提示浮沉方位
  const getTooltipStyle = () => {
    const rect = targetRect()
    if (!rect) {
      // 没定位到节点时，显示在屏幕正中心
      return {
        position: 'fixed' as const,
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)',
        "z-index": '100000'
      }
    }

    const pad = 12
    const step = activeStep()
    const placement = step?.placement || 'bottom'

    const x = rect.left - window.scrollX
    const y = rect.top - window.scrollY
    const width = rect.width
    const height = rect.height

    let tooltipLeft = x
    let tooltipTop = y + height + pad

    if (placement === 'top') {
      tooltipLeft = x
      tooltipTop = y - pad
      return {
        position: 'fixed' as const,
        left: `${tooltipLeft}px`,
        top: `${tooltipTop}px`,
        transform: 'translateY(-100%)',
        "z-index": '100000'
      }
    } else if (placement === 'left') {
      tooltipLeft = x - pad
      tooltipTop = y
      return {
        position: 'fixed' as const,
        left: `${tooltipLeft}px`,
        top: `${tooltipTop}px`,
        transform: 'translateX(-100%)',
        "z-index": '100000'
      }
    } else if (placement === 'right') {
      tooltipLeft = x + width + pad
      tooltipTop = y
      return {
        position: 'fixed' as const,
        left: `${tooltipLeft}px`,
        top: `${tooltipTop}px`,
        "z-index": '100000'
      }
    }

    // bottom 默认
    return {
      position: 'fixed' as const,
      left: `${tooltipLeft}px`,
      top: `${tooltipTop}px`,
      "z-index": '100000'
    }
  }

  return (
    <Show when={isOpen() && props.steps.length > 0}>
      {/* 遮罩蒙版层 */}
      <svg
        class="fixed inset-0 w-full h-full pointer-events-auto"
        style={{
          "z-index": '99999',
          "background-color": "transparent"
        }}
      >
        <path
          d={getMaskPath()}
          fill="rgba(0, 0, 0, 0.45)"
          fill-rule="evenodd"
          class="transition-all duration-300"
        />
      </svg>

      {/* 向导对话卡片 */}
      <div
        style={getTooltipStyle()}
        class={`w-72 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl p-4 shadow-2xl flex flex-col gap-3 animate-fade-in ${props.class || ''}`}
      >
        <div class="flex flex-col gap-1 select-none">
          <span class="text-sm font-bold text-[var(--text-primary)]">
            {activeStep()?.title}
          </span>
          <Show when={activeStep()?.description}>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
              {activeStep()?.description}
            </p>
          </Show>
        </div>

        {/* 底部控制 */}
        <div class="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 select-none">
          <span class="text-xs text-[var(--text-muted)] font-mono">
            {currentStep() + 1} / {props.steps.length}
          </span>
          
          <div class="flex items-center gap-2">
            <Show when={currentStep() > 0}>
              <button
                onClick={handlePrev}
                class="px-2.5 py-1 text-xs border border-[var(--border)] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] font-medium transition-colors"
              >
                上一步
              </button>
            </Show>
            
            <button
              onClick={handleNext}
              class="px-3 py-1 text-xs bg-[var(--product-brand)] hover:brightness-110 text-white rounded-lg font-semibold transition-all shadow-sm"
            >
              {currentStep() === props.steps.length - 1 ? '完成' : '下一步'}
            </button>
          </div>
        </div>
      </div>
    </Show>
  )
}
