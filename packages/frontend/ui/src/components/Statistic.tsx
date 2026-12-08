import { omit, Show, JSX } from '../utils/solidCompat';
export interface StatisticProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'title' | 'prefix'> {
  title: JSX.Element | string
  value: JSX.Element | string | number
  prefix?: JSX.Element | string
  suffix?: JSX.Element | string
  icon?: string
  iconColor?: string
  trend?: JSX.Element
  layout?: 'vertical' | 'horizontal'
}

export function Statistic(props: StatisticProps) {
  const others = omit(props, 'title', 'value', 'prefix', 'suffix', 'icon', 'iconColor', 'trend', 'layout', 'class')

  const isH = () => props.layout === 'horizontal'

  return (
    <div class={`flex ${isH() ? 'flex-row items-center justify-between' : 'flex-col justify-between'} p-4 bg-[var(--bg-elevated)] rounded-2xl border border-[var(--border)] shadow-sm ${props.class || ''}`} {...others}>
      
      <div class="flex flex-col flex-1 min-w-0">
        <div class="text-[13px] font-medium text-[var(--text-secondary)] line-clamp-2 leading-snug">
          {props.title}
        </div>
        <div class="flex items-baseline mt-1">
          <Show when={props.prefix}>
            <span class="text-xl font-bold text-[var(--text-primary)] mr-1">{props.prefix}</span>
          </Show>
          <span class="text-3xl font-black text-[var(--text-primary)] tracking-tight whitespace-nowrap">
            {props.value}
          </span>
          <Show when={props.suffix}>
            <span class="text-[13px] font-semibold text-[var(--text-secondary)] ml-1.5 shrink-0 block">{props.suffix}</span>
          </Show>
        </div>
        <Show when={props.trend}>
          <div class="mt-1.5 text-[13px]">
            {props.trend}
          </div>
        </Show>
      </div>

      <Show when={props.icon}>
        <div class={`flex-shrink-0 flex items-center justify-center w-[48px] h-[48px] rounded-2xl ${isH() ? 'ml-3' : 'mt-4'} ${props.iconColor ? props.iconColor : 'bg-[rgba(0,0,0,0.05)] text-[var(--text-primary)] '}`}>
          <span class={`${props.icon} text-[24px]`} />
        </div>
      </Show>

    </div>
  )
}
