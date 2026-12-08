import { createSignal, createEffect, For, Show } from '../utils/solidCompat';
import { normalizeInputValue, dispatchSmartInputEvent } from './Input.helpers';

import { DEFAULT_IP_PRESETS, parseIpParts, type InputIpSegmentProps } from './inputIpSegmentHelpers';
export type { InputIpSegmentProps };

export function InputIpSegment(props: InputIpSegmentProps) {
  const seed = parseIpParts(String(normalizeInputValue(props.value) ?? ''));
  const [seg0, setSeg0] = createSignal(seed[0]);
  const [seg1, setSeg1] = createSignal(seed[1]);
  const [seg2, setSeg2] = createSignal(seed[2]);
  const [seg3, setSeg3] = createSignal(seed[3]);
  const [dirty, setDirty] = createSignal(false);
  const [showPresetMenu, setShowPresetMenu] = createSignal(false);
  const [isFocused, setIsFocused] = createSignal(false);

  const inputRefs: (HTMLInputElement | undefined)[] = [undefined, undefined, undefined, undefined];
  let containerRef: HTMLDivElement | undefined;

  /** 未编辑直读外部 value；击键中用本地段，避免 EFFECT_RELAY_TEAR */
  const segments = (): [string, string, string, string] => {
    if (dirty()) return [seg0(), seg1(), seg2(), seg3()];
    return parseIpParts(String(normalizeInputValue(props.value) ?? ''));
  };

  const getFullIp = () => {
    const [s0, s1, s2, s3] = segments();
    if (!s0 && !s1 && !s2 && !s3) return '';
    return `${s0}.${s1}.${s2}.${s3}`;
  };

  const ensureDirtyFromExternal = () => {
    if (dirty()) return;
    const [a, b, c, d] = parseIpParts(String(normalizeInputValue(props.value) ?? ''));
    setSeg0(a);
    setSeg1(b);
    setSeg2(c);
    setSeg3(d);
    setDirty(true);
  };

  const writeSeg = (index: number, val: string) => {
    ensureDirtyFromExternal();
    if (index === 0) setSeg0(val);
    else if (index === 1) setSeg1(val);
    else if (index === 2) setSeg2(val);
    else setSeg3(val);
  };

  const notifyChange = (newIp: string) => {
    const syntheticEvt = { currentTarget: containerRef, target: { value: newIp } } as any;
    dispatchSmartInputEvent(props.onInput, syntheticEvt, newIp);
    dispatchSmartInputEvent(props.onChange, syntheticEvt, newIp);
  };

  const sanitizeSegment = (val: string) => {
    const numOnly = val.replace(/\D/g, '');
    if (!numOnly) return '';
    const n = parseInt(numOnly, 10);
    if (n > 255) return '255';
    return String(n);
  };

  const handleSegmentInput = (index: number, e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const raw = e.currentTarget.value;
    const sanitized = sanitizeSegment(raw);
    e.currentTarget.value = sanitized;
    writeSeg(index, sanitized);

    const fullIp = getFullIp();
    notifyChange(fullIp);

    // 智能向后跳转：输入 3 位数字，或者输入的值已无法再加一位（例如 >= 26），自动跳到下一格
    if (sanitized.length === 3 || (sanitized.length === 2 && parseInt(sanitized, 10) > 25)) {
      if (index < 3) {
        inputRefs[index + 1]?.focus();
        inputRefs[index + 1]?.select();
      }
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent) => {
    // 敲击 '.' 或空格：跳转下一格
    if (e.key === '.' || e.key === ' ' || e.key === 'Decimal') {
      e.preventDefault();
      if (index < 3) {
        inputRefs[index + 1]?.focus();
        inputRefs[index + 1]?.select();
      }
      return;
    }

    // 敲击退格键：如果当前格为空，自动回跳到上一格并选中
    if (e.key === 'Backspace') {
      const el = inputRefs[index];
      if (el && el.selectionStart === 0 && el.selectionEnd === 0 && index > 0) {
        e.preventDefault();
        inputRefs[index - 1]?.focus();
        inputRefs[index - 1]?.select();
      }
      return;
    }

    // 左右方向键在输入格之间穿梭
    if (e.key === 'ArrowLeft' && inputRefs[index]?.selectionStart === 0 && index > 0) {
      e.preventDefault();
      inputRefs[index - 1]?.focus();
      return;
    }
    if (e.key === 'ArrowRight' && inputRefs[index]?.selectionEnd === inputRefs[index]?.value.length && index < 3) {
      e.preventDefault();
      inputRefs[index + 1]?.focus();
      return;
    }
  };

  const handlePaste = (e: ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData?.getData('text')?.trim() || '';
    const match = text.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (match) {
      ensureDirtyFromExternal();
      setSeg0(sanitizeSegment(match[1] || ''));
      setSeg1(sanitizeSegment(match[2] || ''));
      setSeg2(sanitizeSegment(match[3] || ''));
      setSeg3(sanitizeSegment(match[4] || ''));
      notifyChange(getFullIp());
      inputRefs[3]?.focus();
      return;
    }
    // 纯数字粘贴到当前格子
    const sanitized = sanitizeSegment(text.slice(0, 3));
    document.execCommand('insertText', false, sanitized);
  };

  // 快捷网段选择
  const applyPreset = (presetPrefix: string) => {
    const parts = presetPrefix.split('.');
    if (parts.length >= 3) {
      ensureDirtyFromExternal();
      setSeg0(parts[0] || '192');
      setSeg1(parts[1] || '168');
      setSeg2(parts[2] || '1');
      setSeg3(seg3());
      notifyChange(getFullIp());
      setShowPresetMenu(false);
      // 焦点直接落在第 4 段主机号上，方便用户敲入最后一位
      inputRefs[3]?.focus();
      inputRefs[3]?.select();
    }
  };

  // 点击外部关闭预设菜单
  const handleClickOutside = (e: MouseEvent) => {
    if (containerRef && !containerRef.contains(e.target as Node)) {
      setShowPresetMenu(false);
    }
  };

  createEffect(
    () => showPresetMenu(),
    (show) => {
      if (show) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
      }
    }
  );

  const clearAll = () => {
    setDirty(true);
    setSeg0('');
    setSeg1('');
    setSeg2('');
    setSeg3('');
    notifyChange('');
    setDirty(false);
    inputRefs[0]?.focus();
  };

  const presets = () => props.ipPresets || DEFAULT_IP_PRESETS;

  return (
    <div class={`relative flex flex-col gap-1 ${props.class || ''}`} ref={containerRef}>
      <Show when={props.label}>
        <label class="text-sm font-medium text-[var(--text-secondary)]">{props.label}</label>
      </Show>

      <div
        class={`
          flex items-center justify-between w-full px-2 rounded-lg border transition-all duration-200
          bg-[var(--bg-input,var(--bg-card,#fff))] text-[var(--text-primary,#0f172a)]
          ${props.size === 'xs' ? 'h-6.5 text-[10px] rounded-lg' : props.size === 'md' ? 'h-10 text-[14px] rounded-[12px]' : props.size === 'lg' ? 'h-12 text-[15px] rounded-[14px]' : 'h-9 text-xs rounded-[10px]'}
          ${props.error ? 'border-[var(--danger,#ef4444)]' : isFocused() ? 'border-[var(--product-brand,#3b82f6)] ring-2 ring-[var(--product-brand-glow,rgba(47,126,246,0.2))]' : 'border-[var(--border,#cbd5e1)] hover:border-[var(--border-active,#94a3b8)]'}
          ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        onFocusIn={() => setIsFocused(true)}
        onFocusOut={(e) => {
          if (!containerRef?.contains(e.relatedTarget as Node)) {
            setIsFocused(false);
            setDirty(false);
          }
        }}
      >
        {/* 4 个分段输入区 */}
        <div class="flex items-center flex-1 min-w-0 overflow-hidden" onPaste={handlePaste}>
          <For keyed={false} each={segments()}>
            {(val, idx) => (
              <>
                <input
                  ref={(el) => { inputRefs[idx] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={3}
                  disabled={props.disabled}
                  value={val()}
                  placeholder={idx === 0 ? '192' : idx === 1 ? '168' : idx === 2 ? '1' : '100'}
                  onInput={(e) => handleSegmentInput(idx, e as any)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  class="flex-1 min-w-[24px] max-w-[36px] text-center font-mono text-xs font-semibold bg-transparent border-0 outline-none p-0 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] select-all"
                />
                <Show when={idx < 3}>
                  <span class="text-[var(--text-muted)] font-black text-xs select-none px-0.5 shrink-0 pointer-events-none">.</span>
                </Show>
              </>
            )}
          </For>
        </div>

        {/* 右侧：网段快捷选择按钮 + 清除按钮 */}
        <div class="flex items-center gap-1 shrink-0 ml-1">
          <Show when={props.clearable !== false && getFullIp().length > 0 && !props.disabled}>
            <button
              type="button"
              tabIndex={-1}
              onClick={clearAll}
              class="w-4 h-4 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              title="清空 IP"
            >
              <span class="i-carbon-close text-[10px]" />
            </button>
          </Show>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowPresetMenu(!showPresetMenu());
            }}
            class={`px-1.5 py-0.5 rounded text-[10px] font-bold flex items-center gap-0.5 transition-colors cursor-pointer border ${
              showPresetMenu()
                ? 'bg-[var(--brand-10)] text-brand border-[rgba(var(--brand-rgb),0.3)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.2)]'
                : 'bg-slate-100 text-slate-600 hover:text-brand hover:bg-slate-200 border-slate-200'
            }`}
            title="快捷选择常用局域网网段"
          >
            <span>网段</span>
            <span class="i-carbon-chevron-down text-[9px]" />
          </button>
        </div>
      </div>

      {/* 快捷常用网段下拉面板 */}
      <Show when={showPresetMenu()}>
        <div class="absolute right-0 top-full mt-1.5 w-52 p-1.5 bg-white border border-slate-200 rounded-xl shadow-2xl z-[9999] flex flex-col gap-1">
          <div class="px-2.5 py-1.5 text-[11px] font-bold text-slate-500 border-b border-slate-100 flex items-center justify-between">
            <span>常用局域网段 (一键填充)</span>
            <span class="i-carbon-network-3 text-xs text-slate-400" />
          </div>
          <div class="max-h-48 overflow-y-auto flex flex-col gap-0.5 px-0.5 pb-0.5">
            <For keyed={false} each={presets()}>
              {(prefix) => (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    applyPreset(prefix());
                  }}
                  class="w-full px-2.5 py-1.5 text-left rounded-lg text-xs font-mono font-semibold hover:bg-slate-100 hover:text-brand text-slate-800 transition-colors flex items-center justify-between group cursor-pointer"
                >
                  <span>{prefix()}.<span class="text-brand font-bold">x</span></span>
                  <span class="text-[10px] text-slate-400 group-hover:text-brand font-sans">填充网段</span>
                </button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={props.showErrorText && props.error}>
        <span class="text-xs text-[var(--danger,#ef4444)] ml-0.5">{props.error}</span>
      </Show>
    </div>
  );
}
