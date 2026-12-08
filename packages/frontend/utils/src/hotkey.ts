import { isBrowser } from './index.ts';
export interface HotkeyBinding {
  /** 快捷键组合，例如 "k"、"cmd+k"、"ctrl+k"、"escape" */
  key: string
  /** 触发回调 */
  callback: (e: KeyboardEvent) => void
  /** 功能描述 */
  description?: string
  /** 是否拦截默认行为，默认 true */
  preventDefault?: boolean
  /** 当聚焦在 input/textarea 等输入框时，是否依然允许触发，默认 false */
  allowInInputs?: boolean
}

const registry = new Map<string, HotkeyBinding[]>()
let isInitialized = false

/**
 * 规整快捷键名称（排序修饰键组合，如将 "k+ctrl" 规整为 "ctrl+k"）
 */
function normalizeKeyCombination(keyCombo: string): string {
  return keyCombo
    .toLowerCase()
    .replace('meta', 'cmd')
    .split('+')
    .sort()
    .join('+')
}

/**
 * 全局键盘事件监听分发中心
 */
function handleGlobalKeyDown(e: KeyboardEvent) {
  if (typeof window === 'undefined') return

  // 1. 提取当前按下的组合键修饰符
  const modifiers: string[] = []
  if (e.ctrlKey) modifiers.push('ctrl')
  if (e.altKey) modifiers.push('alt')
  if (e.shiftKey) modifiers.push('shift')
  if (e.metaKey) modifiers.push('cmd')

  const keyName = e.key.toLowerCase()
  const rawCombo = [...modifiers, keyName].join('+')
  const normalizedCombo = normalizeKeyCombination(rawCombo)

  // 2. 输入焦点防误触拦截 (Focus Mask 防护)
  const activeEl = document.activeElement
  const isInputActive = activeEl && (
    activeEl.tagName === 'INPUT' ||
    activeEl.tagName === 'TEXTAREA' ||
    (activeEl as HTMLElement).isContentEditable
  )

  const bindings = registry.get(normalizedCombo)
  if (!bindings || bindings.length === 0) return

  // 3. 倒序分发（优先触发后注册的，如弹窗内的覆盖快捷键），匹配即熔断
  for (let i = bindings.length - 1; i >= 0; i--) {
    const binding = bindings[i]

    // 如果当前正在输入且当前快捷键未声明允许在输入框中触发
    if (isInputActive && !binding.allowInInputs) {
      // 仅放行包含 ctrl/cmd 的系统级组合快捷键（如 cmd+k），拦截单字符或 shift/alt 快捷键
      const isSystemHotkey = e.ctrlKey || e.metaKey
      if (!isSystemHotkey) {
        continue
      }
    }

    if (binding.preventDefault !== false) {
      e.preventDefault()
    }
    binding.callback(e)
    break // 熔断，避免向上透传
  }
}

/**
 * 注册全局快捷键，并返回退订函数
 * 
 * @param binding 快捷键配置绑定
 * @returns 销毁注销函数
 */
export function registerHotkey(binding: HotkeyBinding): () => void {
  if (!isBrowser()) return () => {}

  if (!isInitialized) {
    window.addEventListener('keydown', handleGlobalKeyDown, true)
    isInitialized = true
  }

  const normalized = normalizeKeyCombination(binding.key)
  const list = registry.get(normalized) || []
  list.push(binding)
  registry.set(normalized, list)

  // 返回退订器，支持生命周期自动销毁，防止内存泄漏
  return () => {
    const currentList = registry.get(normalized)
    if (currentList) {
      const idx = currentList.indexOf(binding)
      if (idx !== -1) {
        currentList.splice(idx, 1)
      }
      if (currentList.length === 0) {
        registry.delete(normalized)
      }
    }
  }
}
