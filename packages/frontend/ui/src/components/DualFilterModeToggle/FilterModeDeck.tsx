import { Show, type JSX } from '../../utils/solidCompat';

export const DECK_WARN_COLOR = 'rgb(180, 83, 9)';

export interface FilterModeDeckProps {
  side: 'left' | 'right';
  active: boolean;
  label: JSX.Element;
  ariaLabel: string;
  /** 供 CrossRefChip 等说明锚点连线定位 */
  id?: string;
  /** 斜切舱位：CrossRefChip 按平行四边形描边与落点 */
  crossRefSlab?: 'left' | 'right';
  /** @deprecated 不再展示 */
  hint?: string;
  suffix?: JSX.Element;
  warn?: boolean;
  disabled?: boolean;
  onSelect: () => void;
  onSwap: () => void;
}

/**
 * 黑/白名单单侧舱位：装饰性标题 + 头像卡槽；点击舱位切换模式。
 */
export function FilterModeDeck(p: FilterModeDeckProps) {
  const labelStyle = (): JSX.CSSProperties => (p.warn ? { color: DECK_WARN_COLOR } : {});

  const onKeyDown = (e: KeyboardEvent) => {
    if (p.disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      p.onSelect();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      p.onSwap();
    }
  };

  return (
    <div
      id={p.id}
      data-cross-ref-slab={p.crossRefSlab}
      role="button"
      aria-pressed={p.active}
      aria-label={p.ariaLabel}
      tabIndex={p.disabled ? -1 : 0}
      class={[
        'flex h-full w-full min-w-0 flex-1 flex-wrap content-center items-center justify-between overflow-hidden px-2.5 outline-none rounded-lg border border-transparent',
        p.side === 'left' ? 'flex-row-reverse' : 'flex-row',
        p.disabled ? 'pointer-events-none' : 'cursor-pointer',
      ]}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('[data-dual-filter-suffix]')) return;
        p.onSelect();
      }}
      onKeyDown={onKeyDown}
    >
      <div
        data-dual-filter-suffix
        class="flex h-full shrink-0 items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <Show when={p.suffix !== undefined}>{p.suffix}</Show>
      </div>

      <span
        aria-hidden="true"
        class={[
          'pointer-events-none shrink-0 select-none text-sm font-bold leading-none text-[var(--text-muted)] opacity-45',
          p.side === 'left' ? 'text-left' : 'text-right',
        ]}
        style={labelStyle()}
      >
        {p.label}
      </span>
    </div>
  );
}