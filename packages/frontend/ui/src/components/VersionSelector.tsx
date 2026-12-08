/**
 * VersionSelector —— 版本选择器零件
 *
 * 文档站多版本文档切换必备零件，用于组件库官网、SDK 文档的版本导航。
 * 底层复用 @xmcore/ui 的 <Popover> 承载富内容菜单，
 * 触发器与菜单项 100% 使用 <Button> / <IconButton>，杜绝原生 <button>（铁律 19）。
 *
 * 遵循铁律 8（品牌令牌）、铁律 9（纯净浅色）、铁律 35（≤ 300 行）。
 */
import { For, Show, createMemo } from '../utils/solidCompat';
import { Popover } from './Popover';
import { Button } from './Button';
import { Tag } from './Tag';

export interface VersionItem {
  /** 版本号，如 'v1.2.0' */
  version: string
  /** 发布日期，如 '2026-11-08' */
  releasedAt?: string
  /** 是否当前最新稳定版 */
  isLatest?: boolean
  /** 是否长期支持版 */
  isLts?: boolean
  /** 是否已废弃 */
  deprecated?: boolean
}

export interface VersionSelectorProps {
  /** 全部可用版本，按期望顺序排列（建议最新在前） */
  versions: VersionItem[]
  /** 当前选中版本号 */
  value: string
  /** 版本切换回调 */
  onChange: (version: string) => void
  /** 触发器前缀文案，默认「版本」 */
  label?: string
  /** 尺寸，默认 sm */
  size?: 'xs' | 'sm' | 'md'
  class?: string
}

/** 版本徽标组 */
function VersionBadges(props: { item: VersionItem }) {
  return (
    <span class="inline-flex items-center gap-1 shrink-0">
      <Show when={props.item.isLatest}>
        <Tag type="brand" size="xs">最新</Tag>
      </Show>
      <Show when={props.item.isLts}>
        <Tag type="info" size="xs">LTS</Tag>
      </Show>
      <Show when={props.item.deprecated}>
        <Tag type="warning" size="xs">已废弃</Tag>
      </Show>
    </span>
  )
}

export function VersionSelector(props: VersionSelectorProps) {
  const size = () => props.size || 'sm'
  const current = createMemo(() => props.versions.find(v => v.version === props.value))

  /** 下拉面板：版本列表（全部使用 Button，激活态用品牌令牌） */
  const menu = () => (
    <div class="min-w-[220px] max-h-[320px] overflow-y-auto xm-scrollbar py-1 flex flex-col">
      <For keyed={false} each={props.versions}>
        {(item) => {
          const isActive = () => item.version === props.value
          return (
            <Button
              variant={isActive() ? 'ghost' : 'ghost'}
              size="sm"
              class={`w-full !justify-between !h-auto !py-2 !px-3 rounded-md text-left ${
                isActive()
                  ? 'bg-[var(--brand-10)] !text-brand'
                  : '!text-[var(--text-secondary)] hover:bg-[#f9fafb]'
              } ${item.deprecated ? 'opacity-60' : ''}`}
              onClick={() => props.onChange(item.version)}
            >
              <span class="flex flex-col items-start gap-0.5 min-w-0">
                <span class="flex items-center gap-1.5">
                  <span class="font-mono text-xs font-600">{item.version}</span>
                  <VersionBadges item={item} />
                </span>
                <Show when={item.releasedAt}>
                  <span class="text-[10px] text-[var(--text-muted)] font-normal">{item.releasedAt}</span>
                </Show>
              </span>
              <Show when={isActive()}>
                <span class="i-carbon-checkmark text-sm text-brand shrink-0" />
              </Show>
            </Button>
          )
        }}
      </For>
    </div>
  )

  return (
    <div class={props.class || ''}>
      <Popover
        trigger="click"
        placement="bottom-start"
        content={menu()}
      >
        <Button
          variant="secondary"
          size={size()}
          class="!font-600"
        >
          <span class="i-carbon-version text-sm mr-1.5 shrink-0" />
          <Show when={props.label}>
            <span class="text-[var(--text-muted)] mr-1">{props.label}</span>
          </Show>
          <span class="font-mono">{props.value}</span>
          <Show when={current()?.isLatest}>
            <Tag type="brand" size="xs" class="ml-1.5">最新</Tag>
          </Show>
          <span class="i-carbon-chevron-down text-xs ml-1.5 shrink-0" />
        </Button>
      </Popover>
    </div>
  )
}
