import { toast } from './Toast';
import { readSystemClipboardText } from '@xmcore/utils';

export function applyInputTransform(raw: string, transform?: (raw: string) => string): string {
  if (!transform) return raw;
  try {
    const next = transform(raw);
    return next == null ? '' : String(next);
  } catch {
    return raw;
  }
}

/** 把剪贴板文本插入当前选区，并按 shape 规整。失败时返回 null。 */
export async function readClipboardInsert(el: HTMLInputElement | null | undefined, shape: (raw: string) => string): Promise<string | null> {
  if (!el || el.disabled || el.readOnly) return null;
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const base = el.value;
  let text = '';
  try {
    text = await readSystemClipboardText();
  } catch {
    toast.error('无法读取剪贴板');
    return null;
  }
  if (!text) {
    toast.info('剪贴板没有可粘贴的文本');
    return null;
  }
  const startAt = Math.min(start, base.length);
  const endAt = Math.min(Math.max(end, startAt), base.length);
  let merged = base.slice(0, startAt) + text + base.slice(endAt);
  if (el.maxLength > 0 && merged.length > el.maxLength) merged = merged.slice(0, el.maxLength);
  const nextVal = shape(merged);
  el.value = nextVal;
  try { el.setSelectionRange(nextVal.length, nextVal.length); } catch { /* 部分 type 不支持选区 */ }
  el.focus();
  return nextVal;
}
