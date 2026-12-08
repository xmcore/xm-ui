/**
 * Kbd —— 键盘快捷键徽标零件
 *
 * 全生态统一：用于命令面板、表单提示、文档站快捷键说明。
 * 遵循铁律 8（品牌令牌）、铁律 9（纯净浅色）、铁律 35（单文件 ≤ 300 行）。
 */
import { For, Show } from '../utils/solidCompat';

export interface KbdProps {
  /** 单个按键（与 keys 二选一） */
  children?: any
  /** 组合键，如 ['Ctrl', 'K'] 或 ['⌘', 'Shift', 'P'] */
  keys?: string[]
  /** 尺寸，默认 sm */
  size?: 'xs' | 'sm' | 'md'
  /** 视觉变体，默认 default */
  variant?: 'default' | 'brand' | 'ghost'
  class?: string
}

const SIZE_CLASS: Record<NonNullable<KbdProps['size']>, string> = {
  xs: 'h-4 min-w-4 px-1 text-[9px] rounded-[3px]',
  sm: 'h-5 min-w-5 px-1.5 text-[10px] rounded-[4px]',
  md: 'h-6 min-w-6 px-2 text-[11px] rounded-[5px]'
}

const VARIANT_CLASS: Record<NonNullable<KbdProps['variant']>, string> = {
  default: 'bg-white border-[var(--border)] text-[var(--text-secondary)] shadow-[inset_0_-1px_0_var(--border)]',
  brand: 'bg-[var(--brand-10)] border-[var(--brand-20)] text-brand shadow-[inset_0_-1px_0_var(--brand-20)]',
  ghost: 'bg-transparent border-transparent text-[var(--text-muted)]'
}

/** 单键徽标 */
function KbdKey(props: { label: string; size: NonNullable<KbdProps['size']>; variant: NonNullable<KbdProps['variant']> }) {
  return (
    <kbd
      class={`inline-flex items-center justify-center border font-mono font-600 leading-none select-none whitespace-nowrap ${SIZE_CLASS[props.size]} ${VARIANT_CLASS[props.variant]}`}
    >
      {props.label}
    </kbd>
  )
}

/**
 * 键盘快捷键徽标
 *
 * @example
 * <Kbd keys={['Ctrl', 'K']} />
 * <Kbd size="xs" variant="brand">Enter</Kbd>
 */
export function Kbd(props: KbdProps) {
  const size = () => props.size || 'sm'
  const variant = () => props.variant || 'default'

  return (
    <Show
      when={props.keys && props.keys.length > 0}
      fallback={
        <KbdKey size={size()} variant={variant()} label={String(props.children ?? '')} />
      }
    >
      <span class={`inline-flex items-center gap-1 ${props.class || ''}`}>
        <For keyed={false} each={props.keys}>
          {(keyAcc) => (
            <KbdKey label={keyAcc()} size={size()} variant={variant()} />
          )}
        </For>
      </span>
    </Show>
  )
}
