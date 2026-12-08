import {
  type Component,
  createMemo,
  createSignal,
  splitProps,
  For,
  Show,
} from '../utils/solidCompat';
import { Popover } from './Popover';
import type { SelectOption } from './Select';
import { createControlledInputDraft } from './Input.helpers';

/** SettingTile 横排：3 位数字 + 可点单位（Popover 小三角，面板宽=整框宽） */
export const COMPACT_NUMBER_UNIT_INPUT_CLASS =
  'shrink-0 !min-w-[8.25rem] !w-[8.5rem] max-w-full [&_input]:text-center [&_input]:tabular-nums';

export interface NumberUnitInputProps {
  value: number;
  onChange: (value: number) => void;
  unit: string;
  onUnitChange?: (unit: string) => void;
  unitOptions?: SelectOption[];
  min?: number;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  class?: string;
  disabled?: boolean;
  allowDecimal?: boolean;
}

const SHELL_HEIGHT: Record<NonNullable<NumberUnitInputProps['size']>, string> = {
  xs: 'h-[26px] min-h-[26px] text-[11px] rounded-md',
  sm: 'h-8 min-h-8 text-xs rounded-lg',
  md: 'h-10 min-h-10 text-[14px] rounded-[12px]',
  lg: 'h-12 min-h-12 text-[15px] rounded-[14px]',
};

const UNIT_PAD: Record<NonNullable<NumberUnitInputProps['size']>, string> = {
  xs: 'px-1.5 gap-0.5 text-[11px]',
  sm: 'px-1.5 gap-0.5 text-xs',
  md: 'px-2 gap-0.5 text-xs',
  lg: 'px-2 gap-1 text-sm',
};

