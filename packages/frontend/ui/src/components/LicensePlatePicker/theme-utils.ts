/** 纯浅色白色生态令牌主题样式（锁定 var(--brand) 与 #ffffff/#f9fafb） */
export function getThemeClasses(_variant: string, pickerOpen: boolean) {
  return {
    trigger: pickerOpen
      ? 'border-[var(--brand)] bg-[var(--brand-10)] text-[var(--brand)]'
      : 'border-[var(--border)] bg-white text-[var(--text-primary)] hover:border-[var(--brand)]',
    popup: 'bg-white border border-[var(--border)] shadow-xl text-[var(--text-primary)]',
    card: 'bg-[#f9fafb] border border-[var(--border)] rounded-xl p-3',
    mapPath: 'stroke-gray-300 hover:fill-[var(--brand)] hover:fill-opacity-20 fill-gray-200',
    mapPathActive: 'fill-[var(--brand)] fill-opacity-80 stroke-[var(--brand)] stroke-2',
    btnActive: 'bg-[var(--brand)] text-white',
    btnInactive: 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-200',
    slot: 'border-gray-300 bg-white text-gray-800',
    slotActive: 'border-[var(--brand)] text-[var(--brand)] bg-[var(--brand-10)]',
  };
}
