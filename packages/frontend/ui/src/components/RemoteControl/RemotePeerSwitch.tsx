/**
 * 会话中切换最近连接过的被控设备。表单放进 Dialog，窄屏只留图标。
 */
import { createSignal, For, Show } from 'solid-js'
import { useMobile } from '@xmcore/utils'
import { Button } from '../Button'
import { Dialog } from '../Dialog'
import { IconButton } from '../IconButton'

export interface RemotePeerItem {
  id: string
  label: string
  hint?: string
}

export function RemotePeerSwitch(props: {
  peers?: RemotePeerItem[]
  activePeerId?: string
  onSelectPeer?: (id: string) => void
  dense?: boolean
}) {
  const isMobile = useMobile()
  const [open, setOpen] = createSignal(false)
  const list = () => props.peers || []

  return (
    <Show when={props.onSelectPeer}>
      <IconButton
        size="sm"
        variant="ghost"
        class={props.dense ? '!h-7 !w-7' : '!h-11 !w-11'}
        icon="i-carbon-devices"
        iconSize={props.dense ? 'w-3.5 h-3.5 text-xs' : 'w-5 h-5 text-xl'}
        tooltip="切换被控"
        tooltipPlacement="top"
        onClick={() => setOpen(true)}
      />
      <Dialog
        open={open()}
        onClose={() => setOpen(false)}
        title="切换被控设备"
        hideHeader={isMobile()}
        width="640px"
        solidBg
        noMaskBlur
        cancelText="关闭"
      >
        <Show when={isMobile()}>
          <h3 class="text-sm font-bold text-slate-900 mb-2">切换被控设备</h3>
        </Show>
        <p class="text-xs text-slate-500 mb-3">点一台最近连接过的设备，当前画面会切过去。</p>
        <Show
          when={list().length > 0}
          fallback={<p class="text-xs text-slate-400">还没有可切换的设备。先在主页连过一台，下次就能在这里点选。</p>}
        >
          <div class="grid grid-cols-2 gap-2">
            <For keyed={false} each={list()}>
              {(peer) => (
                <Button
                  size="sm"
                  variant={props.activePeerId === peer().id ? 'primary' : 'outline'}
                  class="!h-12 !justify-start text-left"
                  onClick={() => {
                    props.onSelectPeer?.(peer().id)
                    setOpen(false)
                  }}
                >
                  <span class="flex flex-col items-start min-w-0">
                    <span class="text-xs font-semibold truncate max-w-full">{peer().label}</span>
                    <Show when={peer().hint}>
                      <span class="text-[10px] opacity-70 font-mono">{peer().hint}</span>
                    </Show>
                  </span>
                </Button>
              )}
            </For>
          </div>
        </Show>
      </Dialog>
    </Show>
  )
}