function clampWithBounds(n: number, min: number, max: number) {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function labelForUnit(options: SelectOption[], unit: string) {
  const hit = options.find((o) => o && o.value === unit);
  return hit?.label ?? unit;
}

/** 数字 + 单位：单位区紧凑；多单位时用 Popover（Portal + 小三角），弹层宽度=整框 */
export const NumberUnitInput: Component<NumberUnitInputProps> = (props) => {
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'unit',
    'onUnitChange',
    'unitOptions',
    'min',
    'max',
    'size',
    'class',
    'disabled',
    'allowDecimal',
  ]);

  const size = () => local.size || 'md';
  const min = () => local.min ?? 0;
  const max = () => local.max ?? Number.MAX_SAFE_INTEGER;
  const valueDraft = createControlledInputDraft(() => String(local.value));

  const [pickerOpen, setPickerOpen] = createSignal(false);
  const [anchorWidth, setAnchorWidth] = createSignal(0);
  let shellRef: HTMLDivElement | undefined;

  const unitOptions = () => (Array.isArray(local.unitOptions) ? local.unitOptions : []);
  const unitLabel = createMemo(() => labelForUnit(unitOptions(), local.unit));
  const multiUnit = () => unitOptions().length > 1;

  const measureAnchor = () => {
    if (!shellRef) return;
    setAnchorWidth(Math.round(shellRef.getBoundingClientRect().width));
  };

  const popupStyle = () => {
    const w = anchorWidth();
    if (w <= 0) return undefined;
    return { width: `${w}px`, 'min-width': `${w}px`, 'max-width': `${w}px` };
  };

  const shellClass = () =>
    [
      'flex min-w-0 w-full max-w-full items-stretch overflow-hidden border border-[var(--border,#e5e7eb)]',
      'bg-[var(--bg-input,var(--bg-card,#fff))] shadow-sm transition-colors',
      'hover:border-[var(--border-active,#94a3b8)] focus-within:border-[var(--brand,var(--product-brand))]',
      'focus-within:shadow-[inset_0_0_0_1px_var(--brand,var(--product-brand))]',
      SHELL_HEIGHT[size()],
      local.class,
    ]
      .filter(Boolean)
      .join(' ');

  const commitNumber = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-') return;
    const n = local.allowDecimal ? Number.parseFloat(trimmed) : Number.parseInt(trimmed, 10);
    if (Number.isNaN(n)) return;
    local.onChange(clampWithBounds(n, min(), max()));
  };

  const unitMenu = () => (
    <div class="flex flex-col gap-0.5 min-w-0 w-full box-border">
      <For keyed={false} each={unitOptions()}>
        {(optAcc) => {
          const opt = optAcc();
          if (!opt) return null;
          const active = () => opt.value === local.unit;
          return (
            <button
              type="button"
              class={[
                'w-full rounded-lg px-2 py-1.5 text-center font-medium transition-colors outline-none cursor-pointer border-0',
                active()
                  ? 'bg-[var(--brand-10)] text-[var(--brand)]'
                  : 'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-hover,#f3f4f6)]',
              ]}
              onClick={() => {
                local.onUnitChange?.(String(opt.value));
                setPickerOpen(false);
              }}
            >
              {opt.label ?? opt.value}
            </button>
          );
        }}
      </For>
    </div>
  );

  const blockInputBubble = (e: Event) => {
    e.stopPropagation();
  };

  const shellBody = (
    <div ref={shellRef} class={shellClass()}>
      <input
        type="number"
        disabled={local.disabled}
        min={min()}
        max={max()}
        class="min-w-[3rem] w-0 flex-1 border-0 bg-transparent px-2 text-center font-medium text-[var(--text-primary)] outline-none disabled:cursor-not-allowed disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        value={valueDraft.displayValue() ?? ''}
        onPointerDown={blockInputBubble}
        onClick={blockInputBubble}
        onInput={(e) => {
          const next = e.currentTarget.value;
          valueDraft.write(next);
          commitNumber(next);
        }}
        onBlur={() => valueDraft.markClean()}
      />
      <Show when={unitOptions().length > 0 || Boolean(local.unit)}>
        <Show
          when={multiUnit()}
          fallback={
            <span
              class={[
                'flex h-full shrink-0 items-center justify-center border-l border-[var(--border,#e5e7eb)]',
                'text-[var(--text-secondary)] bg-[rgba(255,255,255,0.04)] select-none pointer-events-none',
                UNIT_PAD[size()],
              ]}
            >
              {unitLabel()}
            </span>
          }
        >
          <button
            type="button"
            disabled={local.disabled}
            class={[
              'flex h-full shrink-0 items-center justify-center border-l border-[var(--border,#e5e7eb)]',
              'font-medium text-[var(--text-secondary)] hover:text-[var(--brand)] transition-colors outline-none cursor-pointer',
              'disabled:cursor-not-allowed disabled:opacity-50 bg-[rgba(255,255,255,0.04)]',
              UNIT_PAD[size()],
            ]}
            style={pickerOpen() ? { color: 'var(--brand)' } : undefined}
          >
            <span class="whitespace-nowrap tabular-nums">{unitLabel()}</span>
            <span
              class="i-carbon-chevron-down text-[10px] shrink-0 opacity-70 transition-transform"
              style={{ transform: pickerOpen() ? 'rotate(180deg)' : undefined }}
            />
          </button>
        </Show>
      </Show>
    </div>
  );

  return (
    <Show
      when={multiUnit()}
      fallback={<div class="inline-flex min-w-0 max-w-full">{shellBody}</div>}
    >
      <Popover
        trigger="click"
        placement="bottom-start"
        showArrow={true}
        open={pickerOpen()}
        onOpenChange={(next) => {
          if (next) measureAnchor();
          if (local.disabled) return;
          setPickerOpen(next);
        }}
        noPadding={true}
        maxWidth="none"
        popupStyle={popupStyle()}
        popupClass="!p-1 !max-w-none box-border bg-[var(--bg-elevated,#ffffff)] border border-[var(--border,#e5e7eb)] rounded-xl shadow-xl"
        content={unitMenu()}
        class="inline-flex min-w-0 max-w-full"
      >
        {shellBody}
      </Popover>
    </Show>
  );
};

export default NumberUnitInput;