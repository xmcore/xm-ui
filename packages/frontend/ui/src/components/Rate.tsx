import { createEffect, omit, createMemo, For, Show, createSignal } from '../utils/solidCompat';
export interface RateProps {
  count?: number
  value?: number
  defaultValue?: number
  allowHalf?: boolean
  disabled?: boolean
  tooltips?: string[]
  onChange?: (value: number) => void
  character?: string | ((value: number) => string)
  class?: string
}

export function Rate(props: RateProps) {

  const count = () => props.count ?? 5
  const [internalValue, setInternalValue] = createSignal(props.defaultValue ?? 0)
  const value = createMemo(() => (props.value !== undefined ? props.value : internalValue()) ?? 0)
  const setValue = (v: number) => setInternalValue(v)
  const [hoverValue, setHoverValue] = createSignal<number | null>(null)

  const getActiveValue = () => {
    return hoverValue() !== null ? hoverValue()! : value()
  }

  const handleMouseMove = (index: number, e: MouseEvent) => {
    if (props.disabled) return
    const rect = e.currentTarget.getBoundingClientRect()
    const isLeft = e.clientX - rect.left < rect.width / 2

    if (props.allowHalf && isLeft) {
      setHoverValue(index + 0.5)
    } else {
      setHoverValue(index + 1)
    }
  }

  const handleMouseLeave = () => {
    if (props.disabled) return
    setHoverValue(null)
  }

  const handleClick = (index: number, e: MouseEvent) => {
    if (props.disabled) return
    const rect = e.currentTarget.getBoundingClientRect()
    const isLeft = e.clientX - rect.left < rect.width / 2
    
    const clickVal = props.allowHalf && isLeft ? index + 0.5 : index + 1
    
    // 如果点击的是当前值，重置为 0 (类似取消选择)
    const finalVal = value() === clickVal ? 0 : clickVal
    setValue(finalVal)
    props.onChange?.(finalVal)
  }

  // 获取单个星星的渲染状态: 'full' | 'half' | 'empty'
  const getStarState = (starIndex: number) => {
    const active = getActiveValue()
    if (active >= starIndex + 1) return 'full'
    if (active >= starIndex + 0.5) return 'half'
    return 'empty'
  }

  const renderCharacter = (starIndex: number) => {
    if (typeof props.character === 'function') {
      return props.character(starIndex)
    }
    if (typeof props.character === 'string') {
      return props.character
    }
    // 默认展示碳原子星号 svg 图标
    return (
      <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 fill-current" viewBox="0 0 24 24">
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
      </svg>
    )
  }

  return (
    <div
      class={`inline-flex items-center gap-1.5 ${props.class || ''} ${props.disabled ? 'cursor-not-allowed' : ''}`}
      onMouseLeave={handleMouseLeave}
    >
      <div class="flex items-center gap-1">
        <For each={Array.from({ length: count() })} keyed={false}>
          {(_, index) => {
            const starState = createMemo(() => getStarState(index));

            return (
              <div
                class="relative transition-transform duration-200 cursor-pointer active:scale-90 select-none hover:scale-110"
                style={{
                  color: starState() !== 'empty' ? 'var(--warning, #f59e0b)' : 'var(--border, #e5e7eb)'
                }}
                onMouseMove={(e) => handleMouseMove(index, e)}
                onClick={(e) => handleClick(index, e)}
              >
                {/* 仅半星状态时，叠画左半边 */}
                <Show when={starState() === 'half'}>
                  <div
                    class="absolute left-0 top-0 w-1/2 overflow-hidden text-[var(--warning,#f59e0b)]"
                    style={{ "pointer-events": "none" }}
                  >
                    {renderCharacter(index)}
                  </div>
                </Show>
                
                {/* 完整底色字符 */}
                <div class={starState() === 'half' ? 'text-gray-200 ' : ''}>
                  {renderCharacter(index)}
                </div>
              </div>
            )
          }}
        </For>
      </div>

      {/* Tooltip 文字指示 */}
      <Show when={props.tooltips && props.tooltips[Math.ceil(getActiveValue()) - 1]}>
        <span class="text-xs text-[var(--text-secondary)] font-medium pl-1">
          {props.tooltips![Math.ceil(getActiveValue()) - 1]}
        </span>
      </Show>
    </div>
  )
}
