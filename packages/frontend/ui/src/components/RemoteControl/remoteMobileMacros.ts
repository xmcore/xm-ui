/**
 * 移动端控制坞「一键宏」钉选（阶段 5），持久化于 localStorage
 */
import { REMOTE_SHORTCUTS } from './remoteToolbarShared'

export const DEFAULT_MOBILE_MACRO_PINS = ['win_d', 'alt_tab', 'task_mgr'] as const
export const MOBILE_MACRO_STORAGE_KEY = 'xm_remote_mobile_macro_pins'
export const MOBILE_MACRO_PIN_LIMIT = 3

const ALLOWED = new Set(REMOTE_SHORTCUTS.map((s) => s.action))

export function readRemoteMobileMacroPins(): string[] {
  try {
    const raw = localStorage.getItem(MOBILE_MACRO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        return parsed
          .filter((x): x is string => typeof x === 'string' && ALLOWED.has(x))
          .slice(0, MOBILE_MACRO_PIN_LIMIT)
      }
    }
  } catch {
    /* 忽略损坏项 */
  }
  return [...DEFAULT_MOBILE_MACRO_PINS]
}

export function writeRemoteMobileMacroPins(actions: string[]): void {
  const next = actions.filter((a) => ALLOWED.has(a)).slice(0, MOBILE_MACRO_PIN_LIMIT)
  if (next.length === 0) return
  try {
    localStorage.setItem(MOBILE_MACRO_STORAGE_KEY, JSON.stringify(next))
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('xm-remote-macro-pins-changed'))
    }
  } catch {
    /* 隐私模式等 */
  }
}

export function remoteMobileMacroShortcuts() {
  const pins = readRemoteMobileMacroPins()
  const map = new Map(REMOTE_SHORTCUTS.map((s) => [s.action, s]))
  return pins.map((a) => map.get(a)).filter(Boolean) as (typeof REMOTE_SHORTCUTS)[number][]
}