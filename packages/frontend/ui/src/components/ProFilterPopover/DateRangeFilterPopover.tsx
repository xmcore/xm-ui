import { createSignal, For } from '../../utils/solidCompat'
import { XmDropdownPanel } from '../XmDropdownPanel'
import { Button } from '../Button'
import { DatePicker } from '../DatePicker'
import { ProFilterTrigger } from './ProFilterTrigger'
import type { DateRangeFilterPopoverProps } from './types'

function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function DateRangeFilterPopover(props: DateRangeFilterPopoverProps) {
  const [open, setOpen] = createSignal(false)
  const [tempStart, setTempStart] = createSignal(props.startDate || '')
  const [tempEnd, setTempEnd] = createSignal(props.endDate || '')

  /** 打开时再灌入外部值，禁止 props→temp 持续中继（EFFECT_RELAY_TEAR） */
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setTempStart(props.startDate || '')
      setTempEnd(props.endDate || '')
    }
    setOpen(next)
  }

  const isActive = () => !!(props.startDate || props.endDate)

  const activeLabelNode = () => {
    if (!props.startDate && !props.endDate) return props.label || '时间'
    if (props.startDate && props.endDate) {
      if (props.startDate === props.endDate) return props.startDate
      return `${props.startDate.slice(5)} ~ ${props.endDate.slice(5)}`
    }
    return props.startDate ? `自 ${props.startDate.slice(5)}` : `至 ${props.endDate?.slice(5)}`
  }

  const applyPreset = (preset: 'today' | '7days' | '30days' | 'thisMonth') => {
    const now = new Date()
    let s = ''
    const e = formatDate(now)
    if (preset === 'today') {
      s = e
    } else if (preset === '7days') {
      s = formatDate(new Date(Date.now() - 6 * 86400000))
    } else if (preset === '30days') {
      s = formatDate(new Date(Date.now() - 29 * 86400000))
    } else if (preset === 'thisMonth') {
      s = formatDate(new Date(now.getFullYear(), now.getMonth(), 1))
    }
    setTempStart(s)
    setTempEnd(e)
    props.onChange(s, e)
    setOpen(false)
  }

  const handleConfirm = () => {
    props.onChange(tempStart() || undefined, tempEnd() || undefined)
    setOpen(false)
  }

  const handleClear = () => {
    setTempStart('')
    setTempEnd('')
    props.onChange(undefined, undefined)
    setOpen(false)
  }

  const presets = [
    { id: 'today' as const, label: '今天' },
    { id: '7days' as const, label: '近 7 天' },
    { id: '30days' as const, label: '近 30 天' },
    { id: 'thisMonth' as const, label: '本月' },
  ]

  return (
    <XmDropdownPanel
      open={open()}
      onOpenChange={handleOpenChange}
      align="left"
      showArrow={true}
      arrowBg="var(--bg-elevated, #ffffff)"
      arrowBorder="var(--border-subtle, #e5e7eb)"
      panelClass="w-[340px] max-w-[calc(100vw-32px)] p-3.5 bg-[var(--bg-elevated,#ffffff)] border border-[var(--border-subtle,#e5e7eb)] rounded-2xl shadow-xl select-none box-border"
      preventContentClose={true}
      closeOnClickOutside={true}
      trigger={
        <ProFilterTrigger
          icon="i-carbon-calendar"
          label={props.label || '时间'}
          activeLabel={activeLabelNode()}
          isActive={isActive()}
          tooltip={open() ? undefined : '按时间/日期范围筛选'}
          onClear={handleClear}
          disabled={props.disabled}
          size={props.size}
        />
      }
    >
      {/* 顶栏 */}
      <div class="flex items-center justify-between pb-1.5 border-b border-[var(--border-subtle)] text-xs gap-2">
        <span class="font-600 text-[var(--text-primary)] flex items-center gap-1.5 shrink-0">
          <span class="i-carbon-calendar text-[var(--brand)] text-sm shrink-0" />
          <span>筛选时间范围</span>
        </span>
        <button
          type="button"
          onClick={handleClear}
          class="text-[11px] text-[var(--text-muted)] hover:text-[var(--brand)] cursor-pointer transition font-medium shrink-0 bg-transparent border-none"
        >
          全部时间 (重置)
        </button>
      </div>

      {/* 快捷预设按钮组 */}
      <div class="grid grid-cols-4 gap-1.5 mt-2">
        <For keyed={false} each={presets}>
          {(item) => (
            <button
              type="button"
              onClick={() => applyPreset(item().id)}
              class="py-1 px-1 rounded-md text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-hover)] hover:border-[var(--brand)] hover:text-[var(--brand)] text-[var(--text-secondary)] transition cursor-pointer text-center truncate"
            >
              {item().label}
            </button>
          )}
        </For>
      </div>

      {/* 自定义起止日期 */}
      <div class="flex flex-col gap-1.5 pt-1">
        <span class="text-[11px] font-medium text-[var(--text-muted)]">自定义日期区间：</span>
        <div class="flex items-center gap-2 w-full">
          <div class="flex-1 min-w-0">
            <DatePicker
              value={tempStart()}
              onChange={setTempStart}
              placeholder="开始日期"
              size="sm"
              class="w-full"
            />
          </div>
          <span class="text-xs text-[var(--text-muted)] shrink-0">至</span>
          <div class="flex-1 min-w-0">
            <DatePicker
              value={tempEnd()}
              onChange={setTempEnd}
              placeholder="结束日期"
              size="sm"
              class="w-full"
            />
          </div>
        </div>
      </div>

      {/* 底部确认栏 */}
      <div class="flex items-center justify-end gap-2 pt-2.5 border-t border-[var(--border-subtle)] mt-1">
        <Button size="sm" variant="ghost" onClick={handleClear}>
          重置
        </Button>
        <Button size="sm" variant="primary" onClick={handleConfirm}>
          确定应用
        </Button>
      </div>
    </XmDropdownPanel>
  )
}
