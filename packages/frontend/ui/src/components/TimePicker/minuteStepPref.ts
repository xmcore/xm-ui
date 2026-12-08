/** TimePicker 弹层分钟步长偏好：整点 / 半点 / 全分 */

export type MinuteStepMode = 'hour' | 'half' | 'all';

export const MINUTE_STEP_MODES: ReadonlyArray<{
  id: MinuteStepMode;
  step: number;
  label: string;
  title: string;
  icon: string;
}> = [
  { id: 'hour', step: 60, label: '整点', title: '分钟仅整点 :00', icon: 'i-carbon-time' },
  { id: 'half', step: 30, label: '30分', title: '分钟 :00 与 :30', icon: 'i-carbon-timer' },
  { id: 'all', step: 1, label: '全分', title: '分钟 00–59 全部可选', icon: 'i-carbon-list' },
];

const STORAGE_KEY = 'xm_timepicker_minute_step_mode';

export function stepToMinuteMode(stepMinutes?: number): MinuteStepMode {
  const step = typeof stepMinutes === 'number' ? Math.floor(stepMinutes) : 15;
  if (step <= 1) return 'all';
  if (step >= 60) return 'hour';
  if (step >= 30) return 'half';
  return 'all';
}

export function modeToStep(mode: MinuteStepMode): number {
  return MINUTE_STEP_MODES.find((m) => m.id === mode)?.step ?? 1;
}

/** 无本地记忆时默认 30 分（:00 / :30） */
export function loadMinuteStepMode(_fallbackStep?: number): MinuteStepMode {
  if (typeof window === 'undefined') return 'half';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'hour' || raw === 'half' || raw === 'all') return raw;
  } catch { /* ignore */ }
  return 'half';
}

export function saveMinuteStepMode(mode: MinuteStepMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch { /* ignore */ }
}

export function nextMinuteStepMode(mode: MinuteStepMode): MinuteStepMode {
  const idx = MINUTE_STEP_MODES.findIndex((m) => m.id === mode);
  const next = MINUTE_STEP_MODES[(idx + 1) % MINUTE_STEP_MODES.length];
  return next?.id ?? 'half';
}
