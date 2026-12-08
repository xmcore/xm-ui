import { onCleanup, createSignal, type JSX, type ParentProps, onSettled, Show } from '../utils/solidCompat';
/**
 * SplitPane -- 可拖拽分栏布局零件
 *
 * 支持水平/垂直分栏, 用户可拖拽分割线调整两侧比例。
 * 用途: 邮箱三栏布局 (文件夹|邮件列表|阅读面板)。
 */

export interface SplitPaneProps {
  /** 分割方向: horizontal=左右 | vertical=上下 */
  direction?: 'horizontal' | 'vertical'
  /** 初始分割位置 (像素) */
  initialSize?: number
  /** 最小尺寸 (像素) */
  minSize?: number
  /** 最大尺寸 (像素) */
  maxSize?: number
  /** 第一个面板内容 */
  first: JSX.Element
  /** 第二个面板内容 */
  second: JSX.Element
  /** 分割线宽度 (像素) */
  gutterSize?: number
  /** 分割位置变化回调 */
  onResize?: (size: number) => void
  /** 自定义类名 */
  class?: string
  /** 是否可拖拽调整分割位置，false 时固定为 initialSize 且隐藏分割条 */
  resizable?: boolean
}

export function SplitPane(props: SplitPaneProps) {
  const direction = () => props.direction ?? 'horizontal'
  const resizable = () => props.resizable !== false
  const gutterSize = () => props.gutterSize ?? 4
  const minSize = () => props.minSize ?? 100
  const maxSize = () => props.maxSize ?? Infinity

  const [size, setSize] = createSignal(props.initialSize ?? 240)
  const [isDragging, setIsDragging] = createSignal(false)

  let containerRef: HTMLDivElement | undefined

  const isHorizontal = () => direction() === 'horizontal'

  const handleMouseDown = (e: MouseEvent) => {
    if (!resizable()) return
    e.preventDefault()
    setIsDragging(true)

    const startPos = isHorizontal() ? e.clientX : e.clientY
    const startSize = size()

    const handleMouseMove = (e: MouseEvent) => {
      const currentPos = isHorizontal() ? e.clientX : e.clientY
      const delta = currentPos - startPos
      const newSize = Math.max(minSize(), Math.min(maxSize(), startSize + delta))
      setSize(newSize)
      props.onResize?.(newSize)
    }

    const handleMouseUp = () => {
      setIsDragging(false)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
    document.body.style.cursor = isHorizontal() ? 'col-resize' : 'row-resize'
    document.body.style.userSelect = 'none'
  }

  const firstSize = () => (resizable() ? size() : (props.initialSize ?? 240))

  return (
    <div
      ref={containerRef}
      class={`xm-split-pane ${props.class ?? ''}`}
      style={{
        display: 'flex',
        'flex-direction': isHorizontal() ? 'row' : 'column',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* 第一面板 */}
      <div
        class="xm-split-first"
        style={{
          width: isHorizontal() ? `${firstSize()}px` : '100%',
          height: isHorizontal() ? '100%' : `${firstSize()}px`,
          'min-width': isHorizontal() && resizable() ? `${minSize()}px` : undefined,
          'min-height': !isHorizontal() && resizable() ? `${minSize()}px` : undefined,
          'flex-shrink': '0',
          overflow: 'hidden',
          'pointer-events': isDragging() ? 'none' : 'auto'
        }}
      >
        {props.first}
      </div>

      {/* 分割线 (可拖拽) */}
      <Show when={resizable()}>
        <div
          class="xm-split-gutter pywebview-no-drag"
          onMouseDown={handleMouseDown}
          style={{
            [isHorizontal() ? 'width' : 'height']: `${gutterSize()}px`,
            'flex-shrink': '0',
            cursor: isHorizontal() ? 'col-resize' : 'row-resize',
            background: isDragging()
              ? 'var(--product-brand-primary, #6C63FF)'
              : 'var(--border, #e5e7eb)',
            transition: isDragging() ? 'none' : 'background 0.15s',
            'z-index': '2',
          }}
          onMouseEnter={(e) => {
            if (!isDragging()) {
              (e.currentTarget as HTMLElement).style.background = 'var(--product-brand-primary-light, #8B83FF)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isDragging()) {
              (e.currentTarget as HTMLElement).style.background = 'var(--border, #e5e7eb)'
            }
          }}
        />
      </Show>

      {/* 第二面板 */}
      <div
        class="xm-split-second"
        style={{
          flex: '1',
          'min-width': '0',
          'min-height': '0',
          overflow: 'hidden',
          'pointer-events': isDragging() ? 'none' : 'auto'
        }}
      >
        {props.second}
      </div>
    </div>
  )
}
