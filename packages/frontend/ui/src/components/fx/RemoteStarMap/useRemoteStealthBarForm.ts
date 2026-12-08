/**
 * 星控 Stealth 指挥条 — 连接码/口令表单状态（桌面网格与移动 Dialog 共用）
 */
import { createSignal } from 'solid-js'
import {
  classifyRemoteConnectInput,
  sanitizeGuestPinInput,
  sanitizeInviteInput,
  sanitizePublicIdInput,
} from '@xmcore/utils'
import { toast } from '../../Toast'

export function useRemoteStealthBarForm(
  onConnectCode: (code: string, guestPin?: string) => void | Promise<void>
) {
  const [draft, setDraft] = createSignal('')
  const [guestPin, setGuestPin] = createSignal('')

  const onPeerChange = (v: string | number) => {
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
    const pin = guestPin().trim()
    if (!code) {
      toast.warning(pin ? '请先填写对方发来的连接码' : '请填写连接码；设备号 8 位时还要填密码')
      return false
    }
    const kind = classifyRemoteConnectInput(code)
    if (kind === 'invalid') {
      toast.error('连接码须 6 位，设备号须 8 位（数字 2–9）')
      return false
    }
    if (kind === 'public_id' && !guestPin().trim()) {
      toast.warning('设备号连接须同时填写对方密码')
      return false
    }
    if ((kind === 'invite' && code.length < 6) || (kind === 'public_id' && code.length < 8)) {
      toast.warning(kind === 'invite' ? '连接码须满 6 位' : '设备号须满 8 位')
      return false
    }
    const pinFor = kind === 'invite' ? '' : guestPin().trim()
    void onConnectCode(code, pinFor || undefined)
    return true
  }

  const applyPaste = (code: string, pin: string) => {
    setDraft(code)
    if (pin) setGuestPin(pin)
  }

  return {
    draft,
    setDraft,
    guestPin,
    setGuestPin,
    onPeerChange,
    onGuestPinChange: (v: string | number) => setGuestPin(sanitizeGuestPinInput(String(v || ''))),
    submit,
    applyPaste,
  }
}