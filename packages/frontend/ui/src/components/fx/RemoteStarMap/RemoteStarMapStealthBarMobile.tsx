/**
 * Stealth 指挥条 — 移动端仅图标坞，详情进 @xmcore/ui Dialog
 */
import { Show, createSignal, onSettled } from 'solid-js'
import { Button } from '../../Button'
import { Dialog } from '../../Dialog'
import { IconButton } from '../../IconButton'
import { Input } from '../../Input'
import { pasteRemoteConnectFromClipboard } from './remoteStealthBarClipboard'
import { RemoteStarMapInboundPolicy } from './RemoteStarMapInboundPolicy'
import { RemoteStarMapTempInviteDialog } from './RemoteStarMapTempInviteDialog'
import { useRemoteStealthBarForm } from './useRemoteStealthBarForm'
import type { RemoteStarMapStealthBarProps } from './RemoteStarMapStealthBar'

const dockIcon =
  '!rounded-xl !border !border-[rgba(255,255,255,0.16)] !bg-[rgba(147,51,234,0.38)] hover:!bg-[rgba(147,51,234,0.52)] text-white'

const glassInput =
  'min-w-0 w-full [&_input]:!text-sm [&_input]:!rounded-xl [&_input]:!bg-[rgba(255,255,255,0.06)]'

export function RemoteStarMapStealthBarMobile(props: RemoteStarMapStealthBarProps) {
  const [outOpen, setOutOpen] = createSignal(false)
  const [inOpen, setInOpen] = createSignal(false)
  const [tempDlg, setTempDlg] = createSignal(false)

  const form = useRemoteStealthBarForm(props.onConnectCode)

  onSettled(() => {
    props.onGenerateHostCode()
  })

  const activeRemoteSession = () => props.mode === 'connected' || props.mode === 'connecting'
  const localLabel = () => props.localPublicId?.trim() || ''
  const inboundPin = () => props.inboundPinHint?.trim() || ''
  const tempCode = () => props.inviteCode?.trim() || ''

  const connectFromDialog = () => {
    if (form.submit()) setOutOpen(false)
  }

  return (
  <>
      <div class="flex items-center justify-center gap-2 w-full min-w-0 flex-wrap">
        <IconButton
          icon="i-carbon-connect"
          size="sm"
          variant="ghost"
          class={dockIcon}
          tooltip="连接对方"
          tooltipPlacement="top"
          onClick={() => setOutOpen(true)}
        />
        <IconButton
          icon="i-carbon-fingerprint-recognition"
          size="sm"
          variant="ghost"
          class={dockIcon}
          tooltip="本机被连"
          tooltipPlacement="top"
          onClick={() => setInOpen(true)}
        />
        <Show when={props.onOpenLan}>
          <IconButton
            icon="i-carbon-network-4"
            size="sm"
            variant="ghost"
            class={dockIcon}
            tooltip="局域网"
            tooltipPlacement="top"
            onClick={props.onOpenLan}
          />
        </Show>
        <Show when={props.onOpenDevices}>
          <IconButton
            icon="i-carbon-devices"
            size="sm"
            variant="ghost"
            class={dockIcon}
            tooltip="我的设备"
            tooltipPlacement="top"
            onClick={props.onOpenDevices}
          />
        </Show>
        <IconButton
          icon="i-carbon-paste"
          size="sm"
          variant="ghost"
          class={dockIcon}
          tooltip="粘贴连接信息"
          tooltipPlacement="top"
          onClick={() => void pasteRemoteConnectFromClipboard(form.applyPaste)}
        />
        <Show when={props.onDisconnect && activeRemoteSession()}>
          <IconButton
            icon="i-carbon-disconnect"
            size="sm"
            variant="ghost"
            class={`${dockIcon} !text-red-200`}
            tooltip="断开远控"
            tooltipPlacement="top"
            confirmTitle="确定断开当前远控？"
            confirmOkVariant="danger"
            onConfirm={props.onDisconnect}
          />
        </Show>
      </div>

      <Dialog
        open={outOpen()}
        onClose={() => setOutOpen(false)}
        title="连接对方设备"
        hideHeader
        size="lg"
        solidBg
        noMaskBlur
        okText="连接"
        cancelText="取消"
        onOk={connectFromDialog}
        okLoading={props.mode === 'connecting' || props.connecting}
      >
        <h3 class="text-sm font-bold text-slate-900 mb-2">连接对方设备</h3>
        <ul class="text-xs text-slate-500 mb-3 list-disc pl-4 space-y-0.5">
          <li>6 位为临时邀请码，8 位为固定识别码（须带口令）</li>
        </ul>
        <div class="flex flex-col gap-3">
          <Input
            size="sm"
            clearable
            value={form.draft()}
            placeholder="对方连接码或 8 位识别码"
            prefixIcon="i-carbon-connect"
            onChange={form.onPeerChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') connectFromDialog()
            }}
            class={glassInput}
          />
          <Input
            size="sm"
            clearable
            value={form.guestPin()}
            placeholder="对方口令（识别码时必填）"
            maxLength={12}
            prefixIcon="i-carbon-locked"
            onChange={form.onGuestPinChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') connectFromDialog()
            }}
            class={glassInput}
          />
        </div>
      </Dialog>

      <Dialog
        open={inOpen()}
        onClose={() => setInOpen(false)}
        title="本机被连入"
        hideHeader
        size="lg"
        solidBg
        noMaskBlur
        cancelText="关闭"
      >
        <h3 class="text-sm font-bold text-slate-900 mb-2">本机被连入</h3>
        <div class="flex flex-col gap-3">
          <Input
            size="sm"
            readOnly
            copyable={Boolean(localLabel())}
            copyTooltip="已复制本机识别码"
            value={localLabel()}
            placeholder="登录后显示 8 位识别码"
            prefixIcon="i-carbon-fingerprint-recognition"
            class={glassInput}
          />
          <Show when={inboundPin()}>
            <Input
              size="sm"
              readOnly
              copyable
              copyText={inboundPin()}
              copyTooltip="已复制入站口令"
              value={inboundPin()}
              placeholder="入站口令"
              prefixIcon="i-carbon-password"
              class={glassInput}
            />
          </Show>
          <Show when={props.onInboundPolicyChange && props.inboundPolicy}>
            <RemoteStarMapInboundPolicy
              policy={props.inboundPolicy!}
              saving={props.inboundPolicySaving}
              onPolicyChange={props.onInboundPolicyChange!}
            />
          </Show>
          <Button size="sm" variant="outline" icon="i-carbon-qr-code" onClick={() => setTempDlg(true)}>
            临时连接码
          </Button>
        </div>
      </Dialog>

      <RemoteStarMapTempInviteDialog
        open={tempDlg()}
        code={tempCode()}
        generating={props.generating}
        onClose={() => setTempDlg(false)}
      />
    </>
  )
}