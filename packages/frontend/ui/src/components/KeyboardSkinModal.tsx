import { For, type Component } from 'solid-js'
import { useMobile } from '@xmcore/utils'
import { Dialog } from './Dialog'
import { ChoiceSelectCard } from './ChoiceSelect'
import { KEYBOARD_SKINS } from './keyboardSkins'

export interface KeyboardSkinModalProps {
  open: boolean
  value: string
  onClose: () => void
  onSelect: (skinId: string) => void
}

const PREVIEW_KEYS = ['Q', 'W', 'E']

export const KeyboardSkinModal: Component<KeyboardSkinModalProps> = (props) => {
  const isMobile = useMobile()

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="选择键盘皮肤"
      width="640px"
      hideHeader={isMobile()}
      cancelText="关闭"
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <For keyed={false} each={KEYBOARD_SKINS}>
          {(skin) => (
            <ChoiceSelectCard
              layout="panel"
              selected={(props.value || 'default') === skin().id}
              onClick={() => {
                props.onSelect(skin().id)
                props.onClose()
              }}
            >
              <div class="flex flex-col gap-2 w-full">
                <div
                  class="rounded-lg p-2 flex items-center justify-between gap-1.5"
                  style={{
                    background: skin().style.bg,
                    border: `1px solid ${skin().style.border}`,
                    'font-family': skin().style.fontFamily || 'inherit',
                  }}
                >
                  <div class="flex items-center gap-1">
                    <For keyed={false} each={PREVIEW_KEYS}>
                      {(k) => (
                        <span
                          class="w-6 h-6 flex items-center justify-center text-[10px] font-semibold"
                          style={{
                            background: skin().style.keyBg,
                            color: skin().style.keyText,
                            border: skin().style.keyBorder || 'none',
                            'border-radius': skin().style.keyRadius || '6px',
                            'box-shadow': skin().style.keyShadow || 'none',
                          }}
                        >
                          {k()}
                        </span>
                      )}
                    </For>
                  </div>
                  <span
                    class="px-2 h-6 flex items-center justify-center text-[10px] font-bold text-white"
                    style={{
                      background: skin().style.primary,
                      'border-radius': skin().style.keyRadius || '6px',
                    }}
                  >
                    确认
                  </span>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-gray-800 truncate">{skin().name}</span>
                  <span class="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 shrink-0">
                    {skin().badge}
                  </span>
                </div>
                <p class="text-[11px] text-gray-500 leading-snug line-clamp-1">{skin().tagline}</p>
              </div>
            </ChoiceSelectCard>
          )}
        </For>
      </div>
    </Dialog>
  )
}
