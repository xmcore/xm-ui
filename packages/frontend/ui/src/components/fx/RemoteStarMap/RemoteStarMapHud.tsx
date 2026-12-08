/**
 * RemoteStarMapHud — 星控台纯 UI（无业务请求，由宿主注入回调）
 * variant=overlay：浮于地球之上的轻量指挥条，去掉厚重白卡片
 */
import { Show, createSignal, createMemo } from 'solid-js'
import {
  classifyRemoteConnectInput,
  isRemotePublicId,
  sanitizeGuestPinInput,
  sanitizeInviteInput,
  sanitizePublicIdInput,
  useMobile,
  type InboundGuestPolicy,
} from '@xmcore/utils'
import { Button } from '../../Button'
import { Input } from '../../Input'
import { toast } from '../../Toast'
import { RemoteStarMapStealthBar } from './RemoteStarMapStealthBar'
import type { RemoteHistoryOrbitItem } from './RemoteStarMapHistoryRibbon'
import type { AssistVisualMode } from './types'

export interface RemoteStarMapHudProps {
  mode: AssistVisualMode
  statusText: string
  statusOnline?: boolean
  inviteCode?: string
  error?: string
  connecting?: boolean
  generating?: boolean
  /** 本机 8 位固定识别码（可复制发给对方） */
  localPublicId?: string
  /** 本机被连入时的授权口令提示 */
  inboundPinHint?: string
  sessionTail?: string
  /** panel=独立白卡；overlay=浅色浮层；stealth=深空指挥条 */
  variant?: 'panel' | 'overlay' | 'stealth'
  onConnectCode: (code: string, guestPin?: string) => void | Promise<void>
  onGenerateHostCode: () => void
  onPrepareShare?: () => Promise<{
    inviteCode?: string
    publicId?: string
    guestPin?: string
  } | null>
  onOpenWol?: () => void
  onOpenLan?: () => void
  /** 打开同账号设备与最近连接 */
  onOpenDevices?: () => void
  onDisconnect?: () => void
  inboundPolicy?: InboundGuestPolicy
  inboundPolicySaving?: boolean
  onInboundPolicyChange?: (p: InboundGuestPolicy) => void
  historyOrbit?: RemoteHistoryOrbitItem[]
  onHistorySelect?: (publicId: string) => void
  onHistoryEdit?: (publicId: string) => void
  onHistoryDelete?: (publicId: string) => void
  class?: string
}

