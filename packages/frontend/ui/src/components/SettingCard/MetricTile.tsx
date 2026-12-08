import type { JSX } from '@solidjs/web';

import { Tag, type TagType } from '../Tag'

export interface MetricTileProps {
  /** 上行标签，单行截断，禁止和数值左右抢宽后拆字 */
  label: string | JSX.Element
  /** 下行数值 */
  value: string | JSX.Element
  class?: string
}

/**
 * MetricTile — 窄屏指标格。
 * 标签在上、数值在下，避免「自动重连次数」这类文案在两列网格里被 flex 挤成断行。
 */
export function MetricTile(props: MetricTileProps) {
  return (
    <div
      class={`flex flex-col gap-0.5 min-w-0 px-2.5 py-2 rounded-lg bg-[var(--bg-soft,#f8fafc)] border border-[var(--border,#e5e7eb)] ${props.class || ''}`}
    >
      <span class="text-[11px] leading-tight text-[var(--text-secondary,#64748b)] truncate">
        {props.label}
      </span>
      <span class="text-xs font-medium leading-snug text-[var(--text-primary,#0f172a)] break-all">
        {props.value}
      </span>
    </div>
  )
}

export interface StatusLineProps {
  /** 主文案（地址、名称），过长单行截断 */
  label: string | JSX.Element
  /** 状态徽标，固定单行高度，禁止在窄行里折成胖胶囊 */
  badge: string
  tone?: TagType
  class?: string
}

/**
 * StatusLine — 主文案 + 单行状态徽标。
 * 窄屏徽标落到下一行；宽屏同一行右侧。徽标走 Tag，高度锁死。
 */
export function StatusLine(props: StatusLineProps) {
  return (
    <div class={`flex flex-col items-start gap-1 min-w-0 py-2 md:flex-row md:items-center md:justify-between md:gap-3 ${props.class || ''}`}>
      <span class="text-xs font-medium text-[var(--text-primary,#0f172a)] truncate max-w-full">
        {props.label}
      </span>
      <Tag type={props.tone || 'default'} size="xs" shape="pill">
        {props.badge}
      </Tag>
    </div>
  )
}
