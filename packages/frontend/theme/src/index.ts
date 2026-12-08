/**
 * @xmcore/theme — XM统一主题切换
 *
 * 全生态唯一主题管理中心，所有产品必须通过本包管理主题。
 * 支持：暗色 / 亮色 / 跟随系统
 */
import '@unocss/reset/tailwind.css';
import './style.css';
import {
  XM_Z_INDEX,
  xmZIndexCssVarName,
  xmZVar,
  ensureXmZIndexCssVariables,
  type XmZIndexKey,
} from '@xmcore/tokens';
import { applyBrandColorCss, getRegistryColor } from './colorHelper';
import { setupThemeSync } from './syncHelper';

ensureXmZIndexCssVariables()

export type ThemeMode = 'dark' | 'light' | 'system'

/**
 * 全生态统一的 localStorage 键名。
 */
const XM_THEME_STORAGE_KEY = 'xm-theme'

const isHudWindow = typeof window !== 'undefined' && (() => {
  const tauriLabel = (window as any).__TAURI_INTERNALS__?.metadata?.currentWindow?.label
  if (tauriLabel === 'hud') return true
  const path = window.location.pathname.toLowerCase()
  const hash = window.location.hash.toLowerCase()
  const search = window.location.search.toLowerCase()
  return (
    search.includes('window=hud') ||
    hash.includes('window=hud') ||
    path.endsWith('/hud') ||
    path.endsWith('/hud/') ||
    hash.endsWith('/hud') ||
    hash.endsWith('/hud/') ||
    hash.includes('/hud?') ||
    hash.includes('/hud#')
  )
})()

const XM_THEME_CHANNEL = 'xm-theme-sync'

// 全生态纯净单一浅色主题（恒定锁定为 light，100% 零框架纯 TS 实现）
const mode = () => 'light' as const
const resolvedTheme = () => 'light' as const

/** 是否为暗色模式（全生态收束为单一浅色，永久返回 false） */
export const isDark = () => false

/** 当前主题模式（全生态恒定为 light） */
export const themeMode = () => 'light' as const

/** 实际生效的主题（全生态恒定为 light） */
export { mode, resolvedTheme }

// ─── BroadcastChannel 实例 ───
let _channel: BroadcastChannel | null = null

function getThemeChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null
  if (!_channel) {
    try {
      _channel = new BroadcastChannel(XM_THEME_CHANNEL)
    } catch {
      // quiet downgrade
    }
  }
  return _channel
}

/** 设置主题（全生态收束为纯净单一浅色，锁定为 light） */
export function setTheme(_newMode?: ThemeMode) {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(XM_THEME_STORAGE_KEY, 'light')
  }
}

/** 切换暗/亮（空操作，保持纯净浅色） */
export function toggleTheme() {
  setTheme('light')
}

export interface ThemeOptions {
  brand?: string;
  forceTheme?: 'dark' | 'light';
}

let _colorChannel: BroadcastChannel | null = null

function getColorChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null
  if (!_colorChannel) {
    try {
      _colorChannel = new BroadcastChannel('xm-theme-color-sync')
    } catch {
      // quiet downgrade
    }
  }
  return _colorChannel
}

export function setThemeColor(color: string) {
  applyBrandColorCss(color)
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('xm-brand-color', color)
  }
  getColorChannel()?.postMessage({ type: 'xm-brand-color-change', color })

  // ─── Tauri 跨窗口同步 ───
  if (!isHudWindow && typeof window !== 'undefined' && ((window as any).__TAURI__ || (window as any).__TAURI_INTERNALS__)) {
    import('@tauri-apps/api/event').then(({ emit }) => {
      emit('xm-brand-color-change', { color }).catch(() => {})
    }).catch(() => {})
  }

  // ─── Pywebview 跨窗口同步 ───
  if (!isHudWindow && typeof window !== 'undefined') {
    const api = (window as any).pywebview?.api
    if (api?.sync_theme) {
      api.sync_theme(mode(), resolvedTheme(), color)
    }
  }
}

/** 初始化主题系统（在应用入口调用） */
export function initTheme(opts?: ThemeOptions) {
  ensureXmZIndexCssVariables()

  const meta: any = (typeof window !== 'undefined' && (import.meta as any).env) || {}
  const productKey = meta.VITE_PRODUCT_NAME || meta.VITE_XM_PRODUCT_KEY
  const registryColor = productKey ? getRegistryColor(productKey) : undefined

  let targetBrand = opts?.brand || registryColor

  if (!targetBrand && typeof window !== 'undefined') {
    const savedColor = localStorage.getItem('xm-brand-color')
    if (savedColor) {
      targetBrand = savedColor
    }
  }

  if (targetBrand) {
    applyBrandColorCss(targetBrand)
  }

  if (typeof window !== 'undefined') {
    setupThemeSync({
      applyBrandColorCss,
      getColorChannel,
    })
  }
}

// 兼容旧的 theme 对象导出
export const theme = {
  mode,
  setMode: setTheme,
  toggle: toggleTheme,
  isDark,
  init: initTheme,
  setThemeColor,
}

export default theme

export { applyBrandColorCss, getRegistryColor }

export {
  XM_Z_INDEX,
  xmZIndexCssVarName,
  xmZVar,
  ensureXmZIndexCssVariables,
  type XmZIndexKey,
}