export function RemoteStarMapHud(props: RemoteStarMapHudProps) {
  const isMobile = useMobile()
  const [draft, setDraft] = createSignal('')
  const [guestPin, setGuestPin] = createSignal('')
  const overlay = () => (props.variant || 'panel') === 'overlay'
  const stealth = () => (props.variant || 'panel') === 'stealth'

  const needsGuestPin = createMemo(() => isRemotePublicId(draft()))

  const onDraftChange = (v: string | number) => {
    const raw = String(v || '')
    const kind = classifyRemoteConnectInput(raw.replace(/\s/g, ''))
    if (kind === 'public_id' || raw.replace(/\D/g, '').length > 6) {
      setDraft(sanitizePublicIdInput(raw))
    } else {
      setDraft(sanitizeInviteInput(raw))
    }
  }

  const submit = () => {
    const code = draft().trim()
    if (!code) {
      toast.warning('请先输入 6 位邀请码或 8 位固定识别码')
      return
    }
    const kind = classifyRemoteConnectInput(code)
    if (kind === 'invalid') {
      toast.error('格式不对：邀请码须 6 位、识别码须 8 位（均为 2–9 纯数字）')
      return
    }
    if (kind === 'public_id' && !guestPin().trim()) {
      toast.warning('连接识别码需同时填写对方的授权口令（6 位字母数字，不是邀请码）')
      return
    }
    if (code.length < 6) {
      toast.warning('邀请码须满 6 位，识别码须满 8 位')
      return
    }
    void props.onConnectCode(code, guestPin().trim() || undefined)
  }

  return (
    <section
      class={[
        stealth()
          ? 'bg-transparent shadow-none p-0 flex flex-col min-w-0 w-full'
          : overlay()
            ? 'rounded-2xl bg-[rgba(255,255,255,0.88)] border border-[rgba(var(--brand-rgb),0.18)] shadow-[0_8px_32px_rgba(15,23,42,0.08)] p-3 md:p-3.5 flex flex-col gap-2.5'
            : 'rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-5 flex flex-col gap-4',
        props.class,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Show when={stealth()}>
        <div
          class={[
            'w-full min-w-0 overflow-visible',
            isMobile()
              ? 'p-0 bg-transparent border-0 shadow-none'
              : 'rounded-2xl border border-[rgba(255,255,255,0.14)] bg-[rgba(10,8,18,0.42)] backdrop-blur-md p-2 md:p-2.5 shadow-[0_0_40px_rgba(147,51,234,0.18)]',
          ].join(' ')}
        >
          <RemoteStarMapStealthBar
            mode={props.mode}
            connecting={props.connecting}
            generating={props.generating}
            localPublicId={props.localPublicId}
            inviteCode={props.inviteCode}
            inboundPinHint={props.inboundPinHint}
            onConnectCode={props.onConnectCode}
            onGenerateHostCode={props.onGenerateHostCode}
            onPrepareShare={props.onPrepareShare}
            onDisconnect={props.onDisconnect}
            onOpenLan={props.onOpenLan}
            onOpenDevices={props.onOpenDevices}
            inboundPolicy={props.inboundPolicy}
            inboundPolicySaving={props.inboundPolicySaving}
            onInboundPolicyChange={props.onInboundPolicyChange}
          />
        </div>
      </Show>

      <Show when={!stealth()}>
      <div class="flex flex-wrap items-center gap-2 md:gap-3">
        <div class="flex items-center gap-2 min-w-0">
          <span
            class={[
              'w-2 h-2 rounded-full shrink-0',
              props.statusOnline
                ? 'bg-[var(--brand)] shadow-[0_0_8px_rgba(var(--brand-rgb),0.55)]'
                : 'bg-slate-300',
            ]}
          />
          <span
            class={[
              'truncate',
              overlay() ? 'text-xs font-semibold text-slate-700' : 'text-sm font-medium text-slate-600',
            ]}
          >
            {props.statusText}
          </span>
          <Show when={props.sessionTail}>
            <span class="text-[10px] font-mono text-slate-400 bg-[rgba(255,255,255,0.8)] px-1.5 py-0.5 rounded shrink-0 border border-slate-100">
              {props.sessionTail}
            </span>
          </Show>
        </div>

        <div class="ml-auto flex items-center gap-1.5 shrink-0">
          <Show when={props.onOpenWol}>
            <Button size="sm" variant="ghost" icon="i-carbon-power" onClick={props.onOpenWol}>
              {overlay() ? '唤醒' : '远程唤醒'}
            </Button>
          </Show>
          <Show
            when={
              props.onDisconnect &&
              (props.mode === 'connected' || props.mode === 'hosting' || props.mode === 'connecting')
            }
          >
            <Button
              size="sm"
              variant="danger"
              icon="i-carbon-disconnect"
              confirmTitle="确定断开当前远控会话？"
              confirmDescription="断开后对方将立即失去控制，网线会话结束。"
              confirmOkVariant="danger"
              onConfirm={props.onDisconnect}
            >
              断开
            </Button>
          </Show>
        </div>
      </div>

      <div class="text-[10px] text-slate-500 leading-relaxed">
        <strong class="text-slate-700">6 位邀请码</strong>：纯数字，临时被控用；
        <strong class="text-slate-700 ml-1">8 位识别码</strong>：纯数字固定号，须另填授权口令。
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex flex-col sm:flex-row sm:items-center gap-2">
          <div class="flex-1 min-w-0">
            <Input
              size="sm"
              clearable
              value={draft()}
              onChange={onDraftChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submit()
              }}
              placeholder="6 位邀请码 或 8 位识别码（纯数字）"
              class="font-mono tracking-[0.12em] text-center sm:text-left"
              prefixIcon="i-carbon-connect"
            />
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="primary"
              icon="i-carbon-arrow-right"
              loading={props.mode === 'connecting' || props.connecting}
              onClick={submit}
            >
              {overlay() ? '建立隐身连接' : '连接'}
            </Button>
            <Button
              size="sm"
              variant="outline"
              icon="i-carbon-share-knowledge"
              onClick={props.onGenerateHostCode}
            >
              被控码
            </Button>
          </div>
        </div>

        <Show when={needsGuestPin()}>
          <Input
            size="sm"
            clearable
            value={guestPin()}
            onChange={(v) => setGuestPin(sanitizeGuestPinInput(String(v || '')))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit()
            }}
            placeholder="对方授权口令（字母+数字，非邀请码）"
            maxLength={12}
            class="font-mono text-xs border-[rgba(var(--brand-rgb),0.35)] bg-[var(--brand-10)] text-center sm:text-left"
            prefixIcon="i-carbon-password"
          />
        </Show>
      </div>
      </Show>

      <Show when={!stealth() && props.mode === 'hosting' && props.inviteCode}>
        <div class="flex items-center gap-2 rounded-xl bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] px-3 py-1.5 text-xs">
          <span class="i-carbon-qr-code text-[var(--brand)] text-sm shrink-0" />
          <span class="text-slate-600">临时邀请码</span>
          <span class="font-mono font-bold text-[var(--brand)] tracking-wider select-all">
            {props.inviteCode}
          </span>
        </div>
      </Show>

      <Show when={props.error && stealth()}>
        <div class="mt-2 flex items-center gap-2 rounded-xl text-xs font-semibold px-3 py-1.5 bg-[rgba(127,29,29,0.32)] text-[#FCA5A5] border border-[rgba(248,113,113,0.35)] backdrop-blur-md">
          <span class="i-carbon-warning text-sm shrink-0" />
          {props.error}
        </div>
      </Show>

      <Show when={props.error && !stealth()}>
        <div
          class={[
            'flex items-center gap-2 rounded-xl text-xs font-bold px-3 py-1.5',
            stealth()
              ? 'bg-[rgba(127,29,29,0.35)] text-[#FCA5A5] border border-[rgba(248,113,113,0.4)]'
              : 'bg-[rgba(239,68,68,0.08)] text-red-500 border border-red-100',
          ].join(' ')}
        >
          <span class="i-carbon-warning text-sm shrink-0" />
          {props.error}
        </div>
      </Show>
    </section>
  )
}
