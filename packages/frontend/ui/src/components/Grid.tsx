import { createContext, useContext, omit, JSX, merge } from '../utils/solidCompat';
/**
 * Grid — 24 栅格布局系统组件
 *
 * 包含 Row 和 Col 组件，支持基于 Flexbox 的栅格系统，支持自适应 Gutter 间距及 24 等分列宽。
 */

export interface RowProps {
  align?: 'top' | 'middle' | 'bottom' | 'stretch'
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between' | 'space-evenly'
  gutter?: number | [number, number]
  wrap?: boolean
  class?: string
  style?: JSX.CSSProperties | string
  children?: JSX.Element
}

export interface ColProps {
  span?: number
  offset?: number
  flex?: string | number
  class?: string
  style?: JSX.CSSProperties | string
  children?: JSX.Element
}

const RowContext = createContext<{ gutter: () => number | [number, number] }>({ gutter: () => 0 })

export function Row(props: RowProps) {
  const merged = merge({ justify: 'start', align: 'top', gutter: 0, wrap: true }, props)
  const others = omit(merged, 'justify', 'align', 'gutter', 'wrap', 'class', 'style', 'children')

  const getGutter = () => merged.gutter

  const rowStyle = () => {
    const gutter = getGutter()
    const horizontalGutter = Array.isArray(gutter) ? gutter[0] : gutter
    const verticalGutter = Array.isArray(gutter) ? gutter[1] : 0

    const style: JSX.CSSProperties = {
      display: 'flex',
      'flex-flow': merged.wrap ? 'row wrap' : 'row nowrap',
      'justify-content': merged.justify === 'start' ? 'flex-start' :
                        merged.justify === 'end' ? 'flex-end' :
                        merged.justify === 'center' ? 'center' :
                        merged.justify === 'space-around' ? 'space-around' :
                        merged.justify === 'space-between' ? 'space-between' : 'space-evenly',
      'align-items': merged.align === 'top' ? 'flex-start' :
                     merged.align === 'middle' ? 'center' :
                     merged.align === 'bottom' ? 'flex-end' : 'stretch',
    }

    if (horizontalGutter > 0) {
      style['margin-left'] = `-${horizontalGutter / 2}px`
      style['margin-right'] = `-${horizontalGutter / 2}px`
    }
    if (verticalGutter > 0) {
      style['margin-top'] = `-${verticalGutter / 2}px`
      style['margin-bottom'] = `-${verticalGutter / 2}px`
    }

    return style
  }

  return (
    <RowContext value={{ gutter: getGutter }}>
      <div 
        style={rowStyle()} 
        class={`xm-row w-full ${merged.class || ''}`} 
        {...others}
      >
        {merged.children}
      </div>
    </RowContext>
  )
}

export function Col(props: ColProps) {
  const merged = merge({ span: 24 }, props)
  const others = omit(merged, 'span', 'offset', 'flex', 'class', 'style', 'children')
  
  const ctx = useContext(RowContext)

  const colStyle = () => {
    const gutter = ctx.gutter()
    const horizontalGutter = Array.isArray(gutter) ? gutter[0] : gutter
    const verticalGutter = Array.isArray(gutter) ? gutter[1] : 0

    const style: JSX.CSSProperties = {}

    if (horizontalGutter > 0) {
      style['padding-left'] = `${horizontalGutter / 2}px`
      style['padding-right'] = `${horizontalGutter / 2}px`
    }
    if (verticalGutter > 0) {
      style['padding-top'] = `${verticalGutter / 2}px`
      style['padding-bottom'] = `${verticalGutter / 2}px`
    }

    if (merged.flex) {
      style['flex'] = typeof merged.flex === 'number' ? `${merged.flex} ${merged.flex} auto` : merged.flex
    } else {
      const percentage = (merged.span / 24) * 100
      style['flex'] = `0 0 ${percentage}%`
      style['max-width'] = `${percentage}%`
      style['width'] = `${percentage}%`
    }

    if (merged.offset) {
      style['margin-left'] = `${(merged.offset / 24) * 100}%`
    }

    return style
  }

  return (
    <div 
      style={colStyle()} 
      class={`xm-col box-border transition-all duration-300 ${merged.class || ''}`}
      {...others}
    >
      {merged.children}
    </div>
  )
}

export interface GridLayoutProps {
  /** 等宽列数，默认 3 */
  columns?: number
  /** 网格间距（px），默认 16 */
  gap?: number
  class?: string
  style?: JSX.CSSProperties | string
  children?: JSX.Element
}

export interface GridItemProps {
  /** 横向跨越列数 */
  colSpan?: number
  class?: string
  style?: JSX.CSSProperties | string
  children?: JSX.Element
}

/** CSS Grid 等宽栅格容器（避免与 Canvas-UI 3D 特效 Grid 重名） */
export function GridLayout(props: GridLayoutProps) {
  const cols = () => Math.max(1, Number(props.columns) || 3)
  const gap = () => Math.max(0, Number(props.gap ?? 16))

  return (
    <div
      class={`xm-grid-layout w-full grid ${props.class || ''}`}
      style={{
        'grid-template-columns': `repeat(${cols()}, minmax(0, 1fr))`,
        gap: `${gap()}px`,
        ...(typeof props.style === 'object' ? props.style : {}),
      }}
    >
      {props.children}
    </div>
  )
}

export function GridItem(props: GridItemProps) {
  const span = () => Math.max(1, Number(props.colSpan) || 1)
  return (
    <div
      class={`xm-grid-item min-w-0 ${props.class || ''}`}
      style={{
        ...(span() > 1 ? { 'grid-column': `span ${span()} / span ${span()}` } : {}),
        ...(typeof props.style === 'object' ? props.style : {}),
      }}
    >
      {props.children}
    </div>
  )
}
