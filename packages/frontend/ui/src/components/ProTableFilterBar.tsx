import { onSettled, For, Show, createSignal, createMemo, lazy } from '../utils/solidCompat';
import { type SelectOption, Select } from './Select';
import { Input } from './Input';
import { DatePicker } from './DatePicker';
import { Button } from './Button';
import { type ProTableFilterField } from './proTableFilterTypes';
/**
 * ProTable 内嵌筛选行：与 keyword 搜索同卡片、统一间距与控件高度
 */

import { IndustryPicker } from './IndustryPicker';
import { RegionPicker } from './RegionPicker';

export interface ProTableFilterBarProps {
  fields: ProTableFilterField[]
  values: Record<string, string | undefined>
  onChange: (next: Record<string, string | undefined>) => void
  onReset?: () => void
  class?: string
  /** 极简模式：无边框与内边距，用于与搜索框同行展示 */
  minimal?: boolean
  /** 布局模式：horizontal 横向并排（默认），vertical 纵向排列（弹窗/抽屉用） */
  layout?: 'horizontal' | 'vertical'
  /** 控件尺寸，默认与 ProTable 搜索框对齐用 sm */
  size?: 'xs' | 'sm' | 'md' | 'lg'
}

const FIELD_CLASS: Record<ProTableFilterField['type'], string> = {
  select: 'min-w-[120px] sm:min-w-0 flex-1 shrink-0 sm:shrink',
  input: 'min-w-[120px] sm:min-w-0 flex-1 shrink-0 sm:shrink',
  'date-range': 'min-w-[190px] sm:min-w-0 flex-[1.5_1.5_0%] shrink-0 sm:shrink',
  industry: 'min-w-[120px] sm:min-w-0 flex-[1_1_0%] shrink-0 sm:shrink',
  region: 'min-w-[120px] sm:min-w-0 flex-[1_1_0%] shrink-0 sm:shrink',
}

