/**
 * RemoteStarMapStealthBar — 出站连对方 + 入站让对方连我
 */
import { Show, createSignal, onSettled } from 'solid-js'
import { useMobile, type InboundGuestPolicy } from '@xmcore/utils'
import { Button } from '../../Button'
import { Input } from '../../Input'
import type { AssistVisualMode } from './types'
import { pasteRemoteConnectFromClipboard } from './remoteStealthBarClipboard'
import { RemoteStarMapInboundPolicy } from './RemoteStarMapInboundPolicy'
import { RemoteStarMapTempInviteDialog } from './RemoteStarMapTempInviteDialog'
import { useRemoteStealthBarForm } from './useRemoteStealthBarForm'
import { RemoteStarMapStealthBarMobile } from './RemoteStarMapStealthBarMobile'

export interface RemoteStarMapStealthBarProps {
  mode: AssistVisualMode
  connecting?: boolean
  generating?: boolean
  localPublicId?: string
  inviteCode?: string
  inboundPinHint?: string
  onConnectCode: (code: string, guestPin?: string) => void | Promise<void>
  onGenerateHostCode: () => void
  onPrepareShare?: () => Promise<{
    inviteCode?: string
    publicId?: string
    guestPin?: string
  } | null>
  onDisconnect?: () => void
  /** 打开局域网直连 */
  onOpenLan?: () => void
  /** 打开同账号设备与最近连接 */
  onOpenDevices?: () => void
  inboundPolicy?: InboundGuestPolicy
  inboundPolicySaving?: boolean
  onInboundPolicyChange?: (p: InboundGuestPolicy) => void
}

const barBtnGhost =
  '!h-10 shrink-0 !rounded-xl !text-xs !font-semibold !text-white !border !border-[rgba(255,255,255,0.16)] !bg-[rgba(147,51,234,0.28)] hover:!bg-[rgba(147,51,234,0.42)]'

