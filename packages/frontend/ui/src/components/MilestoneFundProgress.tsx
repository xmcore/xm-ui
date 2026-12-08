import { type Component, Show, For } from 'solid-js'
import { Card } from './Card'
import { Tag } from './Tag'
import { Progress } from './Progress'
import { Button } from './Button'

export interface FundStageItem {
  key: string
  title: string
  amountText: string
  status: 'paid' | 'pending' | 'upcoming'
  paidAtText?: string
  actionText?: string
}

export interface MilestoneFundProgressProps {
  title?: string
  subtitle?: string
  totalAmountText: string
  paidAmountText: string
  progressPercent: number
  stages: FundStageItem[]
  onStageAction?: (stage: FundStageItem) => void
  class?: string
}

/**
 * 分阶段定金与尾款履约进度条（MilestoneFundProgress）
 * 适用于跨周期预订、分期定金/尾款结算与交付里程碑可视化。
 */
export const MilestoneFundProgress: Component<MilestoneFundProgressProps> = (props) => {
  const tagType = (status: FundStageItem['status']) => {
    if (status === 'paid' || status === 'pending') return 'brand'
    return 'default'
  }

  const tagVariant = (status: FundStageItem['status']) => {
    if (status === 'pending') return 'solid'
    return 'soft'
  }

  const tagLabel = (status: FundStageItem['status']) => {
    if (status === 'paid') return '已支付'
    if (status === 'pending') return '待支付'
    return '未到节点'
  }

  return (
    <Card class={['p-4 bg-white border border-gray-200', props.class]}>
      <div class="flex items-start justify-between gap-2 flex-wrap">
        <div class="min-w-0">
          <div class="text-sm font-semibold text-gray-900">
            {props.title || '分阶段履约资金进度'}
          </div>
          <Show when={props.subtitle}>
            <div class="text-xs text-gray-500 mt-0.5">{props.subtitle}</div>
          </Show>
        </div>
        <div class="text-right shrink-0">
          <div class="text-xs text-gray-400">已付 / 总额</div>
          <div class="text-sm font-bold text-[var(--brand)]">
            {props.paidAmountText} <span class="text-gray-400 font-normal">/ {props.totalAmountText}</span>
          </div>
        </div>
      </div>

      <div class="mt-3">
        <Progress percent={props.progressPercent} size="sm" showInfo={false} />
      </div>

      <div class="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2.5">
        <For each={props.stages} keyed={false}>
          {(stage) => (
            <div
              class={[
                'rounded-lg border p-2.5 flex flex-col justify-between gap-2',
                stage().status === 'pending'
                  ? 'border-[var(--brand)] bg-[var(--brand-10)]'
                  : 'border-gray-200 bg-[#f9fafb]',
              ]}
            >
              <div class="flex items-center justify-between gap-1.5">
                <span class="text-xs font-semibold text-gray-800 truncate">{stage().title}</span>
                <Tag type={tagType(stage().status)} variant={tagVariant(stage().status)} size="sm">
                  {tagLabel(stage().status)}
                </Tag>
              </div>
              <div class="flex items-end justify-between gap-2">
                <div>
                  <div class="text-sm font-bold text-gray-900">{stage().amountText}</div>
                  <Show when={stage().paidAtText}>
                    <div class="text-[11px] text-gray-400">{stage().paidAtText}</div>
                  </Show>
                </div>
                <Show when={stage().status === 'pending' && props.onStageAction}>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => props.onStageAction?.(stage())}
                  >
                    {stage().actionText || '去支付'}
                  </Button>
                </Show>
              </div>
            </div>
          )}
        </For>
      </div>
    </Card>
  )
}
