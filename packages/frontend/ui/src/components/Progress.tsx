import { omit, merge, JSX, Show } from '../utils/solidCompat';
export interface ProgressProps extends JSX.HTMLAttributes<HTMLDivElement> {
  percent: number
  status?: 'normal' | 'success' | 'exception' | 'warning'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 是否在右侧显示百分比或不确定态占位文案 */
  showInfo?: boolean
  /**
   * 无法获知总进度时（如跨域直链下载）：轨道内穿梭动画，不根据 percent 填充。
   */
  indeterminate?: boolean
  /** 是否开启激活态流光动画（适用于运行中/已连接的定量进度条） */
  active?: boolean
  /** 不确定进度时右侧文案，默认「…」；仅当 showInfo 为 true 时显示 */
  indeterminateLabel?: string
  /**
   * default：常规页面背景；
   * inverse：主色按钮等高对比底上使用浅色轨道/填充（如商店「下载本端」按钮内）。
   */
  tone?: 'default' | 'inverse'
  infoClass?: string
}

export function Progress(props: ProgressProps) {
  const merged = merge(
    {
      status: 'normal' as const,
      size: 'md' as const,
      showInfo: true,
      tone: 'default' as const,
      percent: 0,
      indeterminate: false,
      active: false,
      indeterminateLabel: '…',
    },
    props,
  )
  const others = omit(merged, 'percent', 'status', 'size', 'showInfo', 'indeterminate', 'active', 'indeterminateLabel', 'tone', 'infoClass', 'class')

  const pct = () => Math.max(0, Math.min(100, merged.percent))

  const bgColors = {
    normal: 'bg-[var(--product-brand,var(--brand))]',
    success: 'bg-green-500',
    exception: 'bg-red-500',
    warning: 'bg-[#FF9800]',
  }

  const fillClass = () => (merged.tone === 'inverse' ? 'bg-[rgba(255,255,255,0.95)]' : bgColors[merged.status])

  const heightStyles = {
    xs: 'h-[3px]',
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  }

  const trackClass = () =>
    merged.tone === 'inverse'
      ? 'bg-[rgba(255,255,255,0.3)] border border-[rgba(255,255,255,0.25)]'
      : 'bg-[rgba(0,0,0,0.05)]  border border-[rgba(0,0,0,0.05)] '

  const infoClass = () =>
    merged.tone === 'inverse'
      ? 'text-[11px] font-600 text-[rgba(255,255,255,0.95)] tabular-nums min-w-[2.25rem] text-right'
      : (merged.infoClass || `${merged.size === 'xs' || merged.size === 'sm' ? 'text-[10px] min-w-[1.75rem]' : 'text-[13px] min-w-[2.25rem]'} font-medium text-[var(--text-secondary)] text-right tabular-nums`)

  return (
    <div class={`flex items-center w-full gap-2 ${merged.class || ''}`} {...others}>
      <style>{`
        @keyframes xm-ui-progress-shuttle {
          0% { transform: translateX(-130%); }
          100% { transform: translateX(320%); }
        }
        .xm-ui-progress-shuttle {
          animation: xm-ui-progress-shuttle 1.05s ease-in-out infinite;
        }
        @keyframes xm-ui-progress-active {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(340%); }
        }
        .xm-ui-progress-active {
          animation: xm-ui-progress-active 1.8s ease-in-out infinite;
        }
      `}</style>
      <div class={`flex-1 rounded-full overflow-hidden ${trackClass()}`}>
        <Show
          when={merged.indeterminate}
          fallback={
            <div
              class={`relative overflow-hidden ${fillClass()} ${heightStyles[merged.size]} rounded-full transition-all duration-500 ease-out`}
              style={{
                width: `${pct()}%`,
                'min-width': pct() > 0 && pct() < 8 ? '8%' : undefined,
              }}
            >
              <Show when={merged.active && pct() > 0}>
                <div class="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-[rgba(255,255,255,0.75)] to-transparent xm-ui-progress-active" />
              </Show>
            </div>
          }
        >
          <div class={`relative w-full ${heightStyles[merged.size]}`}>
            <div
              class={`absolute left-0 top-0 h-full w-[42%] rounded-full xm-ui-progress-shuttle ${fillClass()}`}
            />
          </div>
        </Show>
      </div>
      <Show when={merged.showInfo}>
        <div class={infoClass()}>
          {merged.indeterminate ? merged.indeterminateLabel : `${Math.round(pct())}%`}
        </div>
      </Show>
    </div>
  )
}
