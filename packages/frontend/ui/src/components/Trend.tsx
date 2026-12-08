import { omit, JSX } from '../utils/solidCompat';
export interface TrendProps extends JSX.HTMLAttributes<HTMLDivElement> {
  type: 'up' | 'down'
  value: number | string | JSX.Element
  suffix?: string
  /** brand: 正向趋势跟随产品主题色 var(--brand)（默认）；semantic: 传统绿涨红跌 */
  variant?: 'brand' | 'semantic'
}

export function Trend(props: TrendProps) {
  const others = omit(props, 'type', 'value', 'suffix', 'variant', 'class')
  const upClass = () => (props.variant === 'semantic' ? 'text-green-500' : 'text-[var(--brand)]')

  return (
    <div
      class={`inline-flex items-center gap-1 font-semibold ${
        props.type === 'up' ? upClass() : 'text-rose-500'
      } ${props.class || ''}`}
      {...others}
    >
      <span class={props.type === 'up' ? 'i-carbon-arrow-up' : 'i-carbon-arrow-down'} />
      <span>{props.value}{props.suffix}</span>
    </div>
  )
}
