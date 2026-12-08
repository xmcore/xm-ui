/** TimePicker 时分解析与规范化工具 */

export function clampHour(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(23, Math.max(0, n));
}

export function clampMinute(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(59, Math.max(0, n));
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 从 "HH:mm" 拆出时、分（非法时回落 0） */
export function splitTime(value?: string): { hour: number; minute: number } {
  const raw = (value || '').trim();
  const m = raw.match(/^(\d{1,2}):(\d{1,2})$/);
  if (!m) return { hour: 0, minute: 0 };
  return { hour: clampHour(parseInt(m[1], 10)), minute: clampMinute(parseInt(m[2], 10)) };
}

export function joinTime(hour: number, minute: number): string {
  return `${pad2(clampHour(hour))}:${pad2(clampMinute(minute))}`;
}

/** 解析用户在单段输入框中的草稿（允许空/1 位，不强制补齐） */
export function parseSegmentDraft(raw: string, max: number): number | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  const n = parseInt(digits.slice(0, 2), 10);
  if (Number.isNaN(n)) return null;
  return Math.min(max, Math.max(0, n));
}

/**
 * 规范化时/分段输入。超过 2 位取「最后 2 位」：
 * 在「00」失选后于末尾敲「2」会得到 002 → 02，而不是 slice(0,2) 得到 00。
 */
export function normalizeSegmentDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length <= 2) return digits;
  return digits.slice(-2);
}

export function normalizeStepMinutes(stepMinutes?: number): number {
  const step = typeof stepMinutes === 'number' ? Math.floor(stepMinutes) : 15;
  if (step <= 1) return 1;
  if (step >= 60) return 60; // 整点：仅 :00
  return step;
}

export function buildHourOptions(): number[] {
  return Array.from({ length: 24 }, (_, i) => i);
}

/** 按步长生成分钟列（1 / 5 / 15 …） */
export function buildMinuteOptions(stepMinutes = 1): number[] {
  const step = normalizeStepMinutes(stepMinutes);
  const opts: number[] = [];
  for (let m = 0; m < 60; m += step) opts.push(m);
  return opts;
}

/** 将任意分钟吸附到最近的步长刻度 */
export function snapMinute(minute: number, stepMinutes = 1): number {
  const step = normalizeStepMinutes(stepMinutes);
  if (step <= 1) return clampMinute(minute);
  const snapped = Math.round(clampMinute(minute) / step) * step;
  return snapped >= 60 ? 60 - step : snapped;
}

export function buildTimeOptions(stepMinutes = 15): string[] {
  const hours = buildHourOptions();
  const minutes = buildMinuteOptions(stepMinutes);
  const opts: string[] = [];
  for (const h of hours) {
    for (const m of minutes) opts.push(joinTime(h, m));
  }
  return opts;
}

export function nowTimeString(stepMinutes = 1): string {
  const now = new Date();
  return joinTime(now.getHours(), snapMinute(now.getMinutes(), stepMinutes));
}
