import { Show } from '../../utils/solidCompat';
import type { IndustryProfile, IndustryPickerProps } from './types';
import { useIndustryPicker } from './useIndustryPicker';
import { IndustryPickerPanel } from './IndustryPickerPanel';
import { ConfirmModal } from '../ConfirmModal';
import { Tooltip } from '../Tooltip';
import { XmDropdownPanel } from '../XmDropdownPanel';

export type { IndustryProfile, IndustryPickerProps };

export function IndustryPicker(props: IndustryPickerProps) {
  const state = useIndustryPicker(props);

  const renderTrigger = () => (
    <button
      type="button"
      class={props.compact
        ? `rounded-lg px-1.5 py-1 font-bold flex items-center gap-1 transition-colors cursor-pointer border whitespace-nowrap shrink-0 bg-[var(--bg-card)] border-[var(--border-subtle)] ${state.themeClasses().trigger}`
        : `flex items-center gap-1.5 px-2.5 py-1 rounded-xl border font-bold transition-all w-full relative group/trigger ${props.size === 'sm' ? 'h-8 text-xs' : 'h-10 text-sm'} ${state.themeClasses().trigger}`
      }
      onClick={() => state.setOpen(!state.open())}
    >
      <Show
        when={props.compact}
        fallback={
          <>
            <div class={`${state.triggerDisplay().icon} ${state.themeClasses().icon} ${props.size === 'sm' ? 'text-[12px]' : 'text-base'}`} />
            <Show when={props.prompt}>
              <span class="shrink-0 text-[var(--text-muted)] font-800">
                {props.prompt}:
              </span>
            </Show>
            <span class="truncate flex-1 text-left">
              {state.triggerDisplay().text}
            </span>
          </>
        }
      >
        <div
          class="w-5 h-5 rounded-full overflow-hidden border flex items-center justify-center shrink-0 bg-[var(--bg-tertiary)] border-[var(--border-subtle)]"
        >
          <div class={`${state.triggerDisplay().icon} ${state.themeClasses().icon} text-[11px]`} />
        </div>
      </Show>
      
      <Show 
        when={props.clearable && state.triggerDisplay().hasValue}
        fallback={<div class={`i-carbon-chevron-down ${state.themeClasses().icon} transition-transform ${props.size === 'sm' ? 'text-[10px]' : 'text-xs'} ${state.open() ? 'rotate-180' : ''}`} />}
      >
        <div 
          class="i-carbon-close-filled text-[var(--text-muted)] hover:text-[var(--product-brand)] transition-colors text-sm"
          onClick={(e) => {
            e.stopPropagation();
            if (props.onChange) props.onChange(props.mode === 'multiple' ? [] : '', '', undefined as any);
          }}
        />
      </Show>
    </button>
  );

  return (
    <div class={`relative w-full industry-picker-container ${props.inline ? 'flex-1 flex flex-col min-h-0' : ''}`}>
      <Show
        when={!props.inline}
        fallback={<IndustryPickerPanel props={props} state={state} />}
      >
        <XmDropdownPanel
          open={state.open()}
          onOpenChange={(v) => state.setOpen(v)}
          keepAlive={true}
          align={props.align || (props.compact ? 'right' : 'left')}
          group={props.compact ? 'global-header-dropdowns' : undefined}
          class="w-full"
          arrowBg="var(--bg-card, var(--bg-panel, #ffffff))"
          arrowBorder="var(--border-subtle, #e2e8f0)"
          arrowOffset={props.compact ? '32px' : '24px'}
          panelClass="w-[360px] max-w-[calc(100vw-32px)] bg-[var(--bg-card,var(--bg-panel,#ffffff))] border border-[var(--border-subtle)] shadow-xl rounded-2xl overflow-hidden flex flex-col"
          trigger={
            <Show when={props.tooltip} fallback={renderTrigger()}>
              <Tooltip content={props.tooltip!} placement="top">
                {renderTrigger()}
              </Tooltip>
            </Show>
          }
        >
          <IndustryPickerPanel props={props} state={state} />
        </XmDropdownPanel>
      </Show>

      <ConfirmModal
        open={!!state.pendingIndustry()}
        onClose={() => state.setPendingIndustry(null)}
        onConfirm={state.confirmSwitch}
        title="确认切换行业？"
        description="切换后机器人将采用新行业的知识库和回复策略"
        confirmText="确认切换"
        type="warning"
        confirmPopconfirm={{
          title: <div class="flex items-center gap-1">确定要切换行业至 <span class="text-[var(--product-brand)] font-black">{state.pendingIndustry()?.name}</span> 吗？</div>,
          description: (
            <div class="mt-1">
              切换后，机器人将以新选择的行业作为 <span class="text-amber-600 font-bold underline">业务话术</span> 与 <span class="text-amber-600 font-bold underline">知识库</span>。
            </div>
          ),
          okText: "确定切换",
          okVariant: "warning"
        }}
      >
        <div class="w-full flex flex-col items-center py-2 relative">
          <div class="w-full max-w-[280px] flex flex-col items-center justify-center py-4 rounded-2xl border transition-all bg-[var(--bg-panel)] border-[var(--border)]">
            <div class="text-[11px] mb-1 font-medium tracking-wide text-[var(--text-muted)]">当前行业</div>
            <div class="text-[15px] font-bold text-[var(--text-secondary)]">{Array.isArray(props.value) ? (props.value[0] || '未设置') : (props.value || '未设置')}</div>
          </div>

          <div class="z-10 -my-3 w-10 h-10 rounded-full flex items-center justify-center animate-bounce-in shadow-xl border bg-[var(--bg-elevated)] border-[var(--border)] shadow-[var(--shadow-lg)]">
            <div class="i-carbon-arrow-down text-[var(--product-brand)] text-xl" />
          </div>

          <div class="w-full max-w-[280px] flex flex-col items-center justify-center py-5 bg-[var(--brand-soft)] rounded-2xl border border-[var(--brand-20)] relative overflow-hidden shadow-sm transition-all">
            <div class="absolute inset-0 bg-gradient-to-b from-[var(--brand-10)] to-transparent opacity-60 pointer-events-none" />
            <div class="text-[11px] text-[var(--product-brand)] opacity-70 mb-1 font-bold tracking-wide relative z-10">即将切换至</div>
            <div class="text-xl font-black text-[var(--product-brand)] relative z-10">{state.pendingIndustry()?.name}</div>
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
}
export default IndustryPicker;
