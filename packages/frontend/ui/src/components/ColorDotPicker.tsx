/**
 * ColorDotPicker.tsx — 极致精致的单行晶莹色点选择器
 * 1. 彻底去除冗余中文文字，只呈现高质感微光色点，单行自适应排布；
 * 2. 悬浮呈现精致 Tooltip 颜色说明；
 * 3. 尾部自带「自定义调色板」色点，点击可拾取任意自定义 HEX 颜色并以同款色点呈现；
 * 遵循 300 行架构红线与 @xmcore/ui 零写死零件原则。
 */
import { createSignal, createMemo, For, Show } from '../utils/solidCompat'
import { Tooltip } from './Tooltip'

export interface ColorDotItem {
  key: string
  name?: string
  colorHex: string
}

export interface ColorDotPickerProps {
  colors: ColorDotItem[]
  value?: string
  onChange?: (key: string, hex: string) => void
  allowCustom?: boolean
  class?: string
}

export function ColorDotPicker(props: ColorDotPickerProps) {
  let colorInputRef: HTMLInputElement | undefined
  const [customColor, setCustomColor] = createSignal<string>('#38bdf8')
  const [isCustomActive, setIsCustomActive] = createSignal(false)

  const activeKeyOrHex = createMemo(() => props.value || '')

  const handleSelectPreset = (item: ColorDotItem) => {
    setIsCustomActive(false)
    props.onChange?.(item.key, item.colorHex)
  }

  const handleCustomInput = (e: Event) => {
    const hex = (e.currentTarget as HTMLInputElement).value
    setCustomColor(hex)
    setIsCustomActive(true)
    props.onChange?.('custom', hex)
  }

  const handleCustomClick = () => {
    colorInputRef?.click()
  }

  return (
    <div class={`flex items-center gap-2 flex-wrap ${props.class || ''}`}>
      <For keyed={false} each={props.colors}>
        {(item) => {
          const isSelected = createMemo(() => !isCustomActive() && (activeKeyOrHex() === item().key || activeKeyOrHex() === item().colorHex))
          return (
            <Tooltip content={item().name || item().colorHex} placement="top">
              <button
                type="button"
                onClick={() => handleSelectPreset(item())}
                class={`w-6 h-6 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center relative p-0 border-0 ${
                  isSelected()
                    ? 'ring-2 ring-[var(--brand-primary,#ef4444)] ring-offset-2 ring-offset-slate-900 scale-110 shadow-md'
                    : 'opacity-85 hover:opacity-100 hover:scale-110'
                }`}
                style={{
                  background: item().colorHex,
                  'box-shadow': isSelected() ? `0 0 10px ${item().colorHex}80` : '0 2px 5px rgba(0,0,0,0.3)',
                }}
                aria-label={item().name || item().colorHex}
              >
                <Show when={isSelected()}>
                  <span class="w-1.5 h-1.5 rounded-full bg-white shadow-xs" />
                </Show>
              </button>
            </Tooltip>
          )
        }}
      </For>

      {/* 自定义颜色拾取色点 */}
      <Show when={props.allowCustom !== false}>
        <Tooltip content={isCustomActive() ? `自定义色: ${customColor()}` : '自定义调色板'} placement="top">
          <div class="relative flex items-center justify-center">
            <input
              ref={colorInputRef}
              type="color"
              value={customColor()}
              onInput={handleCustomInput}
              class="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={handleCustomClick}
              class={`w-6 h-6 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center relative p-0 border border-[rgba(255,255,255,0.2)] ${
                isCustomActive()
                  ? 'ring-2 ring-[var(--brand-primary,#ef4444)] ring-offset-2 ring-offset-slate-900 scale-110 shadow-md'
                  : 'opacity-85 hover:opacity-100 hover:scale-110'
              }`}
              style={{
                background: isCustomActive()
                  ? customColor()
                  : 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0080, #ff0000)',
                'box-shadow': isCustomActive() ? `0 0 10px ${customColor()}80` : '0 2px 5px rgba(0,0,0,0.3)',
              }}
              title="自定义调色板"
            >
              <Show when={!isCustomActive()}>
                <span class="i-carbon-add text-[10px] text-white drop-shadow-md font-bold" />
              </Show>
              <Show when={isCustomActive()}>
                <span class="w-1.5 h-1.5 rounded-full bg-white shadow-xs" />
              </Show>
            </button>
          </div>
        </Tooltip>
      </Show>
    </div>
  )
}
