import { createSignal, createMemo, untrack, Component, Show, For, createEffect, Portal } from '../utils/solidCompat';
import { xmZVar } from '@xmcore/tokens';
// Helper functions for calendar logic
const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getStartDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay()

/** 与弹窗/滚动容器配合：日历在 body 上 fixed 定位，避免被 overflow 裁切 */
const POPUP_EST_HEIGHT = 400
const POPUP_WIDTH = 280

export interface DatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (val: string) => void;
  placeholder?: string;
  minDate?: string;
  disabled?: boolean;
  onOpen?: () => void;
  class?: string;
  clearable?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** 内置提示标签（如“日期:”），显示在值之前，用于紧凑布局 */
  prompt?: string;
}

export const DatePicker: Component<DatePickerProps> = (props) => {
  const [isOpen, setIsOpen] = createSignal(false);
  
  // 与 Select / Input size 令牌严格对齐，避免并排时被视觉压扁
  const sizeClass = () => {
    switch (props.size) {
      case 'md': return 'h-9 min-h-[36px] text-[13px] rounded-[10px]';
      case 'lg': return 'h-[42px] min-h-[42px] text-[14px] rounded-[12px]';
      default: return 'h-8 min-h-[32px] text-xs rounded-lg';
    }
  };

  // The month currently being viewed in the picker
  const [viewDate, setViewDate] = createSignal(untrack(() => props.value ? new Date(props.value) : new Date()))

  createEffect(
    () => props.value,
    (val) => {
      if (!val) return
      const d = new Date(val)
      if (!isNaN(d.getTime())) setViewDate(d)
    },
  )

  const [popoverPos, setPopoverPos] = createSignal({ top: 0, left: 0 })

  let containerRef: HTMLDivElement | undefined
  let popoverRef: HTMLDivElement | undefined

  function updatePopoverPosition() {
    if (!containerRef) return
    const r = containerRef.getBoundingClientRect()
    const gap = 6
    const actualHeight = popoverRef ? popoverRef.offsetHeight : POPUP_EST_HEIGHT
    const placeBelow = r.bottom + gap + actualHeight <= window.innerHeight
    const top = placeBelow
      ? r.bottom + gap
      : Math.max(8, r.top - gap - actualHeight)
    const left = Math.max(8, Math.min(r.left, window.innerWidth - POPUP_WIDTH - 8))
    setPopoverPos({ top, left })
  }

  createEffect(
    isOpen,
    (open) => {
      if (!open) return
      requestAnimationFrame(() => {
        requestAnimationFrame(() => updatePopoverPosition())
      })
      const onReposition = () => updatePopoverPosition()
      window.addEventListener('scroll', onReposition, true)
      window.addEventListener('resize', onReposition)
      return () => {
        window.removeEventListener('scroll', onReposition, true)
        window.removeEventListener('resize', onReposition)
      }
    },
  )

  createEffect(
    () => isOpen(),
    (open) => {
      if (!open) return
      const handleDocumentClick = (e: MouseEvent) => {
        const target = e.target as Node
        if (!target) return
        if (containerRef?.contains(target) || popoverRef?.contains(target)) return
        setIsOpen(false)
      }
      document.addEventListener('mousedown', handleDocumentClick, true)
      return () => {
        document.removeEventListener('mousedown', handleDocumentClick, true)
      }
    },
  )

  const toggleOpen = () => {
    if (props.disabled) return;
    const nextState = !isOpen();
    setIsOpen(nextState);
    if (nextState) {
      if (props.onOpen) props.onOpen();
      if (props.value) {
        setViewDate(new Date(props.value));
      } else {
        setViewDate(new Date());
      }
    }
  };

  const selectDate = (year: number, month: number, day: number) => {
    const m = month + 1;
    const ymd = `${year}-${m < 10 ? '0'+m : m}-${day < 10 ? '0'+day : day}`;
    props.onChange(ymd);
    setIsOpen(false);
  };

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    props.onChange('');
    setIsOpen(false);
  };

  const nextMonth = (e: Event) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate().getFullYear(), viewDate().getMonth() + 1, 1));
  };
  
  const prevMonth = (e: Event) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate().getFullYear(), viewDate().getMonth() - 1, 1));
  };

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const isCompactPrompt = () => Boolean(props.prompt);
  const rootSizeClass = () =>
    isCompactPrompt() ? 'w-fit max-w-full shrink-0' : 'w-full min-w-[148px]';

  return (
    <div ref={containerRef} class={`group relative box-border flex items-center ${rootSizeClass()} border border-[var(--border,#e5e7eb)] hover:border-[var(--border-active,#d1d5db)] bg-[var(--bg-input,var(--bg-card,#fff))] ${sizeClass()} ${props.class || ''}`} onClick={toggleOpen}>
      <div
        class={`flex items-center h-full cursor-pointer transition-colors whitespace-nowrap ${props.size === 'sm' || !props.size ? 'px-2.5 gap-1' : 'px-3 gap-1.5'} ${isCompactPrompt() ? 'gap-2' : 'w-full justify-between'} ${props.disabled ? 'opacity-50' : 'hover:opacity-100'}`}
      >
        <div class={`flex items-center gap-1.5 ${isCompactPrompt() ? 'shrink-0' : 'min-w-0 flex-1'}`}>
          <Show when={props.prompt}>
            <span class="shrink-0 text-[var(--text-muted)] font-800 text-xs">
              {props.prompt}:
            </span>
          </Show>
          <span class={`text-xs font-medium truncate tabular-nums ${props.value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
            {props.value ? props.value : (props.placeholder || '年/月/日')}
          </span>
        </div>
        <div class="relative w-4 h-4 flex items-center justify-center shrink-0 select-none">
          <Show 
            when={(props.clearable ?? true) && props.value && !props.disabled}
            fallback={<div class="i-carbon-calendar text-[var(--text-muted)] text-sm transition-colors" />}
          >
            <div class="relative w-full h-full flex items-center justify-center">
              <div class="i-carbon-calendar text-[var(--text-muted)] text-sm group-hover:hidden transition-colors" />
              <button
                type="button"
                onClick={handleClear}
                class="absolute inset-0 hidden group-hover:flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded outline-none bg-[var(--bg-input,var(--bg-card,#fff))]"
              >
                <div class="i-carbon-close-filled text-xs opacity-60 hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </Show>
        </div>
      </div>

      <Show when={isOpen()}>
        <Portal>
          <div
            ref={popoverRef}
            class="fixed p-4 bg-[var(--bg-elevated)] border border-[var(--border)] shadow-2xl rounded-3xl w-[280px] animate-fade-in pointer-events-auto"
            style={{
              top: `${popoverPos().top}px`,
              left: `${popoverPos().left}px`,
              'z-index': containerRef?.closest('.xm-popover-popup') ? xmZVar('dropdownRaised') : xmZVar('dropdown'),
            }}
            onClick={(e) => e.stopPropagation()}
            data-date-picker-popover
            data-xm-ignore-click-outside
          >
             <div class="flex items-center justify-between mb-5 px-1 mt-1">
             <button class="w-8 h-8 rounded-full hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] transition-colors" onClick={prevMonth}>
               <div class="i-carbon-chevron-left text-lg"/>
             </button>
             <span class="text-base font-black text-[var(--text-primary)] tracking-wide">{viewDate().getFullYear()}年 {viewDate().getMonth() + 1}月</span>
             <button class="w-8 h-8 rounded-full hover:bg-[var(--bg-hover)] flex items-center justify-center text-[var(--text-secondary)] transition-colors" onClick={nextMonth}>
               <div class="i-carbon-chevron-right text-lg"/>
             </button>
           </div>
           
           <div class="grid grid-cols-7 gap-1 mb-3 text-center text-xs font-bold text-[var(--text-muted)]">
             <For keyed={false} each={weekDays}>{d => <div class="py-1">{d}</div>}</For>
           </div>

           <div class="grid grid-cols-7 gap-1.5">
             <For each={Array.from({ length: getStartDayOfMonth(viewDate().getFullYear(), viewDate().getMonth()) })} keyed={false}>
               {() => <div></div>}
             </For>
             <For each={Array.from({ length: getDaysInMonth(viewDate().getFullYear(), viewDate().getMonth()) })} keyed={false}>
               {(_, i) => {
                 const day = i + 1;
                 const targetYmd = createMemo(() => {
                   const mStr = viewDate().getMonth() + 1;
                   return `${viewDate().getFullYear()}-${mStr < 10 ? '0'+mStr : mStr}-${day < 10 ? '0'+day : day}`;
                 });
                 const isSelected = createMemo(() => props.value === targetYmd());
                 const isToday = createMemo(() => new Date().toDateString() === new Date(viewDate().getFullYear(), viewDate().getMonth(), day).toDateString());
                 const isDisabled = createMemo(() => Boolean(props.minDate && targetYmd() < props.minDate));

                 return (
                   <button 
                     disabled={isDisabled()}
                     onClick={(e) => { e.stopPropagation(); selectDate(viewDate().getFullYear(), viewDate().getMonth(), day); }}
                     class={`h-8 w-full rounded-xl flex items-center justify-center text-sm font-bold transition-all relative
                       ${isDisabled() ? 'text-[var(--text-muted)] opacity-40 cursor-not-allowed' : 
                         isSelected() ? 'bg-[var(--brand)] text-white border border-[var(--brand-20)] scale-105 z-10' : 
                         isToday() ? 'bg-[var(--brand-10)] text-[var(--brand)] hover:bg-[var(--brand-20)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'}
                     `}
                   >
                     {day}
                   </button>
                 );
               }}
             </For>
           </div>
           
           <div class="mt-4 flex justify-end gap-2 px-1">
             <button class="text-[11px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-3 py-1.5 bg-[var(--bg-panel)] hover:bg-[var(--bg-hover)] rounded-lg" onClick={(e) => {
               e.stopPropagation();
               const now = new Date();
               const m = now.getMonth() + 1;
               const d = now.getDate();
               props.onChange(`${now.getFullYear()}-${m < 10 ? '0'+m : m}-${d < 10 ? '0'+d : d}`);
               setIsOpen(false);
             }}>
               今天
             </button>
           </div>
        </div>
        </Portal>
      </Show>
    </div>
  );
};
