import { useScrollState } from './Scrollbar.hooks';
import { omit, Show, type JSX, createSignal, createMemo, children } from '../utils/solidCompat';
import { BackTop } from './BackTop';
import './Scrollbar.css'

export interface ScrollbarBackTopConfig {
  visibilityHeight?: number
  themeColor?: string
  right?: string
  bottom?: string
  style?: JSX.CSSProperties
}

export interface ScrollbarProps extends JSX.HTMLAttributes<HTMLDivElement> {
  children?: JSX.Element
  class?: string
  style?: JSX.CSSProperties
  height?: string
  maxHeight?: string
  overflowX?: 'auto' | 'hidden' | 'scroll' | 'visible'
  overflowY?: 'auto' | 'hidden' | 'scroll' | 'visible'
  mode?: 'custom' | 'native'
  overlay?: boolean
  viewportRef?: (el: HTMLDivElement) => void
  contentClass?: string
  /**
   * 🚀 全生态智能内置回到顶部 (BackTop)
   * - 默认为 true：当内容垂直滚动超过阈值时，自动平滑浮现回到顶部按钮
   * - 支持传入对象定制 { bottom, right, visibilityHeight, themeColor, style }
   * - 传 false 彻底关闭
   */
  backTop?: boolean | ScrollbarBackTopConfig
  /**
   * 滚动条呈现：immersive（默认，靠近/滚动时浮现）| steady（弹窗列表等强操作场景常驻可见）
   */
  scrollbarPresence?: 'immersive' | 'steady'
}

export function Scrollbar(props: ScrollbarProps) {
  const others = omit(
    props,
    'children',
    'class',
    'style',
    'height',
    'maxHeight',
    'overflowX',
    'overflowY',
    'mode',
    'overlay',
    'viewportRef',
    'onScroll',
    'contentClass',
    'backTop',
    'scrollbarPresence',
  )

  const resolvedChildren = children(() => props.children)
  const [viewportEl, setViewportEl] = createSignal<HTMLDivElement | null>(null)

  const mode = () => props.mode ?? 'custom'
  const overlay = () => props.overlay ?? true
  const isSteadyScrollbar = () => props.scrollbarPresence === 'steady'
  const overflowX = () => props.overflowX ?? 'auto'
  const overflowY = () => props.overflowY ?? 'auto'

  const isBackTopEnabled = () => {
    if (props.backTop === false) return false
    if (overflowY() === 'hidden') return false
    return true
  }

  const backTopConfig = createMemo<ScrollbarBackTopConfig>(() => {
    if (typeof props.backTop === 'object' && props.backTop !== null) {
      return props.backTop
    }
    return {}
  })

  const { refs, states, computes, handlers } = useScrollState(
    overflowX,
    overflowY,
    overlay
  )

  const useNative = () => mode() === 'native' || (mode() !== 'custom' && states.isTouchDevice())

  return (
    <div
      ref={refs.setContainerRef}
      class={`relative flex flex-col min-h-0 overflow-hidden group/scrollbar ${props.class || ''}`}
      style={{
        height: props.height,
        'max-height': props.maxHeight,
        ...props.style,
      }}
      {...others}
    >
      <Show
        when={useNative()}
        fallback={
          <>
            <div
              ref={(el) => {
                setViewportEl(el)
                refs.setViewportRef(el)
                props.viewportRef?.(el)
              }}
              data-scrollbar-viewport="true"
              onScroll={(e) => {
                handlers.handleScroll(e)
                if (typeof props.onScroll === 'function') {
                  props.onScroll(e)
                } else if (props.onScroll) {
                  const [fn, arg] = Array.isArray(props.onScroll) ? props.onScroll : [props.onScroll]
                  if (typeof fn === 'function') fn(arg, e)
                }
              }}
              class="custom-scrollbar-viewport w-full flex-1 min-h-0"
              style={{
                'overflow-x': overflowX(),
                'overflow-y': overflowY(),
                'padding-right': !overlay() && computes.showScrollbarY() ? '10px' : undefined,
                'padding-bottom': !overlay() && computes.showScrollbarX() ? '10px' : undefined,
              }}
            >
              <div ref={refs.setContentRef} class={`min-w-full min-h-full ${props.contentClass || ''}`}>
                {resolvedChildren()}
              </div>
            </div>

            {/* ═══ 沉浸式垂直滚动条（对齐音乐播放器顶级体验：鼠标靠近才显现，平时完全隐形） ═══ */}
            <Show when={computes.showScrollbarY()}>
              <div
                ref={refs.setTrackRefY}
                class={[
                  'custom-scrollbar-track-y',
                  isSteadyScrollbar() || computes.scrollbarVisibleY() ? 'visible' : '',
                  isSteadyScrollbar() ? 'steady' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onMouseEnter={() => states.setIsHoveredY(true)}
                onMouseLeave={() => states.setIsHoveredY(false)}
                onMouseDown={handlers.handleTrackClickY}
              >
                <div
                  ref={refs.setThumbRefY}
                  class={`custom-scrollbar-thumb-y ${states.isDraggingY() ? 'active' : ''}`}
                  onMouseDown={handlers.handleMouseDownY}
                  style={{
                    height: `${computes.thumbHeightY()}px`,
                    transform: `translateY(${computes.thumbTop()}px)`
                  }}
                />
              </div>
            </Show>

            {/* ═══ 沉浸式水平滚动条 ═══ */}
            <Show when={computes.showScrollbarX()}>
              <div
                ref={refs.setTrackRefX}
                class={`custom-scrollbar-track-x ${computes.scrollbarVisibleX() ? 'visible' : ''}`}
                onMouseEnter={() => states.setIsHoveredX(true)}
                onMouseLeave={() => states.setIsHoveredX(false)}
                onMouseDown={handlers.handleTrackClickX}
                style={{
                  right: computes.showScrollbarY() ? '14px' : '4px'
                }}
              >
                <div
                  ref={refs.setThumbRefX}
                  class={`custom-scrollbar-thumb-x ${states.isDraggingX() ? 'active' : ''}`}
                  onMouseDown={handlers.handleMouseDownX}
                  style={{
                    width: `${computes.thumbWidthX()}px`,
                    transform: `translateX(${computes.thumbLeft()}px)`
                  }}
                />
              </div>
            </Show>
          </>
        }
      >
        <div
          ref={(el) => {
            setViewportEl(el)
            refs.setViewportRef(el)
            props.viewportRef?.(el)
          }}
          data-scrollbar-viewport="true"
          onScroll={props.onScroll}
          class={`xm-scrollbar w-full flex-1 min-h-0 ${isSteadyScrollbar() ? 'xm-scrollbar-steady' : ''} ${props.contentClass || ''}`}
          style={{
            'overflow-x': overflowX(),
            'overflow-y': overflowY(),
          }}
        >
          {resolvedChildren()}
        </div>
      </Show>

      {/* 🚀 全生态智能内置 BackTop 悬浮零件 */}
      <Show when={isBackTopEnabled()}>
        <BackTop
          target={viewportEl}
          visibilityHeight={backTopConfig().visibilityHeight ?? 200}
          themeColor={backTopConfig().themeColor ?? 'var(--brand)'}
          style={{
            position: 'absolute',
            right: backTopConfig().right ?? '16px',
            ...(backTopConfig().bottom ? { bottom: backTopConfig().bottom } : {}),
            'z-index': 30,
            ...backTopConfig().style,
          }}
        />
      </Show>
    </div>
  )
}
