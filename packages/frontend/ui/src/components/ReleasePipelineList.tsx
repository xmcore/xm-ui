/**
 * ReleasePipelineList — 通用多端构建与渠道发布流水线卡片列表
 *
 * 适用于应用上架发布流水线、CI/CD 构建进度、签名与渠道分发记录展示。
 * 严格遵循 SolidJS 2.0 `<For keyed={false}>` 规范与 `@xmcore/ui` 原子组件体系。
 */
import { For, Show } from '@solidjs/web'
import { Empty } from './Empty'
import { IconButton } from './IconButton'
import { Tag } from './Tag'

export interface ReleasePipelineItem {
  id: string
  projectName: string
  channel: string
  versionTag: string
  stage: 'queued' | 'building' | 'completed' | 'failed'
  durationSec?: number
  createdAt: string
}

export interface ReleasePipelineListProps {
  items: ReleasePipelineItem[]
  onDelete?: (id: string) => void
}

const STAGE_META: Record<
  ReleasePipelineItem['stage'],
  { label: string; type: 'default' | 'brand' | 'success' | 'danger' }
> = {
  queued: { label: '排队中', type: 'default' },
  building: { label: '打包分发中', type: 'brand' },
  completed: { label: '已发布', type: 'success' },
  failed: { label: '失败', type: 'danger' },
}

export function ReleasePipelineList(props: ReleasePipelineListProps) {
  return (
    <Show
      when={props.items.length > 0}
      fallback={
        <Empty
          icon="i-carbon-cloud-upload"
          title="暂无云端发布流水线记录"
          description="创建渠道分发流水线后，将在多端自动漫游构建与发布状态"
        />
      }
    >
      <div class="space-y-2.5">
        <For each={props.items} keyed={false}>
          {(p) => {
            const item = p()
            const meta = STAGE_META[item.stage] ?? STAGE_META.completed
            return (
              <div class="p-3.5 rounded-xl bg-white border border-gray-200 flex items-center justify-between gap-3">
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-semibold text-gray-900 truncate">{item.projectName}</span>
                    <Tag type="brand" size="sm">{item.channel}</Tag>
                    <Tag type={meta.type} size="sm">{meta.label}</Tag>
                  </div>
                  <div class="text-xs text-gray-500 mt-1">
                    版本 v{item.versionTag} · {item.createdAt}
                    <Show when={item.durationSec !== undefined}> · 耗时 {item.durationSec}s</Show>
                  </div>
                </div>
                <Show when={props.onDelete}>
                  <IconButton
                    size="sm"
                    icon="i-carbon-trash-can"
                    title="删除流水线记录"
                    confirmTitle="确定删除此发布流水线记录？"
                    confirmOkVariant="danger"
                    onConfirm={() => props.onDelete?.(item.id)}
                  />
                </Show>
              </div>
            )
          }}
        </For>
      </div>
    </Show>
  )
}
