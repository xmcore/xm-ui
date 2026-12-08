import { omit, merge, JSX, Show } from '../utils/solidCompat';

export interface ProgressCircleProps extends JSX.HTMLAttributes<HTMLDivElement> {
  percent: number
  size?: number
  strokeWidth?: number
  status?: 'normal' | 'success' | 'exception' | 'warning'
  strokeColor?: string
  showInfo?: boolean
  children?: JSX.Element
}

export function ProgressCircle(props: ProgressCircleProps) {
  const merged = merge(
    {
      size: 80,
      strokeWidth: 6,
      status: 'normal' as const,
      showInfo: true,
      percent: 0,
    },
    props,
  )
  const others = omit(merged, 'percent', 'size', 'strokeWidth', 'status', 'strokeColor', 'showInfo', 'children', 'class')

  const pct = () => Math.max(0, Math.min(100, merged.percent))
  const r = () => (merged.size - merged.strokeWidth) / 2
  const c = () => 2 * Math.PI * r()
  const offset = () => c() - (pct() / 100) * c()

  const textColors = {
    normal: 'text-[var(--brand)]',
    success: 'text-green-500',
    exception: 'text-red-500',
    warning: 'text-[#FF9800]',
  }

  const strokeColors = {
    normal: 'stroke-[var(--brand)]',
    success: 'stroke-green-500',
    exception: 'stroke-red-500',
    warning: 'stroke-[#FF9800]',
  }

  return (
    <div
      class={`relative flex items-center justify-center ${merged.class || ''}`}
      style={{ width: `${merged.size}px`, height: `${merged.size}px` }}
      {...others}
    >
      <svg
        class="w-full h-full -rotate-90 transform"
        viewBox={`0 0 ${merged.size} ${merged.size}`}
      >
        {/* 背景底圈 */}
        <circle
          cx={merged.size / 2}
          cy={merged.size / 2}
          r={r()}
          fill="none"
          class="stroke-[rgba(0,0,0,0.05)]"
          stroke-width={merged.strokeWidth}
        />
        {/* 动态进度圈 */}
        <circle
          cx={merged.size / 2}
          cy={merged.size / 2}
          r={r()}
          fill="none"
          class={`${merged.strokeColor ? '' : strokeColors[merged.status]} transition-[stroke-dashoffset] duration-300 ease-out`}
          style={merged.strokeColor ? { stroke: merged.strokeColor } : undefined}
          stroke-width={merged.strokeWidth}
          stroke-linecap="round"
          stroke-dasharray={c()}
          stroke-dashoffset={offset()}
        />
      </svg>
      <Show
        when={merged.children}
        fallback={
          <Show when={merged.showInfo}>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span class={`text-base font-bold tabular-nums ${textColors[merged.status]}`}>
                {Math.round(pct())}%
              </span>
            </div>
          </Show>
        }
      >
        <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {merged.children}
        </div>
      </Show>
    </div>
  )
}
