/**
 * RemotePairCard — 远程控制设备状态与配对码零件
 * 严格遵循 docs/standards/ 规范，单文件严格 ≤ 300 行，纯净浅色与 @xmcore/ui 规范
 */
import { createSignal, Show } from 'solid-js'
import { formatRemoteInviteCode, formatRemotePublicId, writeSystemClipboardText } from '@xmcore/utils'
import { Button, IconButton, Tooltip, toast } from '../../index'

export interface RemotePairCardProps {
  /** 当前本机设备名称 */
  deviceName: string
  /** 8 位固定识别码（纯数字，好友长期连接用） */
  publicId?: string
  /** 6 位临时邀请码（生成被控码等待时展示） */
  ephemeralInviteCode?: string
  /** 授权访问口令（字母+数字，无易混字符） */
  pairingPin?: string
  /** 在线状态 */
  isOnline: boolean
  /** 当前是否正处于被控制状态 */
  isControlled?: boolean
  /** 局域网真实 IPv4 列表 */
  localIps?: string[]
  /** 刷新临时密码回调 */
  onRefreshPin?: () => void
  /** 断开当前协助连接回调 */
  onStopControl?: () => void
  /** card=独立白卡；overlay=浮于星图的本机身份条 */
  variant?: 'card' | 'overlay'
  class?: string
}

export function RemotePairCard(props: RemotePairCardProps) {
  const [showPin, setShowPin] = createSignal(false)
  const overlay = () => (props.variant || 'card') === 'overlay'

  const handleCopyPublicId = async () => {
    const id = props.publicId?.trim()
    if (!id) return
    try {
    await writeSystemClipboardText(id).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      toast.success('固定识别码已复制')
    } catch {
      toast.error('复制失败，请手动选取')
    }
  }

  return (
    <div
      class={[
        overlay()
          ? 'rounded-2xl bg-[rgba(255,255,255,0.88)] border border-[rgba(var(--brand-rgb),0.16)] shadow-[0_8px_28px_rgba(15,23,42,0.07)] p-3.5'
          : 'rounded-2xl bg-white border border-slate-200 p-5 shadow-sm transition-all hover:shadow-md',
        props.class || '',
      ].join(' ')}
    >
      <div class={['flex items-center justify-between', overlay() ? 'mb-2.5' : 'mb-4']}>
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <span class="i-carbon-laptop text-base" />
          </div>
          <div class="min-w-0">
            <h4 class="text-sm font-bold text-slate-800 leading-tight truncate">
              {props.deviceName || '当前主机'}
            </h4>
            <div class="flex items-center gap-1.5 mt-0.5">
              <span
                class={[
                  'w-2 h-2 rounded-full',
                  props.isOnline ? 'bg-[var(--brand)] animate-pulse' : 'bg-slate-300',
                ]}
              />
              <span class="text-[11px] text-slate-400 truncate">
                {props.isControlled
                  ? '正在被远程控制'
                  : props.isOnline
                    ? '就绪，等待接入'
                    : '网络离线'}
              </span>
            </div>
          </div>
        </div>

        <Show when={props.isControlled}>
          <Button size="sm" variant="danger" icon="i-carbon-stop-outline" onClick={props.onStopControl}>
            挂起
          </Button>
        </Show>
      </div>

      <div
        class={[
          'rounded-xl p-2.5 mb-2',
          overlay()
            ? 'bg-[rgba(255,255,255,0.7)] border border-[rgba(var(--brand-rgb),0.12)]'
            : 'bg-slate-50 border border-slate-200 p-3 mb-3',
        ]}
      >
        <div class="flex items-center justify-between text-[10px] text-slate-400 mb-1">
          <span>固定识别码 · 8 位纯数字</span>
          <Show when={!overlay()}>
            <span>发给好友长期连接</span>
          </Show>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span
            class={[
              'font-mono font-extrabold tracking-wider text-slate-900 select-all',
              overlay() ? 'text-lg' : 'text-xl',
            ]}
          >
            {props.publicId ? formatRemotePublicId(props.publicId) : '---- ----'}
          </span>
          <Tooltip content="复制识别码">
            <IconButton
              size="sm"
              variant="outline"
              class="!h-7 !w-7 !border-slate-200"
              disabled={!props.publicId}
              onClick={handleCopyPublicId}
            >
              <span class="i-carbon-copy text-xs text-slate-600" />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      <Show when={props.ephemeralInviteCode}>
        <div
          class={[
            'rounded-xl p-2.5 mb-2 border border-[rgba(var(--brand-rgb),0.2)] bg-[var(--brand-10)]',
          ]}
        >
          <div class="text-[10px] text-slate-500 mb-1">临时邀请码 · 6 位纯数字（约 5 分钟有效）</div>
          <span class="font-mono font-bold text-[var(--brand)] tracking-wider select-all text-sm">
            {formatRemoteInviteCode(props.ephemeralInviteCode!)}
          </span>
        </div>
      </Show>

      <div class="grid grid-cols-2 gap-2 text-xs">
        <div
          class={[
            'rounded-xl p-2 flex items-center justify-between',
            overlay()
              ? 'bg-[rgba(255,255,255,0.7)] border border-slate-100'
              : 'bg-slate-50 border border-slate-200 p-2.5',
          ]}
        >
          <div class="min-w-0">
            <div class="text-[10px] text-slate-400">授权口令 · 6 位字母数字</div>
            <div class="font-mono text-xs font-bold text-slate-700 mt-0.5 select-all truncate">
              {showPin() ? props.pairingPin || '未设置' : '••••••'}
            </div>
          </div>
          <div class="flex items-center gap-0.5 shrink-0">
            <Tooltip content={showPin() ? '隐藏口令' : '显示口令'}>
              <IconButton
                size="sm"
                variant="ghost"
                class="!h-6 !w-6 text-slate-400"
                onClick={() => setShowPin(!showPin())}
              >
                <span class={showPin() ? 'i-carbon-view-off text-xs' : 'i-carbon-view text-xs'} />
              </IconButton>
            </Tooltip>
            <Show when={props.onRefreshPin}>
              <Tooltip content="刷新口令">
                <IconButton size="sm" variant="ghost" class="!h-6 !w-6 text-slate-400" onClick={props.onRefreshPin}>
                  <span class="i-carbon-renew text-xs" />
                </IconButton>
              </Tooltip>
            </Show>
          </div>
        </div>

        <div
          class={[
            'rounded-xl p-2',
            overlay()
              ? 'bg-[rgba(255,255,255,0.7)] border border-slate-100'
              : 'bg-slate-50 border border-slate-200 p-2.5',
          ]}
        >
          <div class="text-[10px] text-slate-400">局域网 IPv4</div>
          <div
            class="font-mono text-xs font-medium text-slate-700 mt-0.5 truncate"
            title={props.localIps?.join(', ')}
          >
            {props.localIps?.[0] || '127.0.0.1'}
          </div>
        </div>
      </div>
    </div>
  )
}