export function RemoteStarMapStealthBar(props: RemoteStarMapStealthBarProps) {
  const isMobile = useMobile()
  const [tempDlg, setTempDlg] = createSignal(false)
  const form = useRemoteStealthBarForm(props.onConnectCode)

  onSettled(() => {
    props.onGenerateHostCode()
  })

  const localLabel = () => props.localPublicId?.trim() || ''
  const inboundPin = () => props.inboundPinHint?.trim() || ''
  const tempCode = () => props.inviteCode?.trim() || ''

  const inputChrome =
    'min-w-0 w-full !gap-0 [&_input]:!h-10 [&_input]:!min-h-10 [&_input]:!text-xs [&_input]:!rounded-xl [&_input]:!bg-[rgba(255,255,255,0.04)]'

  /** 仅正在远控会话中才显示「断开」；hosting 只是等待被连入，不算已连接 */
  const activeRemoteSession = () => props.mode === 'connected' || props.mode === 'connecting'

  /**
   * 列宽按「前缀图标 + 等宽正文 + 一个尾部按钮」一次算死，输入框只负责撑满格子。
   * 对方码 8 位；口令最长 12 位。窗口不够时整条横滑，不再把码文挤成两三个字。
   */
  const COL_PEER = 'minmax(12rem, 1.35fr)'
  const COL_PIN = 'minmax(13.5rem, 1.2fr)'

  /** 单一网格：各列宽度由上下两行共同撑开，第 3/4/5 列上下控件同宽 */
  const stealthGridCols = () => {
    const cols = [COL_PEER, COL_PIN]
    if (props.onOpenLan || props.onInboundPolicyChange) cols.push('minmax(0,auto)')
    cols.push('minmax(0,auto)', 'minmax(0,auto)')
    if (props.onDisconnect && activeRemoteSession()) cols.push('minmax(0,auto)')
    return cols.join(' ')
  }

  const sideColBtn = [barBtnGhost, '!h-10 w-full min-w-0 !px-2'].join(' ')
  const pasteColBtn = [barBtnGhost, '!h-10 w-full min-w-0 !px-2.5'].join(' ')
  const connectColBtn =
    '!h-10 w-full min-w-0 !px-3 !text-sm !font-bold !rounded-xl !bg-[rgba(147,51,234,0.55)] !border !border-[rgba(255,255,255,0.14)] text-white'
  const shareColBtn = [barBtnGhost, '!h-10 w-full min-w-0 !px-3 !text-xs sm:!text-sm'].join(' ')
  const hasSideCol = () => Boolean(props.onOpenLan || props.onInboundPolicyChange)
  const hasDisconnectCol = () => Boolean(props.onDisconnect && activeRemoteSession())

  const peerInputClass = [inputChrome, 'font-mono tracking-[0.08em]'].join(' ')

  const localPlaceholder = () => (localLabel() ? '' : '登录后显示 8 位识别码')

  const applyPaste = (code: string, pin: string) => {
    form.applyPaste(code, pin)
  }

  return (
    <Show when={!isMobile()} fallback={<RemoteStarMapStealthBarMobile {...props} />}>
    <div class="w-full min-w-0 overflow-x-auto">
      <div
        class="grid gap-x-1.5 gap-y-2 items-center w-full min-w-max"
        style={{ 'grid-template-columns': stealthGridCols() }}
      >
        <Input
          glass
          size="sm"
          clearable
          pasteable={false}
          value={form.draft()}
          placeholder="对方码"
          prefixIcon="i-carbon-connect"
          onChange={form.onPeerChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter') form.submit()
          }}
          class={peerInputClass}
        />
        <Input
          glass
          size="sm"
          clearable
          pasteable={false}
          value={form.guestPin()}
          placeholder="口令"
          maxLength={12}
          prefixIcon="i-carbon-locked"
          onChange={form.onGuestPinChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter') form.submit()
          }}
          class={[inputChrome, 'font-mono tracking-[0.05em]'].join(' ')}
        />
        <Show when={hasSideCol()}>
          <Show when={props.onOpenLan} fallback={<div class="min-h-10 min-w-0" aria-hidden="true" />}>
            <Button type="button" glass size="sm" variant="primary" class={sideColBtn} icon="i-carbon-network-4" onClick={props.onOpenLan!}>
              局域网
            </Button>
          </Show>
        </Show>
        <Button type="button" glass size="sm" variant="primary" class={pasteColBtn} icon="i-carbon-paste" onClick={() => void pasteRemoteConnectFromClipboard(applyPaste)}>
          粘贴
        </Button>
        <Button
          type="button"
          glass
          size="sm"
          variant="primary"
          class={connectColBtn}
          loading={props.mode === 'connecting' || props.connecting}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            form.submit()
          }}
        >
          连接
        </Button>
        <Show when={hasDisconnectCol()}>
          <div class="min-h-10 min-w-0" aria-hidden="true" />
        </Show>

        <div class="col-span-full border-t border-[rgba(255,255,255,0.08)]" role="separator" />

        <Input
          glass
          size="sm"
          readOnly
          copyable={Boolean(localLabel())}
          copyTooltip="已复制本机 8 位识别码"
          value={localLabel()}
          placeholder={localPlaceholder()}
          prefixIcon="i-carbon-fingerprint-recognition"
          class={peerInputClass}
        />
        <Show when={inboundPin()} fallback={<div class="min-h-10 min-w-0" aria-hidden="true" />}>
          <Input
            glass
            size="sm"
            readOnly
            copyable
            copyText={inboundPin()}
            copyTooltip="已复制入站口令"
            value={inboundPin()}
            placeholder="入站口令"
            prefixIcon="i-carbon-password"
            class={[inputChrome, 'font-mono tracking-[0.05em]'].join(' ')}
          />
        </Show>
        <Show
          when={hasSideCol()}
          fallback={<div class="min-h-10 min-w-0" aria-hidden="true" />}
        >
          <Show
            when={props.onInboundPolicyChange && props.inboundPolicy}
            fallback={<div class="min-h-10 min-w-0" aria-hidden="true" />}
          >
            <RemoteStarMapInboundPolicy
              policy={props.inboundPolicy!}
              saving={props.inboundPolicySaving}
              onPolicyChange={props.onInboundPolicyChange!}
              fillTrigger
            />
          </Show>
        </Show>
        <Button type="button" glass size="sm" variant="primary" class={pasteColBtn} icon="i-carbon-qr-code" onClick={() => setTempDlg(true)}>
          连接码
        </Button>
        <Show when={props.onOpenDevices} fallback={<div class="min-h-10 min-w-0" aria-hidden="true" />}>
          <Button type="button" glass size="sm" variant="primary" class={shareColBtn} icon="i-carbon-devices" onClick={props.onOpenDevices}>
            我的设备
          </Button>
        </Show>
        <Show when={hasDisconnectCol()}>
          <Button
            size="sm"
            variant="danger"
            glass
            class={connectColBtn}
            icon="i-carbon-disconnect"
            confirmTitle="确定断开当前远控？对方将立刻失去控制"
            confirmOkVariant="danger"
            onConfirm={props.onDisconnect}
          >
            断开
          </Button>
        </Show>
      </div>
      <RemoteStarMapTempInviteDialog
        open={tempDlg()}
        code={tempCode()}
        generating={props.generating}
        onClose={() => setTempDlg(false)}
      />
    </div>
    </Show>
  )
}
