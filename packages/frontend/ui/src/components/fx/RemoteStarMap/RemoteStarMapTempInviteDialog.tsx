/**
 * 临时 6 位连接码 — 标准 Dialog 三段式 + @xmcore/ui Input（禁用 glass 继承）
 */
import { Show } from 'solid-js'
import { Dialog } from '../../Dialog'
import { Input } from '../../Input'
import { GlassProvider } from '../../../contexts/GlassContext'
import { describeRemoteInvitePolicy } from '@xmcore/utils'
import { copyTextToClipboard } from '../../Input.helpers'
import { toast } from '../../Toast'

export interface RemoteStarMapTempInviteDialogProps {
  open: boolean
  code: string
  generating?: boolean
  onClose: () => void
}

export function RemoteStarMapTempInviteDialog(props: RemoteStarMapTempInviteDialogProps) {
  const display = () => {
    if (props.code) return props.code
    if (props.generating) return '正在生成…'
    return '稍候再打开'
  }

  const handleCopy = async () => {
    const c = props.code.trim()
    if (!c) {
      toast.info('连接码尚未就绪')
      return
    }
    const ok = await copyTextToClipboard(`连接码 ${c}`)
    if (ok) toast.success('已复制连接码')
    else toast.error('复制失败')
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="今日连接码"
      description={`对方填「对方发的码」即可。（${describeRemoteInvitePolicy()}）`}
      width="400px"
      solidBg
      noMaskBlur
      cancelText="关闭"
      okText="复制连接码"
      okLoading={props.generating}
      onOk={() => void handleCopy()}
    >
      <GlassProvider glass={false}>
        <div class="flex flex-col gap-2 min-w-0">
          <div class="flex items-center gap-2 min-w-0 w-full">
            <span class="text-sm font-medium text-[var(--text-secondary)] shrink-0 whitespace-nowrap">
              连接码
            </span>
            <Input
              glass={false}
              size="sm"
              readOnly
              copyable={Boolean(props.code)}
              copyText={props.code}
              copyTooltip="已复制连接码"
              value={display()}
              class="flex-1 min-w-0 font-mono [&_input]:!text-center [&_input]:!text-base [&_input]:!font-bold [&_input]:!tracking-widest [&_input]:!text-[var(--text-primary,#0f172a)]"
            />
          </div>
          <Show when={!props.code && props.generating}>
            <p class="text-xs text-[var(--text-muted)]">登录后会自动生成，请稍候…</p>
          </Show>
        </div>
      </GlassProvider>
    </Dialog>
  )
}
