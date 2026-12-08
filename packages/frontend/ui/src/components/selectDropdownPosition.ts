export type SelectPopoverPos = { top: number; left: number; width: number };

/** 触发器窄于此时，弹层仍给到这个宽度，方便看清短名单。 */
export const SELECT_POPOVER_MIN_PX = 220;
/** 弹层不超过这个宽度；触发器本身更宽时与触发器对齐。超长文案省略。 */
export const SELECT_POPOVER_MAX_PX = 280;

export function resolveSelectPopoverWidth(triggerWidth: number, viewportWidth: number): number {
  const cap = Math.max(120, viewportWidth - 24);
  const max = Math.min(cap, Math.max(triggerWidth, SELECT_POPOVER_MAX_PX));
  const min = Math.min(max, Math.max(triggerWidth, SELECT_POPOVER_MIN_PX));
  return min;
}

export function computeSelectPopoverPosition(
  ref: HTMLDivElement,
  dropdownRef: HTMLDivElement | undefined,
): SelectPopoverPos {
  const r = ref.getBoundingClientRect();
  const gap = 4;
  const dropdownHeight = dropdownRef?.offsetHeight || 200;
  const dropdownWidth = resolveSelectPopoverWidth(r.width, window.innerWidth);
  const spaceBelow = window.innerHeight - r.bottom;
  const spaceAbove = r.top;
  const shouldShowUp = spaceBelow < dropdownHeight + 20 && spaceAbove > spaceBelow;
  let left = r.left;
  if (left + dropdownWidth > window.innerWidth - 12) {
    left = Math.max(12, window.innerWidth - dropdownWidth - 12);
  }
  return {
    top: shouldShowUp ? r.top - dropdownHeight - gap : r.bottom + gap,
    left,
    width: dropdownWidth,
  };
}