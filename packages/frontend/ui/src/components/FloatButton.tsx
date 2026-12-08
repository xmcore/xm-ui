import { omit, Show, JSX } from '../utils/solidCompat';
export interface FloatButtonProps extends JSX.HTMLAttributes<HTMLDivElement> {
  type?: 'default' | 'primary'
  icon?: string | JSX.Element
  shape?: 'circle' | 'square'
  tooltip?: string
  description?: string
  badge?: number | string
  loading?: boolean
  disabled?: boolean
  onClick?: (e: MouseEvent) => void
}

export const FloatButton = (props: FloatButtonProps) => {
  const rest = omit(props, 'type', 'icon', 'shape', 'tooltip', 'description', 'badge', 'loading', 'disabled', 'onClick', 'class', 'style')

  const type = () => props.type || 'primary'
  const shape = () => props.shape || 'circle'

  const baseClass = () => {
    let cls = 'relative flex items-center justify-center cursor-pointer shadow-lg transition-transform hover:scale-105 active:scale-95 z-50 '
    
    // Type styles
    if (type() === 'primary') {
      cls += 'bg-[var(--brand)] text-white hover:brightness-110 '
    } else {
      cls += 'bg-[var(--bg-panel)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--bg-card)] '
    }

    // Shape styles
    if (shape() === 'circle') {
      cls += 'rounded-full w-12 h-12 '
    } else {
      cls += 'rounded-xl w-12 h-12 '
    }

    // Disabled
    if (props.disabled || props.loading) {
      cls += 'opacity-60 pointer-events-none '
    }

    if (props.class) {
      cls += props.class
    }
    
    return cls
  }

  return (
    <div
      class={baseClass()}
      onClick={(e) => {
        if (!props.disabled && !props.loading && props.onClick) {
          props.onClick(e)
        }
      }}
      title={props.tooltip}
      style={props.style}
      {...rest}
    >
      <Show when={props.loading}>
        <span class="i-carbon-circle-dash animate-spin text-xl absolute" />
      </Show>
      
      <div class={`flex flex-col items-center justify-center ${props.loading ? 'opacity-0' : 'opacity-100'}`}>
        <Show when={props.icon}>
          {typeof props.icon === 'string' ? <span class={`${props.icon} text-xl`} /> : props.icon}
        </Show>
        <Show when={props.description}>
          <span class="text-[9px] mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis max-w-full px-1">{props.description}</span>
        </Show>
      </div>

      <Show when={props.badge !== undefined}>
        <div class="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 min-w-[16px] h-4 rounded-full flex items-center justify-center shadow-sm z-10">
          {props.badge}
        </div>
      </Show>
    </div>
  )
}
