import { type JSX, createMemo, Show, For } from '../utils/solidCompat';
import './CurveButton.css'

export interface CurveButtonProps {
  /** 奇数行还是偶数行（控制 Z-shape 偏左还是偏右），默认左 */
  align?: 'left' | 'right'
  /** 延迟相位（秒数），用于流光和潮汐呼吸动画的 entry 延迟，默认 0 */
  delay?: number
  /** 是否被激活/选中。若是激活态，彩虹曲线和文字将恒亮不灭 */
  active?: boolean
  /** 点击事件 */
  onClick?: (e: MouseEvent) => void
  /** 最外层容器自定义 class */
  class?: string
  /** 内部文字包装区自定义 class，例如供删除行做专属偏移 */
  textClass?: string
  /** 自定义 style */
  style?: any
  /** 按钮内部的内容（图标 + 文字） */
  children: JSX.Element
  /** 渐变色定义 id，防止页面中有多个不同渐变冲突，不传则自动生成唯一 ID */
  gradientId?: string
  /** 自定义流光渐变的颜色数组，若不传则使用默认的红橙黄绿青蓝紫 */
  colors?: string[]
  /** 按钮的自定义宽度，默认 180px */
  btnWidth?: number | string
  /** 在多列/网格平铺模式下，禁用 ±56px 水平偏置，使其在 Grid 单元格中严格规整居中 */
  noShift?: boolean
  /** 是否为移动端紧凑模式 */
  isMobile?: boolean
}

let uniqueIdCounter = 0

export function CurveButton(props: CurveButtonProps) {
  const id = `curve-grad-${++uniqueIdCounter}`
  const gradientId = () => props.gradientId || id
  const isLeft = createMemo(() => props.align !== 'right');
  const delayStr = () => `${props.delay ?? 0}s`
  const getActionRowClass = () => {
    if (props.noShift) return 'action-row-center'
    return isLeft() ? 'action-row-left' : 'action-row-right'
  }

  return (
    <div class={`row-wrapper ${isLeft() ? 'row-wrapper-left' : 'row-wrapper-right'} ${props.isMobile ? 'is-mobile-row' : ''} ${props.class || ''}`} style={props.style}>
      <div
        class={`action-curve-btn ${getActionRowClass()} ${props.active ? 'active-mode-btn' : ''} ${props.isMobile ? 'is-mobile-curve' : ''}`}
        style={{
          'animation-delay': '0s, 0s',
          ...(props.btnWidth ? { width: typeof props.btnWidth === 'number' ? `${props.btnWidth}px` : props.btnWidth } : {})
        }}
        onClick={props.onClick}
      >
        <svg class="curve-svg" viewBox="-800 0 2400 40">
          <defs>
            <linearGradient id={gradientId()} x1="41%" y1="0%" x2="59%" y2="0%">
              <Show
                when={props.colors && props.colors.length > 0}
                fallback={
                  <>
                    <stop offset="0%" stop-color="#ff4b4b" />
                    <stop offset="17%" stop-color="#ff7f00" />
                    <stop offset="33%" stop-color="#ffeb3b" />
                    <stop offset="50%" stop-color="#4caf50" />
                    <stop offset="67%" stop-color="#00bcd4" />
                    <stop offset="83%" stop-color="#3f51b5" />
                    <stop offset="100%" stop-color="#9c27b0" />
                  </>
                }
              >
                <For keyed={false} each={props.colors}>
                  {(color, idx) => {
                    const offset = createMemo(() => (props.colors && props.colors.length > 1)
                      ? `${Math.round((idx / (props.colors.length - 1)) * 100)}%`
                      : '0%');
                    return <stop offset={offset()} stop-color={color()} />
                  }}
                </For>
              </Show>
            </linearGradient>
          </defs>
          <path
            d="M -800 20 Q -750 5, -700 20 T -600 20 T -500 20 T -400 20 T -300 20 T -200 20 T -100 20 T 0 20 T 100 20 T 200 20 T 300 20 T 400 20 T 500 20 T 600 20 T 700 20 T 800 20 T 900 20 T 1000 20 T 1100 20 T 1200 20 T 1300 20 T 1400 20 T 1500 20 T 1600 20"
            fill="none"
            stroke="rgba(17, 24, 39, 0.12)"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path
            d="M -800 20 Q -750 5, -700 20 T -600 20 T -500 20 T -400 20 T -300 20 T -200 20 T -100 20 T 0 20 T 100 20 T 200 20 T 300 20 T 400 20 T 500 20 T 600 20 T 700 20 T 800 20 T 900 20 T 1000 20 T 1100 20 T 1200 20 T 1300 20 T 1400 20 T 1500 20 T 1600 20"
            fill="none"
            stroke={`url(#${gradientId()})`}
            stroke-width="3.5"
            stroke-linecap="round"
            class="flow-path animate-flow"
            style={{
              'animation-delay': delayStr()
            }}
          />
        </svg>
        <div 
          class={`curve-text-wrap animate-text animate-text-rainbow ${props.textClass || ''}`} 
          style={{
            'animation-delay': delayStr()
          }}
        >
          {props.children}
        </div>
      </div>
    </div>
  )
}
