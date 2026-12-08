/**
 * 星码行空 · 人机可读凭证规范（识别码 / 邀请码 / 授权口令）
 * 识别码与邀请码：纯数字（字符集 2–9，排除 0/1）；授权口令：无歧义字母数字。
 */

/** 远程固定识别码：8 位纯数字（生成时排除 0、1，减少误读） */
export const REMOTE_PUBLIC_ID_DIGITS = '23456789' as const

/** 临时邀请码：6 位纯数字（同上） */
export const REMOTE_INVITE_DIGITS = REMOTE_PUBLIC_ID_DIGITS

/** 系统随机授权口令字母表（无歧义） */
export const UNAMBIGUOUS_ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' as const

const REMOTE_PUBLIC_ID_REGEX = /^[23456789]{8}$/
const REMOTE_INVITE_REGEX = /^[23456789]{6}$/

export function normHumanCode(raw: string): string {
  return raw.trim().replace(/\s+/g, '')
}

export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, '')
}

export function isRemotePublicId(raw: string): boolean {
  const d = digitsOnly(raw)
  return REMOTE_PUBLIC_ID_REGEX.test(d)
}

export function isRemoteInviteCode(raw: string): boolean {
  const d = digitsOnly(raw)
  return REMOTE_INVITE_REGEX.test(d)
}

export function classifyRemoteConnectInput(raw: string): 'public_id' | 'invite' | 'invalid' {
  const d = digitsOnly(raw)
  if (REMOTE_PUBLIC_ID_REGEX.test(d)) return 'public_id'
  if (REMOTE_INVITE_REGEX.test(d)) return 'invite'
  return 'invalid'
}

export function formatRemotePublicId(code: string): string {
  const d = digitsOnly(code)
  if (d.length === 8) return `${d.slice(0, 4)} ${d.slice(4)}`
  return d
}

export function formatRemoteInviteCode(code: string): string {
  const d = digitsOnly(code)
  if (d.length === 6) return `${d.slice(0, 3)} ${d.slice(3)}`
  return d
}

export function sanitizePublicIdInput(raw: string, maxLen = 8): string {
  return digitsOnly(raw).slice(0, maxLen)
}

export function sanitizeInviteInput(raw: string, maxLen = 6): string {
  return digitsOnly(raw).slice(0, maxLen)
}

export function sanitizeGuestPinInput(raw: string, maxLen = 12): string {
  const upper = raw.toUpperCase()
  let out = ''
  for (const ch of upper) {
    if (UNAMBIGUOUS_ALPHA.includes(ch)) out += ch
    if (out.length >= maxLen) break
  }
  return out
}

export function isValidGuestPinPlaintext(pin: string): boolean {
  const p = pin.trim().toUpperCase()
  if (p.length < 4 || p.length > 12) return false
  return [...p].every((ch) => UNAMBIGUOUS_ALPHA.includes(ch))
}

function randomFromAlphabet(alphabet: string, len: number): string {
  const chars = [...alphabet]
  const out: string[] = []
  const bytes = new Uint8Array(len)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
    for (let i = 0; i < len; i++) out.push(chars[bytes[i]! % chars.length]!)
  } else {
    for (let i = 0; i < len; i++) out.push(chars[Math.floor(Math.random() * chars.length)]!)
  }
  return out.join('')
}

export function randomRemoteInviteCode(): string {
  return randomFromAlphabet(REMOTE_INVITE_DIGITS, 6)
}

export function randomGuestPinCode(): string {
  return randomFromAlphabet(UNAMBIGUOUS_ALPHA, 6)
}

/** @deprecated 使用 isRemotePublicId */
export function isLikelyRemotePublicId(raw: string): boolean {
  return isRemotePublicId(raw)
}

export type RemotePasteKind = 'invite' | 'public_id'

export interface RemotePastePayload {
  code: string
  pin: string
  kind: RemotePasteKind
}

