import {
  formatRemoteShareClipboard,
  type RemoteGuestPinMode,
  isTauri,
  parseRemotePastePayload,
  readSystemClipboardText,
} from '@xmcore/utils'
import { copyTextToClipboard } from '../../Input.helpers'
import { toast } from '../../Toast'

export type RemoteShareSnapshot = {
  inviteCode?: string
  publicId?: string
  guestPin?: string
  guestPinMode?: RemoteGuestPinMode
}

export async function pasteRemoteConnectFromClipboard(
  apply: (code: string, pin: string) => void,
) {
  try {
    const text = await readSystemClipboardText()
    const parsed = parseRemotePastePayload(text)
    if (!parsed) {
      toast.warning('未识别到邀请码/识别码，请让对方点「复制发给对方」后再粘贴')
      return
    }
    apply(parsed.code, parsed.pin)
    toast.success(
      parsed.kind === 'invite'
        ? '已填入对方邀请码'
        : parsed.pin
          ? '已填入对方识别码与口令'
          : '已填入识别码，请补全口令',
    )
  } catch {
    toast.warning(
      isTauri()
        ? '读取剪贴板失败，请升级至最新桌面包或稍后重试'
        : '读取剪贴板失败：Web 端需在地址栏站点设置中允许剪贴板；桌面端请使用最新客户端',
    )
  }
}

export async function copyRemoteShareForPeer(
  prepare: () => Promise<RemoteShareSnapshot | null | undefined>,
) {
  const snap = await prepare()
  if (!snap) return
  const text = formatRemoteShareClipboard(snap)
  if (!text) {
    toast.warning('暂时无法生成连接信息，请稍后重试')
    return
  }
  const ok = await copyTextToClipboard(text)
  if (ok) toast.success('已复制，直接发给对方即可')
  else toast.error('复制失败，请手动复制')
}
