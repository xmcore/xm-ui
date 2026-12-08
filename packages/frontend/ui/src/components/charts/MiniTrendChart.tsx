import { JSX, Show } from '../../utils/solidCompat';
export interface MiniTrendChartProps extends JSX.HTMLAttributes<SVGSVGElement> {
  /** 数据数组 */
  data?: number[]
  /** 线条颜色 (支持 CSS 颜色，如 '#3b82f6', 'var(--brand)') */
  color?: string
  /** 线条宽度 */
  strokeWidth?: number | string
}

/**
 * 迷你折线趋势图 (SVG 数据驱动)
 * 适用于数据卡片内的微缩趋势展示
 */
export function MiniTrendChart(props: MiniTrendChartProps) {
  const data = () => props.data || []
  const color = () => props.color || 'var(--brand, #3d73f5)'
  const strokeWidth = () => props.strokeWidth || 6

  const points = () => {
    const d = data()
    if (!d.length) return ''
    // 获取最大值，保证留出上部 padding
    const max = Math.max(...d, 5)
    return d.map((v, i) => {
      // x: 0 到 100
      const x = (i / (d.length - 1)) * 100
      // y: SVG 坐标系从上到下，10 是 top padding，90 是 bottom padding
      // v=max 时 y=10 (最高)，v=0 时 y=90 (最低)
      const y = 90 - (v / max) * 80
      return `${x},${y}`
    }).join(' ')
  }

  return (
    <svg 
      viewBox="0 0 100 100" 
      preserveAspectRatio="none" 
      class={`w-full h-full ${props.class || ''}`}
      {...props}
    >
      <Show when={data().length > 0}>
        <polyline 
          fill="none" 
          stroke={color()} 
          stroke-width={strokeWidth()} 
          points={points()} 
          stroke-linejoin="round" 
          stroke-linecap="round" 
        />
      </Show>
    </svg>
  )
}
