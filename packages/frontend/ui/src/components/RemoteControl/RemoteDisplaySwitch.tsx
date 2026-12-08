/**
 * 多屏切换：一排短标签，点一下就换被控端正在采集的屏幕。
 */
import { For, Show } from 'solid-js'
import { Button } from '../Button'

export interface RemoteDisplayItem {
  id: number
  name: string
  primary?: boolean
}

export function RemoteDisplaySwitch(props: {
  displayId?: number
  displays?: RemoteDisplayItem[]
  onDisplayChange?: (id: number) => void
  dense?: boolean
}) {
  const items = () => props.displays || []
  const short = (name: string, index: number, primary?: boolean) => {
    if (primary || index === 0) return '主屏'
    const hit = name.match(/屏幕\s*(\d+)/)
    return hit ? `屏${hit[1]}` : `屏${index + 1}`
  }

  return (
    <Show when={items().length > 1 && props.onDisplayChange}>
      <div class="flex items-center gap-1 overflow-x-auto xm-scrollbar max-w-full">
        <For keyed={false} each={items()}>
          {(d, i) => (
            <Button
              size="sm"
              variant={props.displayId === d().id ? 'primary' : 'outline'}
              class={props.dense ? '!h-7 !px-2 text-xs shrink-0' : '!h-8 !px-2 text-xs shrink-0'}
              onClick={() => props.onDisplayChange?.(d().id)}
            >
              {short(d().name, i, d().primary)}
            </Button>
          )}
        </For>
      </div>
    </Show>
  )
}
