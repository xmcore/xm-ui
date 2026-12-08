/**
 * ApiPropsTable —— API 参数表专用零件
 *
 * 用于文档站统一展示组件的 Props / Events / Slots / Methods 四类契约。
 * 底层 100% 复用 @xmcore/ui 的 <Table>，杜绝原生 <table>（铁律 19）。
 *
 * 遵循铁律 8（品牌令牌）、铁律 9（纯净浅色）、铁律 35（≤ 300 行）。
 */
import { createMemo, createSignal, Show } from '../utils/solidCompat';
import { Table } from './Table';
import { Tag } from './Tag';
import { SegmentedControl } from './SegmentedControl';

export interface ApiPropRow {
  /** 名称（属性/事件/插槽名） */
  name: string
  /** 类型签名，如 'string | number' */
  type?: string
  /** 默认值 */
  defaultValue?: string
  /** 说明 */
  description: string
  /** 是否必填 */
  required?: boolean
  /** 是否已废弃 */
  deprecated?: boolean
  /** 版本标记，如 'v1.2.0' */
  version?: string
}

export interface ApiEventRow {
  /** 事件名，如 onSelect */
  name: string
  /** 回调参数签名 */
  params?: string
  /** 说明 */
  description: string
  /** 是否已废弃 */
  deprecated?: boolean
}

export interface ApiSlotRow {
  /** 插槽名 */
  name: string
  /** 说明 */
  description: string
  /** 插槽参数 */
  params?: string
}

export interface ApiPropsTableProps {
  /** Props 列表 */
  props?: ApiPropRow[]
  /** Events 列表 */
  events?: ApiEventRow[]
  /** Slots 列表 */
  slots?: ApiSlotRow[]
  /** 是否显示分段切换器（多类 API 时自动显示），默认 true */
  showTabs?: boolean
  /** 默认激活的分段，默认 'props' */
  defaultTab?: 'props' | 'events' | 'slots'
  class?: string
}

type TabKey = 'props' | 'events' | 'slots'

/** 类型徽标配色（语义感知，非硬编码调色板） */
function typeTagClass(type?: string): string {
  if (!type) return ''
  const t = type.toLowerCase()
  if (t.includes('function') || t.includes('=>')) return 'font-mono text-[#7c3aed]'
  if (t.includes('boolean')) return 'font-mono text-[#b45309]'
  if (t.includes('number')) return 'font-mono text-[#0369a1]'
  if (t.includes('string')) return 'font-mono text-[#0f7b3f]'
  return 'font-mono text-[var(--text-secondary)]'
}

