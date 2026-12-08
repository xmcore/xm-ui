export type SelectTriggerSize = 'xs' | 'sm' | 'md' | 'lg';

export function estimateSelectTriggerMinPx(
  labels: string[],
  placeholder: string,
  size: SelectTriggerSize,
): number {
  const charPx = size === 'xs' ? 11 : size === 'sm' ? 12 : size === 'md' ? 13 : 14;
  const chrome = size === 'xs' ? 52 : size === 'sm' ? 58 : size === 'md' ? 64 : 70;
  const lengths = [placeholder, ...labels].map((s) => [...s].length);
  const maxChars = lengths.length ? Math.max(...lengths) : 0;
  return Math.max(128, Math.ceil(maxChars * charPx + chrome));
}

export function resolveSelectTriggerFloorPx(
  triggerMinWidth: number | 'options' | false | undefined,
  labels: string[],
  placeholder: string,
  size: SelectTriggerSize,
): number | undefined {
  if (triggerMinWidth === false) return undefined;
  if (typeof triggerMinWidth === 'number') return triggerMinWidth;
  const mode = triggerMinWidth ?? 'options';
  if (mode !== 'options') return undefined;
  return estimateSelectTriggerMinPx(labels, placeholder || '请选择', size);
}

/**
 * 显式像素下限。只写 min-width，且用 `min(Npx, 100%)` 停在父槽内。
 * 不写 max-width：写了会盖掉调用方的 `max-width` / `width`，工具条里的下拉会撑满整行。
 */
export function selectFloorBoxStyle(px: number | undefined): { 'min-width': string } | undefined {
  if (!px) return undefined;
  return { 'min-width': `min(${px}px, 100%)` };
}

/**
 * 合上的触发器默认不按最长选项设宽度。
 * 默认 `'options'` 与 `false` 都不写盒子宽度：文字省略，最长选项只用于下拉层。
 * 只有传入具体像素时才给下限。调用方 style 必须后合并，width / min / max / flex 以调用方为准。
 */
export function selectTriggerBoxFloor(
  triggerMinWidth: number | 'options' | false | undefined,
  floorPx: number | undefined,
): { 'min-width': string } | undefined {
  if (typeof triggerMinWidth !== 'number') return undefined;
  return selectFloorBoxStyle(floorPx);
}

export function mergeSelectBoxStyle(
  floor: Record<string, string> | undefined,
  caller: Record<string, string> | undefined,
): Record<string, string> | undefined {
  if (!floor && !caller) return undefined;
  return { ...(floor || {}), ...(caller || {}) };
}