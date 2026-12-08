import { Component, For, createEffect, createMemo, onSettled } from '../../utils/solidCompat';
import { buildHourOptions, buildMinuteOptions, nowTimeString, pad2, snapMinute } from './helpers';
import {
  EDGE_PAD,
  indexFromScrollTop,
  scheduleDoubleRaf,
  scrollIndexIntoCenter,
} from './timeWheelScroll';
import {
  MINUTE_STEP_MODES,
  type MinuteStepMode,
  modeToStep,
  nextMinuteStepMode,
} from './minuteStepPref';

export interface TimeWheelPanelProps {
  hour: number;
  minute: number;
  stepMinutes?: number;
  /** 弹层分钟步长模式（整点 / 30分 / 全分） */
  minuteMode: MinuteStepMode;
  onMinuteModeChange: (mode: MinuteStepMode) => void;
  onPickHour: (hour: number) => void;
  onPickMinute: (minute: number) => void;
  onPickNow: (time: string) => void;
}

export const TimeWheelPanel: Component<TimeWheelPanelProps> = (props) => {
  let hourListRef: HTMLDivElement | undefined;
  let minuteListRef: HTMLDivElement | undefined;
  let aligning = false;
  let hourTimer: ReturnType<typeof setTimeout> | undefined;
  let minuteTimer: ReturnType<typeof setTimeout> | undefined;

  const wheelStep = createMemo(() => modeToStep(props.minuteMode) || props.stepMinutes || 1);
  const hours = () => buildHourOptions();
  const minutes = () => buildMinuteOptions(wheelStep());
  const activeMinute = () => snapMinute(props.minute, wheelStep());
  const modeMeta = () => MINUTE_STEP_MODES.find((m) => m.id === props.minuteMode) || MINUTE_STEP_MODES[1]!;

  const alignToProps = () => {
    aligning = true;
    const mIdx = minutes().indexOf(activeMinute());
    scrollIndexIntoCenter(hourListRef, props.hour);
    scrollIndexIntoCenter(minuteListRef, mIdx >= 0 ? mIdx : 0);
    scheduleDoubleRaf(() => { aligning = false; });
  };

  createEffect(
    () => `${props.hour}:${activeMinute()}:${wheelStep()}:${props.minuteMode}`,
    () => { scheduleDoubleRaf(alignToProps); },
  );

  onSettled(() => {
    scheduleDoubleRaf(alignToProps);
    return () => {
      if (hourTimer) clearTimeout(hourTimer);
      if (minuteTimer) clearTimeout(minuteTimer);
    };
  });

  const settleHour = () => {
    if (aligning || !hourListRef) return;
    if (hourTimer) clearTimeout(hourTimer);
    hourTimer = setTimeout(() => {
      if (!hourListRef) return;
      const opts = hours();
      const idx = indexFromScrollTop(hourListRef.scrollTop, opts.length - 1);
      aligning = true;
      scrollIndexIntoCenter(hourListRef, idx);
      const h = opts[idx];
      if (h !== undefined && h !== props.hour) props.onPickHour(h);
      scheduleDoubleRaf(() => { aligning = false; });
    }, 60);
  };

  const settleMinute = () => {
    if (aligning || !minuteListRef) return;
    if (minuteTimer) clearTimeout(minuteTimer);
    minuteTimer = setTimeout(() => {
      if (!minuteListRef) return;
      const opts = minutes();
      const idx = indexFromScrollTop(minuteListRef.scrollTop, opts.length - 1);
      aligning = true;
      scrollIndexIntoCenter(minuteListRef, idx);
      const m = opts[idx];
      if (m !== undefined && m !== activeMinute()) props.onPickMinute(m);
      scheduleDoubleRaf(() => { aligning = false; });
    }, 60);
  };

  const colCls = 'flex-1 min-w-0 relative';
  const listCls = 'h-[180px] overflow-y-auto overscroll-contain [scrollbar-width:thin] snap-y snap-mandatory';
  const itemBase = `w-full h-9 flex items-center justify-center text-[13px] font-semibold tabular-nums rounded-md transition-colors snap-center shrink-0`;
  const spacerStyle = { height: `${EDGE_PAD}px`, 'flex-shrink': '0' } as const;

  return (
    <div class="w-[220px] rounded-xl overflow-hidden select-none">
      <div class="grid grid-cols-2 gap-0 border-b border-[var(--border-subtle)] bg-[var(--bg-panel,#f9fafb)]">
        <div class="py-1.5 text-center text-[11px] font-bold text-[var(--text-muted)] tracking-wide">时</div>
        <div class="py-1.5 text-center text-[11px] font-bold text-[var(--text-muted)] tracking-wide border-l border-[var(--border-subtle)]">分</div>
      </div>

      <div class="relative flex">
        <div class="pointer-events-none absolute inset-x-2 top-1/2 -translate-y-1/2 h-9 rounded-lg bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.18)] z-0" />

        <div class={`${colCls} border-r border-[var(--border-subtle)]`}>
          <div ref={hourListRef} class={listCls} data-time-wheel="hour" onScroll={settleHour}>
            <div aria-hidden="true" style={spacerStyle} />
            <For each={hours()} keyed={false}>
              {(h) => (
                <button
                  type="button"
                  class={`${itemBase} relative z-10 ${h() === props.hour ? 'text-[var(--brand)] font-black' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    aligning = true;
                    scrollIndexIntoCenter(hourListRef, h());
                    props.onPickHour(h());
                    scheduleDoubleRaf(() => { aligning = false; });
                  }}
                >
                  {pad2(h())}
                </button>
              )}
            </For>
            <div aria-hidden="true" style={spacerStyle} />
          </div>
        </div>

        <div class={colCls}>
          <div ref={minuteListRef} class={listCls} data-time-wheel="minute" onScroll={settleMinute}>
            <div aria-hidden="true" style={spacerStyle} />
            <For each={minutes()} keyed={false}>
              {(m) => (
                <button
                  type="button"
                  class={`${itemBase} relative z-10 ${m() === activeMinute() ? 'text-[var(--brand)] font-black' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    const idx = minutes().indexOf(m());
                    aligning = true;
                    scrollIndexIntoCenter(minuteListRef, idx >= 0 ? idx : 0);
                    props.onPickMinute(m());
                    scheduleDoubleRaf(() => { aligning = false; });
                  }}
                >
                  {pad2(m())}
                </button>
              )}
            </For>
            <div aria-hidden="true" style={spacerStyle} />
          </div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 px-2.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated,#fff)]">
        <button
          type="button"
          title={modeMeta().title}
          class="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[var(--brand-10)] px-2 py-1.5 rounded-lg transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            props.onMinuteModeChange(nextMinuteStepMode(props.minuteMode));
          }}
        >
          <span class={`${modeMeta().icon} text-sm shrink-0`} />
          <span>{modeMeta().label}</span>
        </button>
        <button
          type="button"
          class="text-[11px] font-bold text-[var(--brand)] hover:bg-[var(--brand-10)] px-2.5 py-1.5 rounded-lg transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            props.onPickNow(nowTimeString(wheelStep()));
          }}
        >
          此刻
        </button>
      </div>
    </div>
  );
};
