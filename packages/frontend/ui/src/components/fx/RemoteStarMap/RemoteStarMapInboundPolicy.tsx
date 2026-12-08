/**
 * 被连入口令有效期 — IconButton + Popover + SegmentedControl
 */
import { Show, createMemo } from 'solid-js'
import type { InboundGuestPolicy } from '@xmcore/utils'
import { IconButton } from '../../IconButton'
import { Popover } from '../../Popover'
import { SegmentedControl } from '../../SegmentedControl'

const POLICY_ICON: Record<InboundGuestPolicy, string> = {
  fixed: 'i-carbon-locked',
  daily: 'i-carbon-calendar',
  /** 单次 = 一次性凭据，避免 reset 被理解成「刷新」 */
  single_use: 'i-carbon-ticket',
}

const POLICY_TITLE: Record<InboundGuestPolicy, string> = {
  fixed: '口令长期有效',
  daily: '口令今日有效',
  single_use: '口令单次有效',
}

function policySegLabel(icon: string, text: string) {
  return (
    <span class="inline-flex items-center justify-center gap-1.5">
      <span class={`${icon} text-sm shrink-0 opacity-90`} aria-hidden />
      <span>{text}</span>
    </span>
  )
}

const POLICY_OPTS = [
  { value: 'fixed', label: policySegLabel(POLICY_ICON.fixed, '长期') },
  { value: 'daily', label: policySegLabel(POLICY_ICON.daily, '单日') },
  { value: 'single_use', label: policySegLabel(POLICY_ICON.single_use, '单次') },
] as const

export interface RemoteStarMapInboundPolicyProps {
  policy: InboundGuestPolicy
  saving?: boolean
  onPolicyChange: (p: InboundGuestPolicy) => void
  /** 与底栏「局域网」等同列拉满，避免网格单元内留白 */
  fillTrigger?: boolean
}

export function RemoteStarMapInboundPolicy(props: RemoteStarMapInboundPolicyProps) {
  const triggerIcon = createMemo(() => POLICY_ICON[props.policy] || POLICY_ICON.daily)
  const triggerTitle = createMemo(() => POLICY_TITLE[props.policy] || '口令有效期')

  return (
    <Popover
      trigger="click"
      placement="top"
      class={props.fillTrigger ? 'w-full min-w-0 block' : 'w-fit max-w-[2.5rem] justify-self-center shrink-0'}
      title="备用连接口令有效期"
      content={
        <div class="flex flex-col gap-2 min-w-[220px]">
          <p class="text-[11px] text-[var(--text-muted)] leading-relaxed m-0">
            8 位设备号不变；此处设置密码何时失效（6 位连接码仍约 5 分钟）。
          </p>
          <SegmentedControl
            size="sm"
            shape="rounded"
            fullWidth
            class="[&_button]:!min-w-[5.5rem]"
            value={props.policy}
            options={[...POLICY_OPTS]}
            disabled={props.saving}
            onChange={(v) => props.onPolicyChange(v as InboundGuestPolicy)}
          />
          <Show when={props.saving}>
            <span class="text-[10px] text-[var(--text-muted)]">正在同步…</span>
          </Show>
        </div>
      }
    >
      <IconButton
        type="button"
        size="sm"
        shape="square"
        variant="ghost"
        hoverStyle="glass"
        icon={triggerIcon()}
        title={triggerTitle()}
        loading={props.saving}
        class={[
          '!h-10 shrink-0 !rounded-xl !border !border-[rgba(255,255,255,0.16)] !bg-[rgba(147,51,234,0.28)] hover:!bg-[rgba(147,51,234,0.42)] !text-white hover:!text-white [&_span]:!text-white [&_span]:opacity-95',
          props.fillTrigger ? '!w-full !min-w-0 !max-w-none justify-center' : '!w-10 !min-w-10 !max-w-10',
        ].join(' ')}
      />
    </Popover>
  )
}
