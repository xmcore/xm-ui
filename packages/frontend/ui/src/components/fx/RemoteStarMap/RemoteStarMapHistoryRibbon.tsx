/**
 * 深空主屏 — 最近连接星轨（轻量卡片，非 Three 实体，与底栏风格一致）
 */
import { For, Show } from 'solid-js'
import { IconButton } from '../../IconButton'

export interface RemoteHistoryOrbitItem {
  publicId: string
  label: string
  notes?: string
  lastUsedAt?: string
}

export interface RemoteStarMapHistoryRibbonProps {
  items: RemoteHistoryOrbitItem[]
  onSelect: (publicId: string) => void
  onEdit?: (publicId: string) => void
  onDelete?: (publicId: string) => void
}

function shortTime(iso?: string) {
  if (!iso) return ''
  try {
    const d = new Date(iso)
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  } catch {
    return ''
  }
}

export function RemoteStarMapHistoryRibbon(props: RemoteStarMapHistoryRibbonProps) {
  return (
    <Show when={props.items.length > 0}>
      <div class="w-full min-w-0 mb-2 pointer-events-auto">
        <div class="flex items-center gap-2 mb-1.5 px-0.5">
          <span class="i-carbon-star-filled text-[10px] text-[rgba(196,181,253,0.85)]" />
          <span class="text-[10px] font-semibold tracking-wide text-[rgba(255,255,255,0.55)]">最近连过</span>
        </div>
        <div class="flex gap-2 overflow-x-auto pb-1 xm-scrollbar max-w-full">
          <For keyed={false} each={props.items.slice(0, 12)}>
            {(item) => (
              <div
                class="group shrink-0 flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-xl border border-[rgba(255,255,255,0.12)] bg-[rgba(10,8,22,0.55)] hover:border-[rgba(196,181,253,0.45)] transition-colors cursor-pointer"
                onClick={() => props.onSelect(item.publicId)}
                title="点击填入对方设备号"
              >
                <div class="flex flex-col min-w-0 max-w-[140px]">
                  <span class="text-[11px] font-semibold text-white truncate">{item.label || item.publicId}</span>
                  <span class="text-[9px] font-mono text-[rgba(196,181,253,0.9)]">{item.publicId}</span>
                  <Show when={item.notes}>
                    <span class="text-[9px] text-[rgba(255,255,255,0.45)] truncate">{item.notes}</span>
                  </Show>
                </div>
                <Show when={shortTime(item.lastUsedAt)}>
                  <span class="text-[8px] text-[rgba(255,255,255,0.35)] hidden sm:inline">{shortTime(item.lastUsedAt)}</span>
                </Show>
                <Show when={props.onEdit}>
                  <IconButton
                    size="xs"
                    glass
                    icon="i-carbon-edit"
                    title="备注"
                    class="!opacity-60 group-hover:!opacity-100"
                    onClick={(e) => {
                      e.stopPropagation()
                      props.onEdit?.(item.publicId)
                    }}
                  />
                </Show>
                <Show when={props.onDelete}>
                  <IconButton
                    size="xs"
                    glass
                    icon="i-carbon-trash-can"
                    title="删除"
                    confirmTitle="删除这条连接记录？"
                    confirmOkVariant="danger"
                    class="!opacity-50 group-hover:!opacity-100"
                    onConfirm={(e) => {
                      e?.stopPropagation()
                      props.onDelete?.(item.publicId)
                    }}
                  />
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </Show>
  )
}
