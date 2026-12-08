import { type Component, Show, For } from 'solid-js'
import { Card } from './Card'
import { Tag } from './Tag'
import { Progress } from './Progress'
import { Avatar } from './Avatar'
import { Button } from './Button'

export interface TraitMatchSubject {
  id: string
  name: string
  roleLabel: string
  subtitle?: string
  avatarUrl?: string
  tags?: string[]
  verified?: boolean
}

export interface TraitProbabilityItem {
  label: string
  percent: number
  note?: string
}

export interface TraitMatchCardProps {
  /** 左侧主方（如母方/主选对象） */
  primary: TraitMatchSubject | null
  /** 右侧配对方（如客方/待选对象） */
  secondary: TraitMatchSubject | null
  /** 配对推演标题 */
  title?: string
  /** 综合契合度/推荐分 (0-100) */
  compatibilityScore?: number
  /** 契合度状态文案 */
  compatibilityLabel?: string
  /** 特征概率推演分布 */
  probabilities?: TraitProbabilityItem[]
  /** 风险或合规提示条 */
  advisoryText?: string
  /** 风险等级 */
  advisoryLevel?: 'info' | 'success' | 'warning'
  /** 右侧未选中时的空态提示 */
  emptySecondaryText?: string
  /** 切换/重选配对对象回调 */
  onChangeSecondary?: () => void
  /** 确认配对方案回调 */
  onConfirmMatch?: () => void
  confirmText?: string
  confirmLoading?: boolean
  class?: string
}

/**
 * 双端配对与特征推演卡（TraitMatchCard）
 * 适用于繁育基因选配、双端资源组合推演与结果概率可视化展示。
 */
export const TraitMatchCard: Component<TraitMatchCardProps> = (props) => {
  const advisoryCls = () => {
    if (props.advisoryLevel === 'warning') {
      return 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.3)] text-[var(--brand)]'
    }
    return 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.2)] text-[var(--brand)]'
  }

  const renderSubject = (subject: TraitMatchSubject | null, isSecondary: boolean) => (
    <div class="flex-1 min-w-0 rounded-xl border border-gray-200 bg-[#f9fafb] p-3.5 flex flex-col justify-between gap-2.5 transition-colors hover:border-[rgba(var(--brand-rgb),0.35)]">
      <Show
        when={subject}
        fallback={
          <div class="h-full min-h-[112px] flex flex-col items-center justify-center text-center gap-2 text-gray-400">
            <i class="i-carbon-add-alt text-2xl text-[var(--brand)]" />
            <span class="text-xs">{props.emptySecondaryText || '请选择配对对象'}</span>
            <Show when={isSecondary && props.onChangeSecondary}>
              <Button size="sm" variant="outline" onClick={() => props.onChangeSecondary?.()}>
                立即选择
              </Button>
            </Show>
          </div>
        }
      >
        {(item) => (
          <>
            <div class="flex items-start gap-3">
              <Avatar
                src={item().avatarUrl}
                name={item().name}
                size="md"
                shape="square"
                bgMode="brand"
                class="shrink-0 rounded-xl shadow-xs"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1.5">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <Tag type="brand" variant="solid" size="xs" class="shrink-0">
                      {item().roleLabel}
                    </Tag>
                    <Show when={item().verified}>
                      <span
                        class="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--brand)] shrink-0"
                        title="已完成核验"
                      >
                        <i class="i-carbon-checkmark-filled text-xs" />
                        <span>已核验</span>
                      </span>
                    </Show>
                  </div>
                  <Show when={isSecondary && props.onChangeSecondary}>
                    <Button
                      size="sm"
                      variant="ghost"
                      class="!px-1.5 !h-6 text-[11px]"
                      onClick={() => props.onChangeSecondary?.()}
                    >
                      更换
                    </Button>
                  </Show>
                </div>
                <div class="text-sm font-bold text-gray-900 truncate mt-1" title={item().name}>
                  {item().name}
                </div>
                <Show when={item().subtitle}>
                  <div class="text-xs text-gray-500 truncate mt-0.5">{item().subtitle}</div>
                </Show>
              </div>
            </div>
            <Show when={item().tags && item().tags!.length > 0}>
              <div class="flex flex-wrap gap-1.5 pt-2 border-t border-gray-200">
                <For each={item().tags!} keyed={false}>
                  {(tagText) => <Tag size="xs" variant="soft">{tagText()}</Tag>}
                </For>
              </div>
            </Show>
          </>
        )}
      </Show>
    </div>
  )

  return (
    <Card class={['p-4 bg-white border border-gray-200', props.class]}>
      <div class="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 flex-wrap">
        <div class="flex items-center gap-2 min-w-0">
          <i class="i-carbon-watson-machine-learning text-lg text-[var(--brand)] shrink-0" />
          <span class="text-sm font-semibold text-gray-900 truncate">
            {props.title || '双端配对特征推演'}
          </span>
        </div>
        <Show when={typeof props.compatibilityScore === 'number'}>
          <div class="flex items-center gap-1.5">
            <span class="text-xs text-gray-500">契合指数</span>
            <span class="text-sm font-bold text-[var(--brand)]">{props.compatibilityScore}%</span>
            <Show when={props.compatibilityLabel}>
              <Tag type="brand" size="sm">{props.compatibilityLabel}</Tag>
            </Show>
          </div>
        </Show>
      </div>

      <div class="mt-3 flex flex-col md:flex-row items-stretch gap-3">
        {renderSubject(props.primary, false)}
        <div class="flex items-center justify-center shrink-0 py-1 md:py-0">
          <div class="w-8 h-8 rounded-full bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.25)] flex items-center justify-center text-[var(--brand)]">
            <i class="i-carbon-connect text-base" />
          </div>
        </div>
        {renderSubject(props.secondary, true)}
      </div>

      <Show when={props.probabilities && props.probabilities.length > 0}>
        <div class="mt-4 space-y-2.5">
          <div class="text-xs font-medium text-gray-600">推演特征概率分布</div>
          <For each={props.probabilities!} keyed={false}>
            {(prob) => (
              <div class="space-y-1">
                <div class="flex items-center justify-between text-xs gap-2">
                  <span class="text-gray-800 font-medium truncate">{prob().label}</span>
                  <div class="flex items-center gap-2 shrink-0">
                    <Show when={prob().note}>
                      <span class="text-gray-400">{prob().note}</span>
                    </Show>
                    <span class="font-semibold text-[var(--brand)]">{prob().percent}%</span>
                  </div>
                </div>
                <Progress percent={prob().percent} size="md" active={true} showInfo={false} />
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={props.advisoryText}>
        <div class={['mt-3 rounded-lg border px-3 py-2 text-xs flex items-start gap-2', advisoryCls()]}>
          <i class="i-carbon-information text-sm shrink-0 mt-0.5" />
          <span class="leading-relaxed">{props.advisoryText}</span>
        </div>
      </Show>

      <Show when={props.onConfirmMatch}>
        <div class="mt-4 pt-3 border-t border-gray-100 flex justify-end">
          <Button
            size="sm"
            variant="primary"
            loading={props.confirmLoading}
            disabled={!props.primary || !props.secondary}
            onClick={() => props.onConfirmMatch?.()}
          >
            {props.confirmText || '确认此选配方案'}
          </Button>
        </div>
      </Show>
    </Card>
  )
}
