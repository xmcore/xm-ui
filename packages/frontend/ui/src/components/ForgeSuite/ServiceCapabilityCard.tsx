/**
 * 通用生态赋能能力卡片 (ServiceCapabilityCard)
 * 用于展示与装配登录、支付、升级、日志、验证码、服务器托管等模块化服务
 */
import { Show, type JSX } from 'solid-js'
import { Button } from '../Button'
import { Switch } from '../Switch'
import { Tag } from '../Tag'

export interface ServiceCapabilityCardProps {
  /** 服务名称 */
  title: string
  /** 关联包名或服务标识 */
  badge?: string
  /** UnoCSS 图标类名 */
  icon?: string
  /** 服务能力描述 */
  description: string
  /** 是否已启用 */
  enabled: boolean
  /** 开关变更回调 */
  onToggle: (enabled: boolean) => void
  /** 配置按钮点击回调 */
  onConfigure?: () => void
  /** 配置按钮文案，默认「参数配置」 */
  configureLabel?: string
  /** 查看接入文档回调 */
  onViewGuide?: () => void
  /** 附加状态摘要节点 */
  statusExtra?: JSX.Element
  /** 是否禁用开关 */
  disabled?: boolean
  class?: string
}

export function ServiceCapabilityCard(props: ServiceCapabilityCardProps) {
  return (
    <div
      class={[
        'p-5 bg-white border rounded-xl flex flex-col justify-between transition-colors',
        props.enabled ? 'border-[rgba(var(--brand-rgb),0.35)]' : 'border-gray-200',
        props.class,
      ]}
    >
      <div>
        <div class="flex items-start justify-between gap-3 mb-2">
          <div class="flex items-center gap-2 min-w-0">
            <Show when={props.icon}>
              <div class="w-8 h-8 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
                <span class={[props.icon, 'text-base']} />
              </div>
            </Show>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-sm font-bold text-gray-900 truncate">{props.title}</span>
                <Show when={props.badge}>
                  <Tag size="xs" type={props.enabled ? 'brand' : 'neutral'}>
                    {props.badge}
                  </Tag>
                </Show>
              </div>
            </div>
          </div>

          <Switch
            size="sm"
            checked={props.enabled}
            disabled={props.disabled}
            onChange={props.onToggle}
          />
        </div>

        <p class="text-xs text-gray-500 leading-relaxed mb-3">{props.description}</p>

        <Show when={props.statusExtra}>
          <div class="mb-3 p-2.5 rounded-lg bg-gray-50 border border-gray-100 text-xs">
            {props.statusExtra}
          </div>
        </Show>
      </div>

      <div class="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
        <span class="text-[11px] text-gray-400">
          {props.enabled ? '已注入应用模板' : '未启用'}
        </span>
        <div class="flex items-center gap-2">
          <Show when={props.onViewGuide}>
            <Button size="sm" variant="ghost" onClick={() => props.onViewGuide?.()}>
              接入指引
            </Button>
          </Show>
          <Show when={props.onConfigure}>
            <Button
              size="sm"
              variant={props.enabled ? 'primary' : 'outline'}
              onClick={() => props.onConfigure?.()}
            >
              {props.configureLabel ?? '参数配置'}
            </Button>
          </Show>
        </div>
      </div>
    </div>
  )
}
