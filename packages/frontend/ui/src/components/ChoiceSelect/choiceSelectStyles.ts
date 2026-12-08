import type { ChoiceSelectLayout } from './types';

export function choiceSelectShellClass(
  selected: boolean,
  layout: ChoiceSelectLayout,
  opts?: { locked?: boolean; disabled?: boolean; extra?: string },
): string {
  const locked = opts?.locked;
  const base =
    'transition-all duration-200 select-none border ' +
    (opts?.disabled ? 'pointer-events-none opacity-50 ' : 'cursor-pointer ');

  let state: string;
  if (locked) {
    state =
      'border-[var(--border-subtle)] bg-gray-100 opacity-50 text-[var(--text-muted)]';
  } else if (selected) {
    const bg =
      layout === 'tile'
        ? 'bg-[rgba(var(--brand-rgb,37,99,235),0.06)]'
        : layout === 'panel'
          ? 'bg-[rgba(var(--brand-rgb,37,99,235),0.05)]'
          : 'bg-[var(--brand-10,var(--brand-soft))] text-[var(--brand)] font-bold';
    // ring-inset：避免父级 overflow-y-auto / overflow-x-hidden 裁切外扩描边（Popover、Dialog 内宫格普遍踩坑）
    state = `border-[var(--brand)] shadow-sm ring-1 ring-inset ring-[var(--brand)] ${bg}`;
  } else {
    const idleBg =
      layout === 'row'
        ? 'bg-[#F8FAFC] text-[var(--text-secondary)]'
        : 'bg-transparent';
    state = `border-[var(--border-subtle,#e5e7eb)] hover:border-[var(--border-hover,#d1d5db)] hover:bg-[var(--surface-hover,#f9fafb)] ${idleBg}`;
  }

  const layoutShell =
    layout === 'tile'
      ? 'p-2.5 rounded-xl text-center relative'
      : layout === 'panel'
        ? 'p-3 rounded-xl relative group'
        : 'px-3 py-2.5 rounded-xl flex items-center gap-2.5 relative';

  return [base, state, layoutShell, opts?.extra || ''].filter(Boolean).join(' ');
}

export const CHOICE_GRID_PRESETS: Record<string, string> = {
  compact: 'grid grid-cols-2 sm:grid-cols-4 gap-2',
  panel: 'grid grid-cols-1 sm:grid-cols-2 gap-2.5',
  dense: 'flex flex-col gap-1.5',
};