export function ProTableFilterBar(props: ProTableFilterBarProps) {
  const [optMap, setOptMap] = createSignal<Record<string, SelectOption[]>>({})
  const [expanded, setExpanded] = createSignal(false)
  const [isComposing, setIsComposing] = createSignal(false)

  onSettled(() => {
    for (const f of props.fields) {
      if (f.type === 'select' && f.loadOptions) {
        f.loadOptions('')
          .then((opts) => setOptMap((m) => ({ ...m, [f.key]: opts })))
          .catch(() => setOptMap((m) => ({ ...m, [f.key]: [] })))
      }
    }
  })

  // 极简模式（同行展示）时，默认只显示前 2 个筛选，其余收纳在三个点后面；纵向模式展示全部
  const isVertical = () => props.layout === 'vertical'

  const visibleFields = () => {
    if (isVertical() || !props.minimal || expanded() || props.fields.length <= 3) return props.fields
    return props.fields.slice(0, 2)
  }

  const hasMore = () => !isVertical() && props.minimal && props.fields.length > 3 && !expanded()

  return (
    <div
      class={`${
        isVertical()
          ? 'flex w-full flex-col gap-3'
          : `flex w-full min-w-0 flex-row items-center ${
              props.minimal
                ? 'gap-x-2'
                : 'gap-x-3 gap-y-2.5 border-t border-[var(--border-subtle)] pt-2.5 flex-nowrap sm:flex-wrap overflow-x-auto xm-scrollbar pb-1 sm:pb-0'
            }`
      } ${props.class || ''}`}
    >
      <For keyed={false} each={visibleFields()}>
        {(field) => {
          const selectOptions = createMemo(() => {
            const resolvedOpts = typeof field().options === 'function' ? field().options() : field().options
            const staticOpts = (resolvedOpts || []).map((o) => ({ ...o, value: String(o.value) }))
            const asyncOpts = optMap()[field().key]
            if (field().loadOptions && asyncOpts && asyncOpts.length > 0) {
              return asyncOpts
            }
            return staticOpts
          });

          const sk = createMemo(() => field().startKey || `${field().key}_start`);
          const ek = createMemo(() => field().endKey || `${field().key}_end`);

          return (
            <div class={isVertical() ? 'flex flex-col gap-1 w-full' : `flex flex-row items-center gap-2 ${FIELD_CLASS[field().type]}`}>
              <Show when={isVertical() && field().label}>
                <span class="text-xs font-600 text-[var(--text-secondary)]">{field().label}</span>
              </Show>
              <Show when={field().type === 'select'}>
                <Select
                  placeholder={field().placeholder || (field().label ? `全部${field().label}` : '全部')}
                  size={props.size || 'sm'}
                  prefixIcon={field().prefixIcon}
                  options={selectOptions()}
                  value={props.values[field().key] || ''}
                  onChange={(v) => props.onChange({ ...props.values, [field().key]: v || undefined })}
                  onSearch={(q) => {
                    if (field().loadOptions) {
                      field().loadOptions(q)
                        .then((opts) => setOptMap((m) => ({ ...m, [field().key]: opts })))
                        .catch(() => setOptMap((m) => ({ ...m, [field().key]: [] })))
                    }
                  }}
                  searchable
                  clearable
                  class="pywebview-no-drag flex-1"
                />
              </Show>
              <Show when={field().type === 'input'}>
                <Input
                  placeholder={field().placeholder || `搜索${field().label || ''}...`}
                  size={props.size || 'sm'}
                  prefixIcon={field().prefixIcon || 'i-carbon-tag'}
                  value={props.values[field().key] || ''}
                  onInput={(e) => {
                    if (isComposing()) return
                    props.onChange({ ...props.values, [field().key]: e.currentTarget.value || undefined })
                  }}
                  onCompositionStart={() => setIsComposing(true)}
                  onCompositionEnd={(e) => {
                    setIsComposing(false)
                    props.onChange({ ...props.values, [field().key]: e.currentTarget.value || undefined })
                  }}
                  class="flex-1"
                />
              </Show>
              <Show when={field().type === 'date-range'}>
                <div class="flex min-w-0 items-center gap-1.5 flex-1">
                  <div class="flex min-w-0 items-center gap-1 flex-1">
                    <DatePicker
                      prompt={field().label}
                      value={props.values[sk()] || ''}
                      onChange={(v) => props.onChange({ ...props.values, [sk()]: v || undefined })}
                      class="min-w-0 flex-1"
                      clearable
                      size={props.size || 'sm'}
                    />
                    <span class="shrink-0 text-[var(--text-muted)] text-xs">-</span>
                    <DatePicker
                      value={props.values[ek()] || ''}
                      onChange={(v) => props.onChange({ ...props.values, [ek()]: v || undefined })}
                      class="min-w-0 flex-1"
                      clearable
                      size={props.size || 'sm'}
                    />
                  </div>
                </div>
              </Show>
              <Show when={field().type === 'industry'}>
                <IndustryPicker
                  prompt={field().label}
                  value={props.values[field().key] || ''}
                  size={props.size || 'sm'}
                  placeholder={field().placeholder || '选择行业'}
                  clearable={true}
                  onChange={(val) => props.onChange({ ...props.values, [field().key]: (Array.isArray(val) ? val[0] : val) || undefined })}
                  onFetch={field().loadOptions ? async () => ({ profiles: (await field().loadOptions!()) as any[] }) : undefined}
                  class="flex-1"
                />
              </Show>
              <Show when={field().type === 'region'}>
                <RegionPicker
                  prompt={field().label}
                  value={props.values[field().key]}
                  size={props.size || 'sm'}
                  placeholder={field().placeholder || '选择地区'}
                  clearable={true}
                  onChange={(code, name, path) => {
                    if (field().emitFullName && path && path.length > 0) {
                      props.onChange({ ...props.values, [field().key]: path.map(p => p.name).join('') || undefined })
                    } else {
                      props.onChange({ ...props.values, [field().key]: code || undefined })
                    }
                  }}
                  maxLevel={field().maxLevel}
                  changeOnSelect={field().changeOnSelect}
                  class="flex-1"
                />
              </Show>
            </div>
          );
        }}
      </For>

      <Show when={hasMore()}>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-colors"
          title="更多筛选"
        >
          <span class="i-carbon-overflow-menu-horizontal text-base" />
        </button>
      </Show>

      <Show when={props.onReset}>
        <div class="flex shrink-0 items-center gap-1.5 pb-0.5 sm:ml-auto sm:pl-2">
          <Button type="button" size="sm" variant="ghost" class="!text-xs font-500 !h-8 !px-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0" onClick={() => props.onReset?.()}>
            清空筛选
          </Button>
        </div>
      </Show>
    </div>
  )
}