export function ApiPropsTable(props: ApiPropsTableProps) {
  const [activeTab, setActiveTab] = createSignal<TabKey>(props.defaultTab || 'props')

  const availableTabs = createMemo(() => {
    const tabs: TabKey[] = []
    if (props.props && props.props.length > 0) tabs.push('props')
    if (props.events && props.events.length > 0) tabs.push('events')
    if (props.slots && props.slots.length > 0) tabs.push('slots')
    return tabs
  })

  const tabOptions = createMemo(() =>
    availableTabs().map((t) => ({
      label: t === 'props' ? `Props (${props.props?.length || 0})` : t === 'events' ? `Events (${props.events?.length || 0})` : `Slots (${props.slots?.length || 0})`,
      value: t
    }))
  )

  /** 当前激活分段是否有效，否则回落到首个可用 */
  const effectiveTab = createMemo<TabKey>(() => {
    const tabs = availableTabs()
    return tabs.includes(activeTab()) ? activeTab() : (tabs[0] || 'props')
  })

  const propColumns = [
    {
      key: 'name',
      title: '属性名',
      sorter: false,
      ellipsize: false,
      render: (row: ApiPropRow) => (
        <div class="flex items-center gap-1.5">
          <span class="font-mono text-xs font-600 text-[var(--text-primary)]">{row.name}</span>
          <Show when={row.required}>
            <Tag type="danger" size="sm">必填</Tag>
          </Show>
          <Show when={row.deprecated}>
            <Tag type="warning" size="sm">已废弃</Tag>
          </Show>
        </div>
      )
    },
    {
      key: 'type',
      title: '类型',
      render: (row: ApiPropRow) => (
        <span class={`text-[11px] ${typeTagClass(row.type)}`}>{row.type || '-'}</span>
      )
    },
    {
      key: 'defaultValue',
      title: '默认值',
      render: (row: ApiPropRow) => (
        <span class="font-mono text-[11px] text-[var(--text-muted)]">{row.defaultValue ?? '-'}</span>
      )
    },
    {
      key: 'description',
      title: '说明',
      render: (row: ApiPropRow) => (
        <span class="text-[11px] text-[var(--text-secondary)] leading-relaxed">{row.description}</span>
      )
    }
  ]

  const eventColumns = [
    {
      key: 'name',
      title: '事件名',
      render: (row: ApiEventRow) => (
        <div class="flex items-center gap-1.5">
          <span class="font-mono text-xs font-600 text-brand">{row.name}</span>
          <Show when={row.deprecated}>
            <Tag type="warning" size="sm">已废弃</Tag>
          </Show>
        </div>
      )
    },
    {
      key: 'params',
      title: '回调参数',
      render: (row: ApiEventRow) => (
        <span class="font-mono text-[11px] text-[#7c3aed]">{row.params || '-'}</span>
      )
    },
    {
      key: 'description',
      title: '说明',
      render: (row: ApiEventRow) => (
        <span class="text-[11px] text-[var(--text-secondary)] leading-relaxed">{row.description}</span>
      )
    }
  ]

  const slotColumns = [
    {
      key: 'slotName',
      title: '插槽名',
      render: (row: ApiSlotRow) => (
        <span class="font-mono text-xs font-600 text-[var(--text-primary)]">{row.name}</span>
      )
    },
    {
      key: 'slotParams',
      title: '插槽参数',
      render: (row: ApiSlotRow) => (
        <span class="font-mono text-[11px] text-[#7c3aed]">{row.params || '-'}</span>
      )
    },
    {
      key: 'slotDescription',
      title: '说明',
      render: (row: ApiSlotRow) => (
        <span class="text-[11px] text-[var(--text-secondary)] leading-relaxed">{row.description}</span>
      )
    }
  ]

  return (
    <div class={`w-full flex flex-col gap-3 ${props.class || ''}`}>
      {/* 分段切换器（多类 API 时才显示） */}
      <Show when={props.showTabs !== false && availableTabs().length > 1}>
        <SegmentedControl
          value={effectiveTab()}
          onChange={(v) => setActiveTab(v as TabKey)}
          options={tabOptions()}
        />
      </Show>

      {/* Props 表 */}
      <Show when={effectiveTab() === 'props'}>
        <Show
          when={props.props && props.props.length > 0}
          fallback={<EmptyApi text="该组件暂无 Props 契约" />}
        >
          <Table
            size="sm"
            tableLayout="auto"
            class="[--text-primary:#111827] [--text-secondary:#374151] [--text-muted:#6b7280] [--bg-card:#ffffff]"
            columns={propColumns as any}
            dataSource={(props.props || []).map((r, i) => ({ ...r, id: `p-${i}` })) as any}
          />
        </Show>
      </Show>

      {/* Events 表 */}
      <Show when={effectiveTab() === 'events'}>
        <Show
          when={props.events && props.events.length > 0}
          fallback={<EmptyApi text="该组件暂无 Events 事件" />}
        >
          <Table
            size="sm"
            tableLayout="auto"
            class="[--text-primary:#111827] [--text-secondary:#374151] [--text-muted:#6b7280] [--bg-card:#ffffff]"
            columns={eventColumns as any}
            dataSource={(props.events || []).map((r, i) => ({ ...r, id: `e-${i}` })) as any}
          />
        </Show>
      </Show>

      {/* Slots 表 */}
      <Show when={effectiveTab() === 'slots'}>
        <Show
          when={props.slots && props.slots.length > 0}
          fallback={<EmptyApi text="该组件暂无 Slots 插槽" />}
        >
          <Table
            size="sm"
            tableLayout="auto"
            class="[--text-primary:#111827] [--text-secondary:#374151] [--text-muted:#6b7280] [--bg-card:#ffffff]"
            columns={slotColumns as any}
            dataSource={(props.slots || []).map((r, i) => ({ ...r, id: `s-${i}` })) as any}
          />
        </Show>
      </Show>
    </div>
  )
}

/** 空态提示 */
function EmptyApi(props: { text: string }) {
  return (
    <div class="py-6 text-center border border-dashed border-[var(--border)] rounded-lg bg-[#f9fafb]">
      <span class="i-carbon-document-blank text-xl text-[var(--text-muted)] block mx-auto mb-1" />
      <span class="text-[11px] text-[var(--text-muted)]">{props.text}</span>
    </div>
  )
}
