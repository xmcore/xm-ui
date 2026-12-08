import { omit, Show, createSignal, createMemo, untrack } from '../utils/solidCompat';
import { useGlass } from '../contexts/GlassContext';
import {
  type InputProps,
  inputTrailingActionBtnClass,
  dispatchInputValueUpdate,
  normalizeInputValue,
  dispatchSmartInputEvent,
  createControlledInputDraft,
} from './Input.helpers';
import { InputIpSegment } from './InputIpSegment';
import { InputExpandModal } from './InputExpandModal';
import { InputActionPopover } from './InputActionPopover';
import {
  resolveInputPopoverActions,
  type InputPopoverActionKey,
} from './inputPopoverActions';
import { applyInputTransform } from './inputClipboard';
import { createInputActionHandlers } from './inputActionHandlers';

export { inputTrailingActionBtnClass, type InputProps, InputIpSegment };

export function Input(props: InputProps) {
  if (props.ipInput) return <InputIpSegment {...props} />;

  const others = omit(props, 'value', 'label', 'error', 'showErrorText', 'prefixIcon', 'suffixIcon', 'suffix', 'class', 'id', 'clearable', 'onClear', 'size', 'ref', 'onInput', 'onFocus', 'onBlur', 'onChange', 'onClick', 'loading', 'loadingIcon', 'prompt', 'suffixText', 'pathPicker', 'pickerType', 'customPathPicker', 'onPathPick', 'glass', 'ipInput', 'ipPresets', 'copyable', 'copyText', 'copyTooltip', 'onCopy', 'expandable', 'expandTitle', 'expandPlaceholder', 'expandMaxLength', 'expandTip', 'expandRows', 'pasteable', 'actionPopover', 'valueTransform', 'bare', 'inputClass', 'prioritizeContent', 'contentMinCh');
  const inputId = untrack(() => props.id) || `xm-input-${Math.random().toString(36).slice(2, 9)}`;
  const normalizedValue = () => normalizeInputValue(props.value);
  const valueDraft = createControlledInputDraft(normalizedValue);
  const [localHasValue, setLocalHasValue] = createSignal(untrack(() => String(normalizedValue() ?? '').length > 0));

  const hasValue = () => {
    const v = normalizedValue();
    return v !== undefined ? String(v).length > 0 : localHasValue();
  };

  let localRef!: HTMLInputElement;
  const syncHasFromEl = (el: HTMLInputElement | null | undefined) => {
    if (!el) return;
    const has = String(el.value || '').length > 0;
    if (has !== untrack(hasValue)) setLocalHasValue(has);
  };

  const handlerProps = props as {
    onFocus?: (e: Event & { currentTarget: HTMLInputElement }) => void;
    onBlur?: (e: Event & { currentTarget: HTMLInputElement }) => void;
    onClick?: (e: MouseEvent & { currentTarget: HTMLInputElement }) => void;
  };
  const [copied, setCopied] = createSignal(false);
  const [actionPopoverOpen, setActionPopoverOpen] = createSignal(false);

  const shapeValue = (raw: string) => applyInputTransform(raw, props.valueTransform);

  const { handleCopy, handlePaste, handleClear, handlePathPick } = createInputActionHandlers({
    props,
    getRef: () => localRef,
    normalizedValue,
    valueDraft,
    setLocalHasValue,
    setCopied,
    shapeValue,
  });

  const [isExpandOpen, setIsExpandOpen] = createSignal(false);
  const [expandTempText, setExpandTempText] = createSignal('');

  const handleOpenExpand = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setExpandTempText(props.value !== undefined ? String(normalizedValue() ?? '') : (localRef?.value ?? ''));
    setIsExpandOpen(true);
  };
  const handleConfirmExpand = () => {
    const nextVal = expandTempText();
    if (props.value !== undefined) { valueDraft.write(nextVal); valueDraft.markClean(); }
    if (localRef) localRef.value = nextVal;
    dispatchInputValueUpdate(localRef, nextVal, { onInput: props.onInput, onChange: props.onChange });
    setLocalHasValue(nextVal.length > 0); setIsExpandOpen(false);
  };

  const textLike = () => {
    const t = (others.type as string) || '';
    return !['hidden', 'file', 'radio', 'checkbox', 'range', 'color', 'reset', 'submit', 'button', 'image'].includes(t);
  };

  const builtInPaste = createMemo(() => {
    if (props.pasteable === false || others.readOnly || others.disabled || props.suffixText) return false;
    if (props.pasteable === true) return true;
    return textLike();
  });

  const builtInClear = createMemo(() => {
    if (props.clearable === false || others.disabled || props.suffixText) return false;
    if (props.clearable === true) return true;
    if (others.readOnly) return false;
    if (props.suffix !== undefined || props.pathPicker || props.copyable) return false;
    return textLike();
  });

  const showPaste = () => builtInPaste() && !props.loading;
  const showClear = () => builtInClear() && !props.loading;
  const showInlineClear = () => showClear() && hasValue() && !props.bare && !props.suffixIcon;

  const suffixTextWidth = createMemo(() => {
    if (!props.suffixText) return 0;
    return Math.floor(props.suffixText.length * 7.5) + 24;
  });

  const rightPaddingClass = createMemo(() => {
    if (props.suffixText) return '';
    if (props.suffix !== undefined || !!props.suffixIcon || props.loading || showInlineClear()) return 'pr-9';
    return 'pr-3';
  });

  const popoverActions = createMemo(() => {
    if (props.actionPopover === false || props.bare || others.disabled || others.readOnly || props.loading) {
      return [];
    }
    return resolveInputPopoverActions({
      showPaste: showPaste(),
      showClear: showClear(),
      hasValue: hasValue(),
      pathPicker: props.pathPicker,
      pickerType: props.pickerType,
      copyable: props.copyable,
      copied: copied(),
      hasCopyTarget: Boolean(props.copyText) || hasValue(),
      expandable: props.expandable,
    });
  });

  const handlePopoverAction = async (key: InputPopoverActionKey, e: MouseEvent) => {
    setActionPopoverOpen(false);
    if (key === 'paste') await handlePaste(e);
    else if (key === 'copy') await handleCopy(e);
    else if (key === 'clear') handleClear();
    else if (key === 'pathPicker') await handlePathPick();
    else if (key === 'expand') handleOpenExpand(e);
  };

  const inheritedGlass = useGlass();
  const isGlassMode = createMemo(() => props.glass ?? inheritedGlass());

  const contentMinCh = createMemo(() => {
    const fixed = props.contentMinCh
    const adaptive = () => {
      if (!props.prioritizeContent) return 0
      const v = String(normalizedValue() ?? '')
      const ph = String(props.placeholder ?? '')
      const len = Math.max(v.length, ph.length, 3)
      const cap = props.maxLength != null ? Math.min(len, Number(props.maxLength)) : len
      return cap + 2
    }
    const ch = Math.max(fixed ?? 0, adaptive())
    return ch > 0 ? ch : undefined
  })

  const contentMinStyle = createMemo(() => {
    const ch = contentMinCh()
    return ch ? (`min(100%, ${ch}ch)` as const) : undefined
  })

  return (
    <div class={`${props.bare ? 'relative flex min-w-0 flex-1 items-center' : 'flex min-w-0 max-w-full flex-col gap-1.5'} pywebview-no-drag ${props.class || ''}`}>
      <Show when={!props.bare}>
      <style>{`
        #${inputId}:focus { border-color: var(--product-brand) !important; box-shadow: inset 0 0 0 ${props.size === 'xs' ? '1px' : '2px'} var(--product-brand-glow, rgba(47, 126, 246, 0.25)) !important; outline: none !important; }
        #${inputId}[type="number"]::-webkit-outer-spin-button, #${inputId}[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        #${inputId}[type="number"] { -moz-appearance: textfield; }
      `}</style>
      </Show>
      <Show when={props.label}>
        <label for={inputId} class={`text-sm font-500 ml-0.5 ${isGlassMode() ? 'text-white font-bold drop-shadow-sm' : 'text-[var(--text-secondary)]'}`}>
          {props.label}
        </label>
      </Show>
      <InputActionPopover
        open={actionPopoverOpen()}
        onOpenChange={setActionPopoverOpen}
        actions={popoverActions()}
        onAction={handlePopoverAction}
      >
        <div
          class="relative flex min-w-0 w-full items-center"
          style={contentMinStyle() ? { 'min-width': contentMinStyle() } : undefined}
        >
          <Show when={props.prefixIcon}>
            <span class={`${props.prefixIcon} absolute ${isGlassMode() ? 'text-[rgba(255,255,255,0.7)]' : 'text-[var(--text-muted)]'} inline-block shrink-0 pointer-events-none z-10 ${props.size === 'xs' ? 'left-2.5 text-xs' : 'left-3 text-sm'}`} />
          </Show>
          <Show when={props.prompt}>
            <div class={`absolute left-0 top-0 bottom-0 flex items-center pointer-events-none select-none text-[var(--text-muted)] font-medium z-10 ${props.prefixIcon ? (props.size === 'xs' ? 'pl-6' : 'pl-8') : (props.size === 'xs' ? 'pl-2' : 'pl-2.5')}`}>
              {props.prompt}:
            </div>
          </Show>
          <input
            id={inputId}
            ref={(el) => {
              localRef = el;
              if (typeof props.ref === 'function') props.ref(el);
            }}
            value={valueDraft.displayValue()}
            onInput={(e) => {
              const currentTarget = e.currentTarget as HTMLInputElement;
              const nextVal = shapeValue(currentTarget.value);
              if (nextVal !== currentTarget.value) currentTarget.value = nextVal;
              if (props.value !== undefined) {
                valueDraft.write(nextVal);
                setLocalHasValue(nextVal.length > 0);
              } else {
                syncHasFromEl(currentTarget);
              }
              setActionPopoverOpen(false);
              dispatchSmartInputEvent(props.onInput, e, nextVal);
            }}
            onFocus={(e) => {
              const v = untrack(normalizedValue);
              if (v !== undefined) setLocalHasValue(String(v ?? '').length > 0);
              else syncHasFromEl(e.currentTarget);
              if (popoverActions().length > 0) setActionPopoverOpen(true);
              handlerProps.onFocus?.(e);
            }}
            onClick={(e) => {
              if (popoverActions().length > 0 && !actionPopoverOpen()) {
                setActionPopoverOpen(true);
              }
              handlerProps.onClick?.(e);
            }}
            onBlur={(e) => {
              if (props.value !== undefined) valueDraft.markClean();
              setActionPopoverOpen(false);
              handlerProps.onBlur?.(e);
            }}
            onChange={(e) => {
              const currentTarget = e.currentTarget as HTMLInputElement;
              const rawVal = currentTarget.value;
              const v = untrack(normalizedValue);
              if (v === undefined) syncHasFromEl(currentTarget);
              dispatchSmartInputEvent(props.onChange, e, rawVal);
            }}
            class={`
              w-full min-w-0 font-medium outline-none disabled:opacity-50 disabled:cursor-not-allowed
              ${contentMinCh() ? 'overflow-x-auto' : ''}
              ${props.inputClass || ''}
              ${props.bare
                ? 'h-6 border-0 bg-transparent shadow-none rounded-none px-0 pl-0 text-sm text-[#0f172a] placeholder:text-[#9ca3af]'
                : `transition-all duration-200 ${isGlassMode()
                  ? 'bg-[rgba(255,255,255,0.06)] backdrop-blur-md text-white placeholder:text-[rgba(255,255,255,0.5)] border border-[rgba(255,255,255,0.15)] hover:border-[rgba(255,255,255,0.25)] hover:bg-[rgba(255,255,255,0.09)] focus:border-[var(--brand,var(--product-brand))] focus:bg-[rgba(0,0,0,0.3)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]'
                  : 'bg-[var(--bg-input,var(--bg-card,#fff))] text-[var(--text-primary,#0f172a)] placeholder:text-[var(--text-muted,#94a3b8)] placeholder:font-normal ' + (props.error ? 'border-[var(--danger,#ef4444)]' : 'border border-[var(--border,#cbd5e1)] hover:border-[var(--border-active,#94a3b8)] focus:border-[var(--brand,var(--product-brand))] shadow-sm')} ${props.size === 'xs' ? 'h-6.5 text-[10px] rounded-md' : props.size === 'sm' ? 'h-8 text-xs rounded-lg' : props.size === 'md' ? 'h-10 text-[14px] rounded-[12px]' : props.size === 'lg' ? 'h-12 text-[15px] rounded-[14px]' : 'h-8 text-xs rounded-lg'} ${props.prompt ? (props.prefixIcon ? (props.size === 'xs' ? 'pl-[76px]' : 'pl-[88px]') : (props.size === 'xs' ? 'pl-[54px]' : 'pl-[64px]')) : (props.prefixIcon ? (props.size === 'xs' ? 'pl-7' : 'pl-8') : (props.size === 'xs' ? 'pl-2.5' : 'pl-3'))}`}
              ${rightPaddingClass()}
            `}
            style={{ "padding-right": props.suffixText ? `${suffixTextWidth()}px` : undefined }}
            {...others}
          />
          <Show when={props.loading}>
            <span class={`${props.loadingIcon || 'i-carbon-circle-dash'} absolute text-[var(--brand)] animate-spin ${props.size === 'xs' ? 'right-2 text-xs' : 'right-3 text-sm'}`} />
          </Show>
          <Show when={!!props.suffixIcon && props.suffix === undefined && !props.loading}>
            <span class={`${props.suffixIcon} absolute text-[var(--text-muted)] pointer-events-none ${props.size === 'xs' ? 'right-2 text-xs' : 'right-3 text-sm'}`} />
          </Show>
          <Show when={showInlineClear() || props.suffix !== undefined}>
            <div class="absolute right-1.5 flex items-center gap-0.5 z-10">
              <Show when={showInlineClear()}>
                <button type="button" aria-label="清空" title="清空" class={inputTrailingActionBtnClass} onMouseDown={(e) => e.preventDefault()} onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleClear(); }}>
                  <span class="i-carbon-close-filled text-xs pointer-events-none" />
                </button>
              </Show>
              <Show when={props.suffix !== undefined}>{props.suffix}</Show>
            </div>
          </Show>
          <Show when={props.suffixText}>
            <div class={`absolute right-0 top-0 bottom-0 flex items-center justify-center px-3 text-xs rounded-r-[inherit] pointer-events-none select-none font-sans z-10 ${props.glass ? 'text-[rgba(255,255,255,0.7)] bg-[rgba(255,255,255,0.06)] border-l border-[rgba(255,255,255,0.12)]' : 'text-slate-500 bg-[rgba(255,255,255,0.05)] border-l border-[var(--border,#e5e7eb)]'}`}>
              {props.suffixText}
            </div>
          </Show>
        </div>
      </InputActionPopover>
      <Show when={props.expandable}>
        <InputExpandModal
          open={isExpandOpen()}
          onClose={() => setIsExpandOpen(false)}
          title={props.expandTitle}
          label={props.label}
          value={expandTempText()}
          onValueChange={setExpandTempText}
          onConfirm={handleConfirmExpand}
          placeholder={props.expandPlaceholder || props.placeholder}
          maxLength={props.expandMaxLength}
          tip={props.expandTip}
          rows={props.expandRows}
        />
      </Show>
      <Show when={props.error && props.showErrorText !== false}>
        <span class="text-xs text-[var(--danger,#ef4444)] ml-0.5 font-medium">{props.error}</span>
      </Show>
    </div>
  );
}
