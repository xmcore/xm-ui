import { Component, For } from 'solid-js'

export interface PresetItem {
  id: string
  name: string
  description: string
  category: 'social' | 'cinema' | 'audio' | 'compress' | 'custom'
  containerFormat: string
  videoCodec: string
  audioCodec: string
  crf: number
  badge?: string
}

export interface FormatPresetMatrixProps {
  presets: PresetItem[]
  selectedId: string
  onSelect: (preset: PresetItem) => void
}

export const FormatPresetMatrix: Component<FormatPresetMatrixProps> = (props) => {
  return (
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
      <For keyed={false} each={props.presets}>
        {(preset) => {
          const isSelected = () => props.selectedId === preset().id
          return (
            <div
              onClick={() => props.onSelect(preset)}
              class={[
                'relative p-3 rounded-xl border transition-all cursor-pointer select-none text-left flex flex-col justify-between',
                isSelected()
                  ? 'bg-[var(--brand-10)] border-[var(--brand)] shadow-sm ring-1 ring-inset ring-[var(--brand)]'
                  : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-[rgba(249,250,251,0.6)]',
              ].join(' ')}
            >
              <div>
                <div class="flex items-center justify-between gap-1.5 mb-1">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span
                      class={[
                        'text-xs font-bold font-mono px-1.5 py-0.5 rounded uppercase',
                        isSelected()
                          ? 'bg-[var(--brand)] text-white'
                          : 'bg-gray-100 text-gray-700',
                      ].join(' ')}
                    >
                      {preset().containerFormat}
                    </span>
                    <span class="text-xs font-bold text-gray-800 truncate">{preset().name}</span>
                  </div>
                  {preset().badge && (
                    <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-50 text-amber-600 border border-[rgba(253,230,138,0.6)] font-medium">
                      {preset().badge}
                    </span>
                  )}
                </div>
                <p class="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                  {preset().description}
                </p>
              </div>

              <div class="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-mono">
                <span>编码: {preset().videoCodec.toUpperCase()}</span>
                {preset().crf > 0 ? <span>CRF: {preset().crf}</span> : <span>无损</span>}
              </div>
            </div>
          )
        }}
      </For>
    </div>
  )
}
