import { Show, createSignal, onSettled, onCleanup, type Component } from 'solid-js';

export type ScheduleCycleMode = 'daily' | 'weekly' | 'monthly' | 'once';

export interface ScheduleCycleSelectorProps {
  mode: ScheduleCycleMode;
  onChangeMode?: (m: ScheduleCycleMode) => void;
  setMode?: (m: ScheduleCycleMode) => void;
  weekdays?: number[];
  onChangeWeekdays?: (days: number[]) => void;
  toggleWeekday?: (day: number) => void;
  monthDays?: number[];
  onChangeMonthDays?: (days: number[]) => void;
  toggleMonthDay?: (day: number) => void;
  setMonthDays?: (days: number[]) => void;
  label?: string;
  class?: string;
}

const CYCLE_MODES: Array<{ key: ScheduleCycleMode; label: string; desc: string }> = [
  { key: 'daily', label: '每天发送', desc: '每日固定错峰' },
  { key: 'weekly', label: '每周特定天', desc: '按星期循环' },
  { key: 'monthly', label: '每月特定日', desc: '按日期月度循环' },
  { key: 'once', label: '单次定时', desc: '到达时间后完成' },
];

const WEEKDAYS_CONFIG = [
  { day: 1, label: '周一' },
  { day: 2, label: '周二' },
  { day: 3, label: '周三' },
  { day: 4, label: '周四' },
  { day: 5, label: '周五' },
  { day: 6, label: '周六' },
  { day: 7, label: '周日' },
];

