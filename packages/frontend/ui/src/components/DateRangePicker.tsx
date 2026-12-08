/* eslint-disable no-case-declarations */
import { createSignal, omit, createMemo, Component, For, Show } from '../utils/solidCompat';
import { DatePicker } from './DatePicker';
export interface DateRangePickerProps {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  onChange?: (startDate: string, endDate: string) => void;
  onStartDateChange?: (val: string) => void;
  onEndDateChange?: (val: string) => void;
  placeholderStart?: string;
  placeholderEnd?: string;
  disabled?: boolean;
  clearable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  class?: string;
  /** Whether to show quick presets (e.g., Today, Last 7 Days, Last 30 Days) */
  showPresets?: boolean;
}

const formatDate = (date: Date): string => {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  return `${y}-${m < 10 ? '0' + m : m}-${d < 10 ? '0' + d : d}`
}

export const DateRangePicker: Component<DateRangePickerProps> = (props) => {

  const handleStartChange = (val: string) => {
    if (props.disabled) return
    props.onStartDateChange?.(val)
    
    // If start date exceeds end date, update/adjust end date
    let newEnd = props.endDate
    if (val && props.endDate && val > props.endDate) {
      newEnd = val
      props.onEndDateChange?.(val)
    }
    props.onChange?.(val, newEnd)
  }

  const handleEndChange = (val: string) => {
    if (props.disabled) return
    props.onEndDateChange?.(val)
    
    // If end date is before start date, update/adjust start date
    let newStart = props.startDate
    if (val && props.startDate && val < props.startDate) {
      newStart = val
      props.onStartDateChange?.(val)
    }
    props.onChange?.(newStart, val)
  }

  const applyPreset = (presetType: 'today' | 'yesterday' | 'last7' | 'last30' | 'thisMonth') => {
    if (props.disabled) return
    const now = new Date()
    let startVal = ''
    let endVal = ''

    switch (presetType) {
      case 'today':
        startVal = formatDate(now)
        endVal = formatDate(now)
        break
      case 'yesterday':
        const yesterday = new Date()
        yesterday.setDate(now.getDate() - 1)
        startVal = formatDate(yesterday)
        endVal = formatDate(yesterday)
        break
      case 'last7':
        const last7 = new Date()
        last7.setDate(now.getDate() - 6)
        startVal = formatDate(last7)
        endVal = formatDate(now)
        break
      case 'last30':
        const last30 = new Date()
        last30.setDate(now.getDate() - 29)
        startVal = formatDate(last30)
        endVal = formatDate(now)
        break
      case 'thisMonth':
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
        startVal = formatDate(firstDay)
        endVal = formatDate(now)
        break
    }

    props.onStartDateChange?.(startVal)
    props.onEndDateChange?.(endVal)
    props.onChange?.(startVal, endVal)
  }

  const presets = [
    { label: '今天', type: 'today' as const },
    { label: '昨天', type: 'yesterday' as const },
    { label: '近7天', type: 'last7' as const },
    { label: '近30天', type: 'last30' as const },
    { label: '本月', type: 'thisMonth' as const },
  ]

  return (
    <div class={`flex flex-wrap items-center gap-2 w-full ${props.class || ''}`}>
      <div class="flex items-center gap-1.5 flex-1 w-full">
        <DatePicker
          value={props.startDate}
          onChange={handleStartChange}
          placeholder={props.placeholderStart || '开始日期'}
          disabled={props.disabled}
          clearable={props.clearable}
          size={props.size}
        />
        <span class="text-[var(--text-muted)] font-medium px-0.5 shrink-0 text-xs select-none">至</span>
        <DatePicker
          value={props.endDate}
          onChange={handleEndChange}
          placeholder={props.placeholderEnd || '结束日期'}
          minDate={props.startDate || undefined}
          disabled={props.disabled}
          clearable={props.clearable}
          size={props.size}
        />
      </div>
      
      <Show when={props.showPresets}>
        <div class="flex flex-wrap items-center gap-1 flex-1 min-w-[180px] select-none">
          <For keyed={false} each={presets}>
            {(p) => {
              // Check if current values match this preset for active styling
              const isActive = createMemo(() => {
                const now = new Date()
                let match = false
                switch (p().type) {
                  case 'today':
                    match = props.startDate === formatDate(now) && props.endDate === formatDate(now)
                    break
                  case 'yesterday':
                    const yest = new Date()
                    yest.setDate(now.getDate() - 1)
                    match = props.startDate === formatDate(yest) && props.endDate === formatDate(yest)
                    break
                  case 'last7':
                    const l7 = new Date()
                    l7.setDate(now.getDate() - 6)
                    match = props.startDate === formatDate(l7) && props.endDate === formatDate(now)
                    break
                  case 'last30':
                    const l30 = new Date()
                    l30.setDate(now.getDate() - 29)
                    match = props.startDate === formatDate(l30) && props.endDate === formatDate(now)
                    break
                  case 'thisMonth':
                    const fday = new Date(now.getFullYear(), now.getMonth(), 1)
                    match = props.startDate === formatDate(fday) && props.endDate === formatDate(now)
                    break
                }
                return match
              })

              return (
                <button
                  type="button"
                  disabled={props.disabled}
                  onClick={() => applyPreset(p().type)}
                  class={`px-2.5 py-1 text-xs font-semibold rounded-full border transition-all cursor-pointer select-none active:scale-95 outline-none
                    ${isActive() ? 
                      'bg-[var(--brand)] text-white border-[var(--brand)] scale-105 z-10' : 
                      'bg-[var(--bg-panel)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] hover:border-[var(--border-active)]'}
                    ${props.disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : ''}
                  `}
                >
                  {p().label}
                </button>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}
