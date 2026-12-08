/**
 * @xmcore/ui 微信同款标注二级属性调节面板 (调色盘、线宽、字号)
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { For, Show } from 'solid-js'
import { ScreenCaptureToolType } from './types'

export interface CaptureSubToolbarProps {
  tool: ScreenCaptureToolType
  color: string
  lineWidth: number
  fontSize: number
  selectedEmoji?: string
  onEmojiChange?: (emoji: string) => void
  onColorChange: (color: string) => void
  onLineWidthChange: (width: number) => void
  onFontSizeChange: (size: number) => void
}

const PRESET_COLORS = [
  '#eb2f96', // 粉红
  '#f5222d', // 经典红
  '#fa8c16', // 炽橙
  '#fadb14', // 亮黄
  '#52c41a', // 浅绿
  '#07c160', // 微信绿
  '#1890ff', // 科技蓝
  '#722ed1', // 典雅紫
  '#ffffff', // 纯白
  '#000000', // 纯黑
]

const LINE_WIDTHS = [
  { label: '细', value: 2, sizeClass: 'w-2 h-2' },
  { label: '中', value: 4, sizeClass: 'w-3 h-3' },
  { label: '粗', value: 8, sizeClass: 'w-4 h-4' },
]

const FONT_SIZES = [
  { label: '小', value: 14 },
  { label: '中', value: 18 },
  { label: '大', value: 24 },
]

const PRESET_EMOJIS = ['👍', '❤️', '🎯', '⭐', '💡', '❌', '✅', '🚀', '🔥', '⚠️']

export function CaptureSubToolbar(props: CaptureSubToolbarProps) {
  return (
    <div class="flex items-center gap-3 px-3 py-1.5 bg-white rounded-lg text-xs select-none">
      {/* 表情贴图选择器 */}
      <Show when={props.tool === 'emoji'}>
        <div class="flex items-center gap-1.5">
          <For each={PRESET_EMOJIS} keyed={(emo) => emo}>
            {(rawEmo) => {
              const emo = typeof rawEmo === 'function' ? (rawEmo as any)() : rawEmo
              return (
                <button
                  type="button"
                  class={`w-6 h-6 flex items-center justify-center rounded text-base hover:scale-125 transition-transform cursor-pointer ${
                    (props.selectedEmoji || '👍') === emo ? 'bg-[var(--brand-10)] ring-1 ring-inset ring-[var(--brand)]' : ''
                  }`}
                  onClick={() => props.onEmojiChange?.(emo)}
                >
                  {emo}
                </button>
              )
            }}
          </For>
        </div>
      </Show>

      {/* 颜色选择器 (非 emoji 且非 mosaic 时显示) */}
      <Show when={props.tool !== 'emoji' && props.tool !== 'mosaic'}>
        <div class="flex items-center gap-1.5">
          <For each={PRESET_COLORS} keyed={(c) => c}>
            {(rawC) => {
              const c = typeof rawC === 'function' ? (rawC as any)() : rawC
              return (
                <button
                  type="button"
                  class={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                    props.color === c ? 'scale-125 border-[rgba(0,0,0,0.6)] shadow-sm ring-2 ring-[rgba(0,0,0,0.2)]' : 'border-[rgba(0,0,0,0.1)] hover:scale-110'
                  }`}
                  style={{ 'background-color': c }}
                  onClick={() => props.onColorChange(c)}
                />
              )
            }}
          </For>
        </div>
      </Show>

      <Show when={props.tool !== 'emoji' && props.tool !== 'mosaic'}>
        <div class="w-[1px] h-4 bg-[#e5e7eb]" />
      </Show>

      {/* 线宽选择 (矩形/椭圆/画笔/箭头/马赛克) */}
      <Show when={props.tool !== 'text' && props.tool !== 'emoji'}>
        <div class="flex items-center gap-2">
          <For each={LINE_WIDTHS} keyed={(lw) => lw.value}>
            {(rawLw) => {
              const lw = typeof rawLw === 'function' ? (rawLw as any)() : rawLw
              return (
                <button
                  type="button"
                  class={`flex items-center justify-center w-6 h-6 rounded hover:bg-[#f3f4f6] transition-colors cursor-pointer ${
                    props.lineWidth === lw.value ? 'bg-[#e5e7eb]' : ''
                  }`}
                  onClick={() => props.onLineWidthChange(lw.value)}
                  title={`线宽: ${lw.label}`}
                >
                  <span
                    class={`rounded-full ${lw.sizeClass}`}
                    style={{ 'background-color': props.tool === 'mosaic' ? '#4b5563' : props.color }}
                  />
                </button>
              )
            }}
          </For>
        </div>
      </Show>

      {/* 字号选择 (文本工具) */}
      <Show when={props.tool === 'text'}>
        <div class="flex items-center gap-1">
          <For each={FONT_SIZES} keyed={(fs) => fs.value}>
            {(rawFs) => {
              const fs = typeof rawFs === 'function' ? (rawFs as any)() : rawFs
              return (
                <button
                  type="button"
                  class={`px-2 py-0.5 rounded hover:bg-[#f3f4f6] transition-colors cursor-pointer ${
                    props.fontSize === fs.value ? 'bg-[var(--brand)] text-white font-bold' : 'text-[#374151]'
                  }`}
                  onClick={() => props.onFontSizeChange(fs.value)}
                >
                  {fs.label}
                </button>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}
