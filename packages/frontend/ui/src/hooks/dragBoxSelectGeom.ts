/// dragBoxSelectGeom — 矩形框选纯几何碰撞与增量/反选集合运算工具

export interface SelectionRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type BoxDragMode = 'replace' | 'add' | 'toggle';

export const DRAG_BOX_IGNORE_SELECTOR = [
  'button',
  'input',
  'textarea',
  'select',
  'a',
  'label',
  '.xm-checkbox',
  '.group\\/filepreview',
  '[data-no-drag-select]',
  '.xm-index-bar',
].join(',');

export function rectsIntersect(a: SelectionRect, b: SelectionRect): boolean {
  return !(
    a.left + a.width < b.left ||
    b.left + b.width < a.left ||
    a.top + a.height < b.top ||
    boxTopBottomDisjoint(a, b)
  );
}

function boxTopBottomDisjoint(a: SelectionRect, b: SelectionRect): boolean {
  return b.top + b.height < a.top;
}

function parseItemKey<T>(raw: string, attrName: string, keyMode?: 'string' | 'auto'): T {
  if (keyMode === 'string' || attrName === 'data-select-key') {
    return raw as unknown as T;
  }
  const num = Number(raw);
  return (raw !== '' && !Number.isNaN(num) ? num : raw) as unknown as T;
}

export function computeHitKeys<T>(
  el: HTMLElement | undefined,
  rect: SelectionRect,
  itemSelector?: string,
  keyMode?: 'string' | 'auto',
): T[] {
  if (!el) return [];
  const selector = itemSelector || '[data-select-key], [data-grid-item-id]';
  const items = el.querySelectorAll(selector);
  const rectContainer = el.getBoundingClientRect();
  const hits: T[] = [];
  const hitSet = new Set<T>();

  items.forEach((node) => {
    const htmlNode = node as HTMLElement;
    const selectKey = htmlNode.getAttribute('data-select-key');
    const gridId = htmlNode.getAttribute('data-grid-item-id');
    const raw = selectKey ?? gridId;
    if (raw == null || raw === '') return;

    const r = htmlNode.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;

    const boxB: SelectionRect = {
      left: r.left - rectContainer.left + el.scrollLeft,
      top: r.top - rectContainer.top + el.scrollTop,
      width: r.width,
      height: r.height,
    };
    if (rectsIntersect(rect, boxB)) {
      const key = parseItemKey<T>(raw, selectKey != null ? 'data-select-key' : 'data-grid-item-id', keyMode);
      if (!hitSet.has(key)) {
        hitSet.add(key);
        hits.push(key);
      }
    }
  });
  return hits;
}

export function mergeBoxSelection<T>(mode: BoxDragMode, baseKeys: T[], hits: T[]): T[] {
  if (mode === 'replace') return hits;
  if (mode === 'add') {
    const merged = [...baseKeys];
    const set = new Set(merged);
    for (const k of hits) {
      if (!set.has(k)) {
        set.add(k);
        merged.push(k);
      }
    }
    return merged;
  }
  const hitSet = new Set(hits);
  const baseSet = new Set(baseKeys);
  const next = baseKeys.filter((k) => !hitSet.has(k));
  for (const k of hits) {
    if (!baseSet.has(k)) next.push(k);
  }
  return next;
}
