import { createSignal, createEffect, createMemo, Component } from '../../utils/solidCompat';
import { Popover } from '../Popover';
import { joinTime, normalizeSegmentDigits, pad2, parseSegmentDraft, snapMinute, splitTime } from './helpers';
import {
  loadMinuteStepMode,
  modeToStep,
  saveMinuteStepMode,
  type MinuteStepMode,
} from './minuteStepPref';
import { TimeWheelPanel } from './TimeWheelPanel';

export interface TimePickerProps {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  class?: string;
  /** 弹层默认步长提示（可被用户偏好覆盖）；输入框始终自由录入不强制吸附 */
  stepMinutes?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const TimePicker: Component<TimePickerProps> = (props) => {
  const [open, setOpen] = createSignal(false);
  const parsed = () => splitTime(props.value);
  const [hourDraft, setHourDraft] = createSignal(pad2(parsed().hour));
  const [minuteDraft, setMinuteDraft] = createSignal(pad2(parsed().minute));
  const [panelHour, setPanelHour] = createSignal(parsed().hour);
  const [minuteMode, setMinuteMode] = createSignal<MinuteStepMode>(
    loadMinuteStepMode(props.stepMinutes),
  );
  const wheelStep = createMemo(() => modeToStep(minuteMode()));
  const [panelMinute, setPanelMinute] = createSignal(
    snapMinute(parsed().minute, wheelStep()),
  );

  let hourRef: HTMLInputElement | undefined;
  let minuteRef: HTMLInputElement | undefined;

  createEffect(
    () => props.value,
    (val) => {
      const next = String(val || '');
      const draftJoined = joinTime(
        parseSegmentDraft(hourDraft(), 23) ?? splitTime(next).hour,
        parseSegmentDraft(minuteDraft(), 59) ?? splitTime(next).minute,
      );
      // 仅在「正在编辑且草稿尚未提交」时跳过外同步，避免覆盖键入；
      // 父级批量改时刻（一键排期）时草稿已与 value 不一致且应立即跟上
      if (typeof document !== 'undefined') {
        const ae = document.activeElement;
        const editing = ae === hourRef || ae === minuteRef;
        if (editing && draftJoined !== next && (hourDraft().length < 2 || minuteDraft().length < 2)) {
          return;
        }
        if (editing && draftJoined === next) return;
      }
      const { hour, minute } = splitTime(next);
      setHourDraft(pad2(hour));
      setMinuteDraft(pad2(minute));
      if (!open()) {
        setPanelHour(hour);
        setPanelMinute(snapMinute(minute, wheelStep()));
      }
    },
  );

  /** 输入框自由提交：不按步长吸附，保留用户键入的任意分 */
  const commitDrafts = () => {
    const h = parseSegmentDraft(hourDraft(), 23);
    const m = parseSegmentDraft(minuteDraft(), 59);
    const next = joinTime(h ?? parsed().hour, m ?? parsed().minute);
    setHourDraft(pad2(splitTime(next).hour));
    setMinuteDraft(pad2(splitTime(next).minute));
    if (next !== props.value) props.onChange?.(next);
    return next;
  };

  /** 滚轮/此刻：按当前弹层步长吸附 */
  const applyWheelTime = (time: string, close = false) => {
    const { hour, minute } = splitTime(time);
    const snapped = joinTime(hour, snapMinute(minute, wheelStep()));
    setHourDraft(pad2(splitTime(snapped).hour));
    setMinuteDraft(pad2(splitTime(snapped).minute));
    setPanelHour(splitTime(snapped).hour);
    setPanelMinute(splitTime(snapped).minute);
    if (snapped !== props.value) props.onChange?.(snapped);
    if (close) setOpen(false);
  };

  const bump = (part: 'hour' | 'minute', delta: number) => {
    const cur = splitTime(commitDrafts());
    const next = part === 'hour'
      ? joinTime((cur.hour + delta + 24) % 24, cur.minute)
      : joinTime(cur.hour, (cur.minute + delta + 60) % 60);
    setHourDraft(pad2(splitTime(next).hour));
    setMinuteDraft(pad2(splitTime(next).minute));
    setPanelHour(splitTime(next).hour);
    setPanelMinute(snapMinute(splitTime(next).minute, wheelStep()));
    if (next !== props.value) props.onChange?.(next);
  };

  const handleMinuteModeChange = (mode: MinuteStepMode) => {
    setMinuteMode(mode);
    saveMinuteStepMode(mode);
    setPanelMinute(snapMinute(panelMinute(), modeToStep(mode)));
  };

  const handleOpenChange = (next: boolean) => {
    if (props.disabled) return;
    if (next) {
      const cur = splitTime(props.value);
      setPanelHour(cur.hour);
      setPanelMinute(snapMinute(cur.minute, wheelStep()));
      setOpen(true);
      return;
    }
    commitDrafts();
    setOpen(false);
  };

  const sizeClass = () => {
    switch (props.size) {
      case 'md': return 'h-10 text-[14px] rounded-[12px]';
      case 'lg': return 'h-12 text-[15px] rounded-[14px]';
      default: return 'h-8 min-h-[32px] text-xs rounded-lg';
    }
  };

  const isSegmentTransfer = (e: FocusEvent) => {
    const t = e.relatedTarget as Node | null;
    return t === hourRef || t === minuteRef;
  };

  const focusMinute = () => {
    queueMicrotask(() => {
      minuteRef?.focus();
      minuteRef?.select();
    });
  };

  const onSegKeyDown = (part: 'hour' | 'minute', e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); bump(part, 1); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); bump(part, -1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      commitDrafts();
      setOpen(false);
      (part === 'hour' ? hourRef : minuteRef)?.blur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      const { hour, minute } = parsed();
      setHourDraft(pad2(hour));
      setMinuteDraft(pad2(minute));
      setOpen(false);
    } else if (part === 'hour' && (e.key === ':' || e.key === 'ArrowRight') && hourRef && hourRef.selectionStart === hourRef.value.length) {
      e.preventDefault();
      focusMinute();
    } else if (part === 'minute' && e.key === 'ArrowLeft' && minuteRef && (minuteRef.selectionStart || 0) === 0) {
      e.preventDefault();
      hourRef?.focus();
      hourRef?.select();
    }
  };

  const wheelPanel = () => (
    <TimeWheelPanel
      hour={panelHour()}
      minute={panelMinute()}
      stepMinutes={wheelStep()}
      minuteMode={minuteMode()}
      onMinuteModeChange={handleMinuteModeChange}
      onPickHour={(h) => applyWheelTime(joinTime(h, panelMinute()), false)}
      onPickMinute={(m) => applyWheelTime(joinTime(panelHour(), m), false)}
      onPickNow={(time) => applyWheelTime(time, true)}
    />
  );

  return (
    <div class={`relative flex-1 w-full min-w-[120px] ${props.class || ''}`}>
      <div
        class={`w-full box-border flex items-center gap-0.5 px-2 transition-colors border ${sizeClass()}
          ${props.disabled ? 'opacity-50 cursor-not-allowed border-[var(--border-subtle)] bg-[var(--bg-card)]' : open() ? 'border-[var(--brand)] shadow-[0_0_0_1px_var(--brand)] bg-[var(--bg-input,var(--bg-card))]' : 'border-[var(--border-subtle)] hover:border-[var(--border-active,#d1d5db)] bg-[var(--bg-input,var(--bg-card))]'}`}
      >
        <input
          ref={hourRef} type="text" inputMode="numeric" maxlength={2} disabled={props.disabled}
          aria-label="小时" placeholder={props.placeholder ? undefined : '时'} value={hourDraft()}
          onFocus={() => { if (!props.disabled) hourRef?.select(); }}
          onInput={(e) => {
            const digits = normalizeSegmentDigits(e.currentTarget.value);
            setHourDraft(digits);
            e.currentTarget.value = digits;
            // 两位齐全即上抛，避免父级「一键排期」仍读到失焦前的旧 value
            if (digits.length === 2) {
              focusMinute();
              queueMicrotask(() => commitDrafts());
            }
          }}
          onBlur={(e) => { if (!isSegmentTransfer(e)) commitDrafts(); }}
          onKeyDown={(e) => onSegKeyDown('hour', e)}
          class="w-7 shrink-0 bg-transparent outline-none text-center font-semibold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />
        <span class="text-[var(--text-muted)] font-bold select-none shrink-0">:</span>
        <input
          ref={minuteRef} type="text" inputMode="numeric" maxlength={2} disabled={props.disabled}
          aria-label="分钟" placeholder="分" value={minuteDraft()}
          onFocus={() => { if (!props.disabled) minuteRef?.select(); }}
          onInput={(e) => {
            const digits = normalizeSegmentDigits(e.currentTarget.value);
            setMinuteDraft(digits);
            e.currentTarget.value = digits;
            if (digits.length === 2) queueMicrotask(() => commitDrafts());
          }}
          onBlur={(e) => { if (!isSegmentTransfer(e)) commitDrafts(); }}
          onKeyDown={(e) => onSegKeyDown('minute', e)}
          class="w-7 shrink-0 bg-transparent outline-none text-center font-semibold tabular-nums text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />

        <div class="ml-auto shrink-0">
          <Popover
            trigger="click"
            placement="bottomRight"
            showArrow={true}
            noPadding={true}
            open={open()}
            onOpenChange={handleOpenChange}
            popupClass="!p-0 !overflow-visible !max-w-none bg-[var(--bg-elevated,#ffffff)] border border-[var(--border-subtle,#e5e7eb)] rounded-xl shadow-xl"
            content={wheelPanel()}
          >
            <button
              type="button"
              tabIndex={-1}
              disabled={props.disabled}
              title="打开时分双列选择器"
              class="p-1 hover:text-[var(--brand)] text-[var(--text-muted)] rounded transition-colors outline-none cursor-pointer disabled:cursor-not-allowed"
            >
              <div class="i-carbon-time text-sm" />
            </button>
          </Popover>
        </div>
      </div>
    </div>
  );
};
