export function getKeyboardContainerClass(variant: 'default' | 'glass' | 'dark'): string {
  const base = 'relative w-full select-none max-w-lg transition-all duration-300'
  if (variant === 'glass') {
    return `${base} bg-[rgba(255,255,255,0.1)] backdrop-blur-xl border border-[rgba(255,255,255,0.2)] rounded-2xl shadow-2xl p-3.5 flex flex-col gap-2`
  }
  if (variant === 'dark') {
    return `${base} bg-[#0b0e14] border border-[#1f2533] rounded-2xl p-3.5 flex flex-col gap-2 shadow-[0_12px_40px_rgba(0,0,0,0.5)]`
  }
  return `${base} bg-[var(--bg-panel)] border border-[var(--border)] rounded-2xl p-3.5 flex flex-col gap-2 shadow-lg`
}

const SPECIAL_KEYS = new Set([
  'SHIFT', 'BACKSPACE', 'ENTER', 'CLEAR', 'SPACE', 'SWITCH_SYMBOL', 'SWITCH_MORE', 'SWITCH_ABC',
])

export function getKeyboardKeyClass(key: string, variant: 'default' | 'glass' | 'dark', disabled = false, compact = false): string {
  const heightCls = compact ? 'h-8 rounded-lg text-xs' : 'h-12 rounded-xl text-sm'
  const base = `${heightCls} transition-all duration-150 flex items-center justify-center font-600 select-none ${disabled ? 'opacity-25 cursor-not-allowed pointer-events-none' : 'active:scale-95 cursor-pointer shadow-sm'}`
  const isSpecial = SPECIAL_KEYS.has(key)

  if (disabled) {
    return `${base} bg-gray-100 text-gray-400 border border-gray-200`
  }

  if (variant === 'glass') {
    if (key === 'ENTER') {
      return `${base} bg-[var(--brand)] text-white border border-[rgba(var(--brand-rgb),0.2)] shadow-[0_0_15px_rgba(0,229,255,0.35)] hover:brightness-110 font-bold`
    }
    if (isSpecial) {
      return `${base} bg-[rgba(255,255,255,0.15)] text-white border border-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)]`
    }
    return `${base} bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.15)] text-[var(--text-primary)] border border-[rgba(255,255,255,0.05)]`
  }

  if (variant === 'dark') {
    if (key === 'ENTER') {
      return `${base} text-white font-bold border border-transparent shadow-[0_0_12px_rgba(0,229,255,0.25)]`
    }
    if (isSpecial) {
      return `${base} bg-[#1f2535] text-[#9ca3af] hover:bg-[#283044] hover:text-white border border-[#2b344a]`
    }
    return `${base} bg-[#141822] text-[#c5c9d0] hover:bg-[#1a202d] hover:text-white border border-[#1c2230]`
  }

  if (key === 'ENTER') {
    return `${base} bg-[var(--brand)] text-white hover:brightness-105 font-bold`
  }
  if (isSpecial) {
    return `${base} bg-gray-100 text-[var(--text-secondary)] hover:bg-gray-200 border border-[var(--border)]`
  }
  return `${base} bg-white text-[var(--text-primary)] hover:bg-gray-50 border border-[var(--border)]`
}

import type { JSX } from '../utils/solidCompat';
import type { KeyboardSkin } from './keyboardSkins';

export function getSkinContainerStyle(skin: KeyboardSkin): JSX.CSSProperties | undefined {
  if (skin.id === 'default') return undefined
  return {
    background: skin.style.bg,
    'border-color': skin.style.border,
    'box-shadow': skin.style.glow,
    'font-family': skin.style.fontFamily || 'inherit',
  }
}

export function getSkinKeyStyle(skin: KeyboardSkin, key: string, disabled = false): JSX.CSSProperties | undefined {
  if (skin.id === 'default' || disabled) return undefined
  if (key === 'ENTER') {
    return {
      background: skin.style.primary,
      color: '#ffffff',
      'border-radius': skin.style.keyRadius || '12px',
      border: '1px solid transparent',
      'box-shadow': skin.style.glow,
    }
  }
  const isSpecial = SPECIAL_KEYS.has(key)
  return {
    background: skin.style.keyBg,
    color: skin.style.keyText,
    'border-radius': skin.style.keyRadius || '12px',
    border: skin.style.keyBorder || `1px solid ${skin.style.border}`,
    'box-shadow': skin.style.keyShadow || 'none',
    opacity: isSpecial ? '0.9' : '1',
  }
}
