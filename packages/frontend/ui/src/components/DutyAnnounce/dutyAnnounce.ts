/** 到点播报：本机语音、提前量、是否通知卡片上的承办人。各业务共用，不绑具体行业。 */

export interface DutyAnnounceValue {
  enabled: boolean
  voiceUri: string
  leadMinutes: number
  notifyAssignee: boolean
}

export const DUTY_LEAD_OPTIONS = [
  { label: '提前 15 分钟', value: '15' },
  { label: '提前 30 分钟', value: '30' },
  { label: '提前 1 小时', value: '60' },
  { label: '提前 2 小时', value: '120' },
]

export function listLocalVoices(): { label: string; value: string }[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return []
  return window.speechSynthesis.getVoices().map((v) => ({
    label: v.lang ? `${v.name}（${v.lang}）` : v.name,
    value: v.voiceURI,
  }))
}

/** 用本机语音播报一句。voiceUri 为空时用系统默认中文音色。 */
export function speakDuty(text: string, voiceUri: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text.trim()) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text.trim())
  utterance.lang = 'zh-CN'
  const voice = window.speechSynthesis.getVoices().find((v) => v.voiceURI === voiceUri)
  if (voice) utterance.voice = voice
  window.speechSynthesis.speak(utterance)
}

/** 现在是否落在「开始前 lead 分钟」到「开始后 15 分钟」之间 */
export function dutyWindowOpen(startIso: string, leadMinutes: number, now = Date.now()): boolean {
  const start = Date.parse(startIso)
  if (!Number.isFinite(start)) return false
  const lead = Math.max(1, leadMinutes) * 60_000
  return now >= start - lead && now <= start + 15 * 60_000
}
