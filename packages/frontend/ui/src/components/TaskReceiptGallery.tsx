/**
 * TaskReceiptGallery — 通用任务执行截图与水印回执核验画廊
 *
 * 适用于班级任务打卡/投票/直播截图回执、巡检照片归档、自动化执行凭证核验等场景。
 * 严格遵循 SolidJS 2.0 `<For keyed={false}>` 规范与 `@xmcore/ui` 原子组件体系。
 */
import { For, Show } from '@solidjs/web'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { Tag } from './Tag'
import { Empty } from './Empty'

export interface TaskReceiptItem {
  id: string
  taskTitle: string
  groupName?: string
  taskTypeLabel?: string
  imageUrl?: string
  watermarkText?: string
  verifyStatus: 'pending' | 'verified' | 'flagged'
  executedAt: string
  forwardedTo?: string
}

export interface TaskReceiptGalleryProps {
  items: TaskReceiptItem[]
  onVerify?: (id: string) => void
  onForward?: (item: TaskReceiptItem) => void
  onDelete?: (id: string) => void
  emptyTitle?: string
  emptyDescription?: string
}

const STATUS_META: Record<
  TaskReceiptItem['verifyStatus'],
  { label: string; type: 'success' | 'warning' | 'danger' }
> = {
  verified: { label: '已核验', type: 'success' },
  pending: { label: '待核验', type: 'warning' },
  flagged: { label: '需复核', type: 'danger' },
}

export function TaskReceiptGallery(props: TaskReceiptGalleryProps) {
  return (
    <Show
      when={props.items.length > 0}
      fallback={
        <Empty
          icon="i-carbon-image-search"
          title={props.emptyTitle ?? '暂无执行回执截图'}
          description={props.emptyDescription ?? '任务执行并生成带水印截图后，将在此集中核验与转发'}
        />
      }
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <For each={props.items} keyed={false}>
          {(item) => {
            const current = item()
            const meta = STATUS_META[current.verifyStatus] ?? STATUS_META.pending
            return (
              <div class="rounded-xl bg-white border border-gray-200 overflow-hidden flex flex-col shadow-xs hover:border-[var(--brand)] transition-colors">
                <div class="relative aspect-video bg-gray-50 border-b border-gray-100 flex items-center justify-center overflow-hidden">
                  <Show
                    when={current.imageUrl}
                    fallback={
                      <div class="flex flex-col items-center gap-1.5 text-gray-400">
                        <span class="i-carbon-screen text-2xl" />
                        <span class="text-xs">自动截图凭证已归档</span>
                      </div>
                    }
                  >
                    <img
                      src={current.imageUrl}
                      alt={current.taskTitle}
                      class="w-full h-full object-cover"
                    />
                  </Show>
                  <Show when={current.watermarkText}>
                    <div class="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[rgba(17,24,39,0.75)] text-white text-[11px] font-medium max-w-[85%] truncate">
                      {current.watermarkText}
                    </div>
                  </Show>
                  <div class="absolute top-2 left-2">
                    <Tag type={meta.type} size="sm">
                      {meta.label}
                    </Tag>
                  </div>
                </div>

                <div class="p-3.5 flex-1 flex flex-col gap-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <div class="text-sm font-semibold text-gray-900 truncate">
                        {current.taskTitle}
                      </div>
                      <div class="text-xs text-gray-500 mt-0.5 truncate">
                        {current.groupName || '默认班级群'} · {current.executedAt}
                      </div>
                    </div>
                    <Show when={current.taskTypeLabel}>
                      <Tag type="brand" size="sm">
                        {current.taskTypeLabel}
                      </Tag>
                    </Show>
                  </div>

                  <Show when={current.forwardedTo}>
                    <div class="text-xs text-gray-500 flex items-center gap-1 truncate">
                      <span class="i-carbon-send-alt text-[var(--brand)] shrink-0" />
                      <span class="truncate">已转发至：{current.forwardedTo}</span>
                    </div>
                  </Show>

                  <div class="pt-2 mt-auto border-t border-gray-100 flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5">
                      <Show when={current.verifyStatus !== 'verified' && props.onVerify}>
                        <Button
                          size="sm"
                          variant="primary"
                          icon="i-carbon-checkmark"
                          onClick={() => props.onVerify?.(current.id)}
                        >
                          通过核验
                        </Button>
                      </Show>
                      <Show when={props.onForward}>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon="i-carbon-send"
                          onClick={() => props.onForward?.(current)}
                        >
                          转发通知
                        </Button>
                      </Show>
                    </div>
                    <Show when={props.onDelete}>
                      <IconButton
                        size="sm"
                        icon="i-carbon-trash-can"
                        title="删除回执"
                        confirmTitle="确定删除此回执凭证？"
                        confirmDescription="删除后云端归档截图记录将一并清理"
                        confirmOkVariant="danger"
                        onConfirm={() => props.onDelete?.(current.id)}
                      />
                    </Show>
                  </div>
                </div>
              </div>
            )
          }}
        </For>
      </div>
    </Show>
  )
}
