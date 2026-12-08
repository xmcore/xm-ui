/**
 * ConvertPresetGrid — 通用格式转换与导出预设矩阵选择卡片组
 *
 * 适用于音视频/文档/图片格式转换、矢量拟合参数预设、导出规格预设选择等场景。
 * 严格遵循 SolidJS 2.0 `<For keyed={false}>` 规范与 `@xmcore/ui` 原子组件体系。
 */
import { For, Show } from '@solidjs/web'
import { Empty } from './Empty'
import { IconButton } from './IconButton'
import { Tag } from './Tag'

export interface ConvertPresetItem {
  id: string
  name: string
  categoryLabel: string
  targetFormat: string
  qualityLabel?: string
}

export interface ConvertPresetGridProps {
  items: ConvertPresetItem[]
  selectedId?: string
  onSelect?: (item: ConvertPresetItem) => void
  onDelete?: (id: string) => void
}

export function ConvertPresetGrid(props: ConvertPresetGridProps) {
  return (
    <Show
      when={props.items.length > 0}
      fallback={
        <Empty
          icon="i-carbon-document-convert"
          title="暂无云端转换预设"
          description="保存常用目标格式与质量参数后，可一键套用并多端漫游"
        />
      }
    >
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <For each={props.items} keyed={false}>
          {(p) => {
            const item = p()
            const active = () => props.selectedId === item.id
            return (
              <div
                onClick={() => props.onSelect?.(item)}
                class={[
                  'p-3.5 rounded-xl bg-white border transition-colors cursor-pointer flex items-start justify-between gap-2',
                  active()
                    ? 'border-[var(--brand)] bg-[var(--brand-10)]'
                    : 'border-gray-200 hover:border-[var(--brand)]',
                ]}
              >
                <div class="min-w-0">
                  <div class="text-sm font-semibold text-gray-900 truncate">{item.name}</div>
                  <div class="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    <Tag type="brand" size="sm">
                      {item.targetFormat.toUpperCase()}
                    </Tag>
                    <Tag type="default" size="sm">
                      {item.categoryLabel}
                    </Tag>
                    <Show when={item.qualityLabel}>
                      <span class="text-[11px] text-gray-500">{item.qualityLabel}</span>
                    </Show>
                  </div>
                </div>
                <Show when={props.onDelete}>
                  <div onClick={(e) => e.stopPropagation()}>
                    <IconButton
                      size="sm"
                      icon="i-carbon-trash-can"
                      title="删除预设"
                      confirmTitle="确定删除此转换预设？"
                      confirmOkVariant="danger"
                      onConfirm={() => props.onDelete?.(item.id)}
                    />
                  </div>
                </Show>
              </div>
            )
          }}
        </For>
      </div>
    </Show>
  )
}
