import { type Component, Show, For } from 'solid-js'
import { Card } from './Card'
import { Tag } from './Tag'
import { Button } from './Button'
import { Empty } from './Empty'

export type SlotQueueStatus = 'available' | 'locked' | 'reserved'

export interface BookingSlotItem {
  queueNo: number
  status: SlotQueueStatus
  holderLabel?: string
}

export interface BookingPeriodItem {
  id: string
  periodLabel: string
  expectedDateText: string
  title: string
  subtitle?: string
  depositText: string
  statusText: string
  isOpen: boolean
  slots: BookingSlotItem[]
}

export interface SlotBookingMatrixProps {
  periods: BookingPeriodItem[]
  selectedPeriodId?: string
  selectedQueueNo?: number
  onSelectSlot?: (periodId: string, queueNo: number) => void
  onPeriodAction?: (period: BookingPeriodItem) => void
  actionText?: string
  emptyText?: string
  class?: string
}

/**
 * 跨期档期与顺位锁号矩阵（SlotBookingMatrix）
 * 适用于提前多月/跨年度档期展示、顺位号（1号位/2号位...）状态可视化与在线锁位。
 */
export const SlotBookingMatrix: Component<SlotBookingMatrixProps> = (props) => {
  const slotButtonCls = (periodId: string, slot: BookingSlotItem) => {
    const isSelected =
      props.selectedPeriodId === periodId && props.selectedQueueNo === slot.queueNo
    if (isSelected) {
      return 'border-[var(--brand)] bg-[var(--brand)] text-white font-semibold'
    }
    if (slot.status === 'available') {
      return 'border-[rgba(var(--brand-rgb),0.3)] bg-[var(--brand-10)] text-[var(--brand)] hover:border-[var(--brand)] cursor-pointer'
    }
    if (slot.status === 'locked') {
      return 'border-gray-300 bg-gray-50 text-gray-500 cursor-not-allowed opacity-85'
    }
    return 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
  }

  return (
    <div class={['space-y-3', props.class]}>
      <Show
        when={props.periods.length > 0}
        fallback={<Empty description={props.emptyText || '暂无可预订档期'} />}
      >
        <For each={props.periods} keyed={false}>
          {(period) => {
            const availableCount = () =>
              period().slots.filter((s) => s.status === 'available').length
            const isPeriodSelected = () => props.selectedPeriodId === period().id

            return (
              <Card
                class={[
                  'p-4 bg-white transition-colors',
                  isPeriodSelected()
                    ? 'border-[var(--brand)] border-2'
                    : 'border border-gray-200',
                ]}
              >
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div class="min-w-0 space-y-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <Tag type="brand" size="sm">{period().periodLabel}</Tag>
                      <Tag type={period().isOpen ? 'brand' : 'default'} size="sm">
                        {period().statusText}
                      </Tag>
                      <span class="text-xs text-gray-500">{period().expectedDateText}</span>
                    </div>
                    <div class="text-sm font-semibold text-gray-900 truncate">
                      {period().title}
                    </div>
                    <Show when={period().subtitle}>
                      <div class="text-xs text-gray-500">{period().subtitle}</div>
                    </Show>
                  </div>
                  <div class="flex items-center gap-3 shrink-0">
                    <div class="text-right">
                      <div class="text-xs text-gray-400">锁位定金</div>
                      <div class="text-sm font-bold text-[var(--brand)]">
                        {period().depositText}
                      </div>
                    </div>
                  </div>
                </div>

                <div class="mt-3">
                  <div class="flex items-center justify-between text-xs text-gray-500 mb-2">
                    <span>顺位号选择（数字越小越优先）</span>
                    <span>
                      余 <strong class="text-[var(--brand)]">{availableCount()}</strong> /{' '}
                      {period().slots.length} 位
                    </span>
                  </div>
                  <div class="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    <For each={period().slots} keyed={false}>
                      {(slot) => (
                        <div
                          role="button"
                          tabIndex={slot().status === 'available' ? 0 : -1}
                          onClick={() => {
                            if (slot().status === 'available') {
                              props.onSelectSlot?.(period().id, slot().queueNo)
                            }
                          }}
                          class={[
                            'rounded-lg border px-2 py-2 text-center transition-all select-none',
                            slotButtonCls(period().id, slot()),
                          ]}
                        >
                          <div class="text-xs font-semibold">第 {slot().queueNo} 顺位</div>
                          <div class="text-[11px] mt-0.5 truncate">
                            {slot().status === 'available'
                              ? '可选'
                              : slot().status === 'locked'
                                ? '锁单中'
                                : slot().holderLabel || '已预订'}
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </div>

                <Show when={props.onPeriodAction && isPeriodSelected()}>
                  <div class="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap">
                    <span class="text-xs text-gray-600">
                      已选：{period().periodLabel} · 第 {props.selectedQueueNo} 顺位
                    </span>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => props.onPeriodAction?.(period())}
                    >
                      {props.actionText || '锁位并预订'}
                    </Button>
                  </div>
                </Show>
              </Card>
            )
          }}
        </For>
      </Show>
    </div>
  )
}
