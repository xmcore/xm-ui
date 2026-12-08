import { Show, type JSX } from '../utils/solidCompat';

export interface SelectTriggerAffixesProps {
  disabled?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshTooltip?: string;
  suffix?: JSX.Element;
  clearable?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  /** 收起态含清除与下拉箭头；展开态仅刷新/后缀与收起箭头 */
  variant: 'trigger' | 'combobox';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SelectTriggerAffixes(props: SelectTriggerAffixesProps) {
  const gap = () => (props.variant === 'trigger' ? 'gap-1.5' : 'gap-1');

  return (
    <div class={`flex items-center shrink-0 ${gap()}`}>
      <Show when={props.onRefresh && !props.disabled}>
        <button
          type="button"
          class="p-0.5 hover:bg-[var(--bg-hover)] rounded-full transition-colors flex items-center justify-center"
          onMouseDown={props.variant === 'combobox' ? (e) => e.preventDefault() : undefined}
          onClick={(e) => {
            e.stopPropagation();
            props.onRefresh?.();
          }}
          title={props.refreshTooltip || '刷新'}
        >
          <span
            class={`i-carbon-renew text-[14px] text-[var(--text-muted)] hover:text-[var(--text-primary)] ${props.refreshing ? 'animate-spin text-[var(--brand)]' : ''}`}
          />
        </button>
      </Show>
      <Show when={props.suffix !== undefined}>
        <div
          class="flex items-center shrink-0"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => e.stopPropagation()}
        >
          {props.suffix}
        </div>
      </Show>
      <Show when={props.variant === 'trigger' && (props.clearable ?? true) && props.value && !props.disabled}>
        <button
          type="button"
          class="p-0.5 hover:bg-[var(--bg-hover)] rounded-full transition-colors flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            props.onChange?.('');
          }}
          title="清除选择"
        >
          <span class="i-carbon-close text-[16px] text-[var(--text-muted)] hover:text-[var(--text-primary)]" />
        </button>
      </Show>
      <Show
        when={props.variant === 'trigger'}
        fallback={
          <button
            type="button"
            class="xm-select-chevron-btn"
            tabindex={-1}
            aria-label="收起"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => props.onOpenChange?.(false)}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        }
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          style={{ transform: props.open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
        >
          <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </Show>
    </div>
  );
}