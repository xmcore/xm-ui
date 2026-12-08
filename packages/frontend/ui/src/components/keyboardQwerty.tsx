import { createMemo, For, type JSX } from '../utils/solidCompat'
import { BackspaceIcon, ShiftIcon } from './KeyboardIcons'
import {
  QWERTY_NORMAL_ROWS,
  QWERTY_SYMBOL_ROWS,
  QWERTY_MORE_ROWS,
} from './KeyboardLayouts'

export interface QwertyLayoutProps {
  altLayout: 'normal' | 'symbol' | 'more'
  isUpper: boolean
  enterText: string
  handleKeyClick: (key: string, e?: MouseEvent) => void
  getKeyClass: (key: string, disabled?: boolean) => string
  getKeyStyle: (key: string) => JSX.CSSProperties | undefined
}

export function QwertyLayout(props: QwertyLayoutProps) {
  const rows = () =>
    props.altLayout === 'normal'
      ? QWERTY_NORMAL_ROWS
      : props.altLayout === 'symbol'
      ? QWERTY_SYMBOL_ROWS
      : QWERTY_MORE_ROWS

  const getLabel = (key: string) => {
    if (key === 'SHIFT') return <ShiftIcon isUpper={props.isUpper} />
    if (key === 'BACKSPACE') return <BackspaceIcon />
    if (key === 'SPACE') return <span class="text-xs uppercase tracking-widest opacity-60">Space</span>
    if (key === 'ENTER') return <span class="tracking-wide">{props.enterText}</span>
    if (key === 'SWITCH_SYMBOL') return <span class="text-xs">.?123</span>
    if (key === 'SWITCH_MORE') return <span class="text-xs">#+=</span>
    if (key === 'SWITCH_ABC') return <span class="text-xs">ABC</span>
    return props.isUpper ? key.toUpperCase() : key
  }

  return (
    <div class="flex flex-col gap-2">
      <For keyed={false} each={rows()}>
        {(row) => (
          <div class="flex justify-center gap-1.5 w-full">
            <For keyed={false} each={row()}>
              {(key) => {
                const flexBasis = createMemo(() => {
                  const k = key()
                  if (k === 'SPACE') return '5'
                  if (k === 'ENTER') return '2.5'
                  if (
                    k === 'SHIFT' ||
                    k === 'BACKSPACE' ||
                    k === 'SWITCH_SYMBOL' ||
                    k === 'SWITCH_ABC' ||
                    k === 'SWITCH_MORE'
                  ) {
                    return '1.5'
                  }
                  return '1'
                })

                return (
                  <button
                    type="button"
                    onClick={(e) => {
                      const k = key()
                      const isSpecial = [
                        'SHIFT',
                        'BACKSPACE',
                        'ENTER',
                        'CLEAR',
                        'SPACE',
                        'SWITCH_SYMBOL',
                        'SWITCH_ABC',
                        'SWITCH_MORE',
                      ].includes(k)
                      props.handleKeyClick(props.isUpper && !isSpecial ? k.toUpperCase() : k, e)
                    }}
                    class={props.getKeyClass(key())}
                    style={{
                      ...props.getKeyStyle(key()),
                      'flex-grow': flexBasis(),
                      'flex-basis': '0',
                    }}
                  >
                    {getLabel(key())}
                  </button>
                )
              }}
            </For>
          </div>
        )}
      </For>
    </div>
  )
}
