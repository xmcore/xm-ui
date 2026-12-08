/**
 * 远控工具栏（桌面顶栏 / 移动端控制坞）共用的静态选项，保证两端文案与动作一致
 */
import type { RemoteQualityLevel } from './types'

export const REMOTE_QUALITY_LABELS: Record<RemoteQualityLevel, string> = {
  smooth: '流畅 (720P)',
  balanced: '均衡 (1080P)',
  hd: '超清 (2K)',
  lossless: '原画 (无损)',
}

export const REMOTE_QUALITY_SHORT = [
  { value: 'smooth', label: '流畅' },
  { value: 'balanced', label: '均衡' },
  { value: 'hd', label: '超清' },
  { value: 'lossless', label: '原画' },
]

/** action 与被控端 `xm-core::remote_control` 的 shortcut 动作名一一对应 */
export const REMOTE_SHORTCUTS = [
  { label: 'Ctrl + Alt + Del', short: 'Ctrl+Alt+Del', action: 'ctrl_alt_del', icon: 'i-carbon-locked' },
  { label: '显示桌面 (Win + D)', short: '显示桌面', action: 'win_d', icon: 'i-carbon-screen' },
  { label: '任务管理器 (Ctrl+Shift+Esc)', short: '任务管理器', action: 'task_mgr', icon: 'i-carbon-activity' },
  { label: '切换应用 (Alt + Tab)', short: '切换应用', action: 'alt_tab', icon: 'i-carbon-switcher' },
  { label: '资源管理器 (Win + E)', short: '资源管理器', action: 'win_e', icon: 'i-carbon-folder' },
  { label: '锁定屏幕 (Win + L)', short: '锁定屏幕', action: 'lock_screen', icon: 'i-carbon-password' },
]

/** 移动端控制坞：可粘滞的修饰键（点亮后与下一个按键组成组合键） */
export const REMOTE_MOD_KEYS = [
  { label: 'Ctrl', key: 'Control', code: 'ControlLeft' },
  { label: 'Alt', key: 'Alt', code: 'AltLeft' },
  { label: 'Shift', key: 'Shift', code: 'ShiftLeft' },
  { label: 'Win', key: 'Meta', code: 'MetaLeft' },
]

/** 移动端控制坞：手机软键盘上没有的功能键 */
export const REMOTE_FN_KEYS: { label?: string; icon?: string; key: string; code: string }[] = [
  { label: 'Esc', key: 'Escape', code: 'Escape' },
  { label: 'Tab', key: 'Tab', code: 'Tab' },
  { icon: 'i-carbon-arrow-left', key: 'ArrowLeft', code: 'ArrowLeft' },
  { icon: 'i-carbon-arrow-up', key: 'ArrowUp', code: 'ArrowUp' },
  { icon: 'i-carbon-arrow-down', key: 'ArrowDown', code: 'ArrowDown' },
  { icon: 'i-carbon-arrow-right', key: 'ArrowRight', code: 'ArrowRight' },
  { label: '退格', key: 'Backspace', code: 'Backspace' },
  { label: '回车', key: 'Enter', code: 'Enter' },
  { label: 'Del', key: 'Delete', code: 'Delete' },
  { label: 'Home', key: 'Home', code: 'Home' },
  { label: 'End', key: 'End', code: 'End' },
]

/**
 * 粘滞修饰键点亮时输入单个字母 / 数字：按物理键位下发，组合键（如 Ctrl+C）才能成立；
 * 其余情况返回 null，整段文字走 text 事件直接上屏。
 */
export function remoteChordCodeFor(text: string): string | null {
  if (text.length !== 1) return null
  if (/[0-9]/.test(text)) return `Digit${text}`
  if (/[a-z]/i.test(text)) return `Key${text.toUpperCase()}`
  return null
}