export const ScheduleCycleSelector: Component<ScheduleCycleSelectorProps> = (props) => {
  const currentWeekdays = () => props.weekdays || [1, 2, 3, 4, 5];
  const currentMonthDays = () => props.monthDays || [1, 15];

  const updateMode = (m: ScheduleCycleMode) => {
    props.onChangeMode?.(m);
    props.setMode?.(m);
  };

  const updateWeekdays = (days: number[]) => {
    props.onChangeWeekdays?.(days);
  };

  const handleToggleWeekday = (day: number) => {
    if (props.toggleWeekday) {
      props.toggleWeekday(day);
      return;
    }
    const cur = currentWeekdays();
    const next = cur.includes(day) ? cur.filter((d) => d !== day) : [...cur, day].sort((a, b) => a - b);
    updateWeekdays(next);
  };

  const updateMonthDays = (days: number[]) => {
    props.onChangeMonthDays?.(days);
    props.setMonthDays?.(days);
  };

  // ── 每月特定日「鼠标拖拽框选 / 批量滑选」状态 ──
  const [isDragging, setIsDragging] = createSignal(false);
  const [dragStartDay, setDragStartDay] = createSignal<number | null>(null);
  const [_dragCurrentDay, setDragCurrentDay] = createSignal<number | null>(null);
  const [dragMode, setDragMode] = createSignal<'add' | 'remove'>('add');

  const getDragRangeDays = (start: number, end: number): number[] => {
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    const days: number[] = [];
    for (let d = min; d <= max; d++) {
      days.push(d);
    }
    return days;
  };

  const handleDayMouseDown = (day: number, e: MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStartDay(day);
    setDragCurrentDay(day);

    const isAlreadySelected = currentMonthDays().includes(day);
    const mode = isAlreadySelected ? 'remove' : 'add';
    setDragMode(mode);

    if (mode === 'add') {
      if (!isAlreadySelected) {
        updateMonthDays([...currentMonthDays(), day].sort((a, b) => a - b));
      }
    } else {
      updateMonthDays(currentMonthDays().filter((d) => d !== day));
    }
  };

  const handleDayMouseEnter = (day: number) => {
    if (!isDragging()) return;
    setDragCurrentDay(day);

    const start = dragStartDay();
    if (start === null) return;

    const range = getDragRangeDays(start, day);
    const mode = dragMode();

    if (mode === 'add') {
      const merged = Array.from(new Set([...currentMonthDays(), ...range])).sort((a, b) => a - b);
      updateMonthDays(merged);
    } else {
      const filtered = currentMonthDays().filter((d) => !range.includes(d));
      updateMonthDays(filtered);
    }
  };

  const handleMouseUp = () => {
    if (isDragging()) {
      setIsDragging(false);
      setDragStartDay(null);
      setDragCurrentDay(null);
    }
  };

  onSettled(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
    };
  });

  return (
    <div class={['flex flex-col gap-3 select-none', props.class || ''].join(' ')}>
      {/* 循环模式选择 */}
      <div>
        <label class="block text-xs font-semibold text-[#374151] mb-1.5 select-none">
          {props.label || '发送频率周期'}
        </label>
        <div class="grid grid-cols-4 gap-2 select-none">
          {CYCLE_MODES.map((m) => (
            <button
              type="button"
              class={`flex flex-col items-center justify-center gap-0.5 py-2 px-2 rounded-xl text-xs border transition-all cursor-pointer select-none ${
                props.mode === m.key
                  ? 'border-[var(--brand,#07c160)] bg-[var(--brand-10,rgba(7,193,96,0.1))] text-[var(--brand,#07c160)] font-bold shadow-xs'
                  : 'border-[#e5e7eb] bg-[#f9fafb] text-[#4b5563] hover:bg-[#f3f4f6]'
              }`}
              onClick={() => updateMode(m.key)}
            >
              <span>{m.label}</span>
              <span class="text-[9px] opacity-75">{m.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 每周选项 */}
      <Show when={props.mode === 'weekly'}>
        <div class="p-3 bg-[#f9fafb] rounded-xl border border-[#e5e7eb] flex flex-col gap-2 select-none">
          <span class="text-[11px] font-semibold text-[#4b5563]">选择每周发送星期:</span>
          <div class="grid grid-cols-7 gap-1.5 select-none">
            {WEEKDAYS_CONFIG.map((item) => (
              <button
                type="button"
                onClick={() => handleToggleWeekday(item.day)}
                class={`py-1.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer select-none ${
                  currentWeekdays().includes(item.day)
                    ? 'border-[var(--brand,#07c160)] bg-[var(--brand,#07c160)] text-white shadow-2xs'
                    : 'border-[#e5e7eb] bg-white text-[#4b5563] hover:bg-[#f3f4f6]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </Show>

      {/* 每月选项 (支持鼠标按住拖拽/滑选批量多选) */}
      <Show when={props.mode === 'monthly'}>
        <div class="p-3 bg-[#f9fafb] rounded-xl border border-[#e5e7eb] flex flex-col gap-2 select-none">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="text-[11px] font-semibold text-[#4b5563]">选择每月发送日 (支持按住鼠标划选):</span>
              <span class="text-[10px] text-[var(--brand,#07c160)] font-medium">
                已选 {currentMonthDays().length} 天
              </span>
            </div>
            <div class="flex items-center gap-1 select-none">
              <button
                type="button"
                onClick={() => updateMonthDays(Array.from({ length: 31 }, (_, i) => i + 1))}
                class="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] text-[#4b5563] transition-colors"
              >
                全选
              </button>
              <button
                type="button"
                onClick={() => updateMonthDays([1, 15])}
                class="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] text-[#4b5563] transition-colors"
              >
                月初与月中
              </button>
              <button
                type="button"
                onClick={() => updateMonthDays([1, 10, 20])}
                class="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] text-[#4b5563] transition-colors"
              >
                每旬发送
              </button>
              <button
                type="button"
                onClick={() => updateMonthDays([28, 29, 30, 31])}
                class="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] text-[#4b5563] transition-colors"
              >
                月末冲刺
              </button>
              <button
                type="button"
                onClick={() => updateMonthDays([])}
                class="text-[10px] px-2 py-0.5 rounded bg-white border border-[#e5e7eb] hover:bg-rose-50 text-rose-600 transition-colors"
              >
                清空
              </button>
            </div>
          </div>
          <div class="grid grid-cols-8 sm:grid-cols-11 gap-1 max-h-36 overflow-y-auto pr-1 select-none">
            {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
              const isSelected = () => currentMonthDays().includes(d);
              return (
                <button
                  type="button"
                  onMouseDown={(e) => handleDayMouseDown(d, e)}
                  onMouseEnter={() => handleDayMouseEnter(d)}
                  class={`py-1 text-xs font-semibold rounded border transition-all cursor-pointer select-none ${
                    isSelected()
                      ? 'border-[var(--brand,#07c160)] bg-[var(--brand,#07c160)] text-white shadow-2xs font-bold'
                      : 'border-[#e5e7eb] bg-white text-[#4b5563] hover:border-[rgba(7,193,96,0.5)] hover:bg-[#f3f4f6]'
                  }`}
                >
                  {d}号
                </button>
              );
            })}
          </div>
        </div>
      </Show>
    </div>
  );
};