/** 从微信/聊天剪贴板文本解析对方码与口令（供主控端一键粘贴） */
export function parseRemotePastePayload(raw: string): RemotePastePayload | null {
  const text = raw.trim()
  if (!text) return null

  const labeledInvite = text.match(/(?:连接码|邀请码|临时码)[：:\s]*([2-9]{6})/i)
  const labeledId = text.match(/(?:设备号|识别码|本机码)[：:\s]*([2-9]{8})/i)
  const labeledPin = text.match(/(?:密码|口令|授权口令)[：:\s]*([2-9A-HJ-NP-Z]{4,12})/i)

  let code = labeledInvite?.[1] || labeledId?.[1]
  let pin = labeledPin?.[1] ? sanitizeGuestPinInput(labeledPin[1]) : ''

  if (!code) {
    const eight = text.match(/\b([2-9]{8})\b/)
    const six = text.match(/\b([2-9]{6})\b/)
    code = eight?.[1] || six?.[1]
  }

  if (!pin) {
    const tokens = text.match(/\b([2-9A-HJ-NP-Z]{4,12})\b/gi) || []
    for (const token of tokens) {
      const upper = token.toUpperCase()
      if (digitsOnly(upper).length === upper.length) continue
      if (isValidGuestPinPlaintext(upper)) {
        pin = sanitizeGuestPinInput(upper)
        break
      }
    }
  }

  if (!code) return null
  const kind = classifyRemoteConnectInput(code)
  if (kind === 'invalid') return null
  return {
    code: kind === 'public_id' ? sanitizePublicIdInput(code) : sanitizeInviteInput(code),
    pin,
    kind,
  }
}

/** 临时 6 位连接码等待窗（与 xmcore-user remote_sessions.expires_at 默认一致） */
export const REMOTE_INVITE_WAIT_MINUTES = 5

export type RemoteGuestPinMode = 'off' | 'fixed' | 'rotating' | 'single_use' | 'daily'

/** 首页底栏三档口令策略（与 guest_pin_mode 子集对齐） */
export type InboundGuestPolicy = 'fixed' | 'daily' | 'single_use'

/** 6 位连接码对外说明 */
export function describeRemoteInvitePolicy(): string {
  return `${REMOTE_INVITE_WAIT_MINUTES} 分钟内有效，连上即失效。`
}

/** 8 位设备号 + 口令策略对外说明 */
export function describeRemoteGuestPinPolicy(mode: RemoteGuestPinMode): string {
  switch (mode) {
    case 'fixed':
      return '口令长期有效。'
    case 'daily':
      return '口令今日有效，明日需重新复制。'
    case 'rotating':
      return '口令可多次使用，更换后立即失效。'
    case 'single_use':
      return '口令连一次即作废。'
    default:
      return '请开启口令后再分享备用设备号。'
  }
}

/** 被控方一键复制 — 白话文案，优先 6 位连接码 */
export function formatRemoteShareClipboard(opts: {
  inviteCode?: string
  publicId?: string
  guestPin?: string
  guestPinMode?: RemoteGuestPinMode
}): string | null {
  const invite = opts.inviteCode?.trim()
  const id = opts.publicId?.trim()
  const pin = opts.guestPin?.trim()
  if (!invite && !(id && pin)) return null
  const lines: string[] = ['【星控】对方连我：']
  if (invite) {
    lines.push(`连接码 ${invite}`)
    lines.push('填「对方发的码」即可，不用口令。')
    lines.push(`（${describeRemoteInvitePolicy()}）`)
  }
  if (id && pin) {
    if (invite) lines.push('')
    lines.push(`备用：设备号 ${id}  密码 ${pin}`)
    lines.push('左栏填「设备号」、右栏填「密码」；勿与 6 位连接码混填。')
    lines.push(`（设备号长期不变；${describeRemoteGuestPinPolicy(opts.guestPinMode ?? 'single_use')}）`)
  }
  return lines.join('\n')
}
