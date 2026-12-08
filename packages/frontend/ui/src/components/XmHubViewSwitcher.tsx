import { createMemo, For, Show } from '../utils/solidCompat';
import type { XmHubViewMode, XmHubViewSwitcherProps } from './xmHubTypes';
import { XmDropdownPanel } from './XmDropdownPanel';

export interface ViewModeOption {
  id: XmHubViewMode;
  name: string;
  desc: string;
  icon: string;
}

export const VIEW_MODE_OPTIONS: ViewModeOption[] = [
  {
    id: 'card',
    name: '标准卡片',
    desc: '大卡图文展示，含完整描述与拖拽排序（默认）',
    icon: 'i-carbon-grid',
  },
  {
    id: 'compact',
    name: '紧凑小卡',
    desc: '高密度小卡片，一屏呈现多倍功能，快速浏览',
    icon: 'i-carbon-apps',
  },
  {
    id: 'list',
    name: '精简列表',
    desc: '极简单行排列，纵向最省空间，一屏全览',
    icon: 'i-carbon-list-bulleted',
  },
];

/**
 * XmHubViewSwitcher — Hub 页面卡片展示视图切换下拉组件
 *
 * 位于 吸顶分类 Tab 右侧与“直达同类应用”左侧之间。
 * 允许用户在【标准卡片】、【紧凑小卡】与【精简列表】之间无缝切换，
 * 默认使用标准卡片，并支持结合 localStorage 实现跨会话偏好记忆。
 */
export function XmHubViewSwitcher(props: XmHubViewSwitcherProps) {
  const currentOption = createMemo(() => {
    return (
      VIEW_MODE_OPTIONS.find((opt) => opt.id === props.viewMode) ||
      VIEW_MODE_OPTIONS[0]
    );
  });

  return (
    <XmDropdownPanel
      align={props.align || 'right'}
      group="global-header-dropdowns"
      class={`select-none ${props.class || ''}`}
      panelClass="w-[280px] sm:w-[300px] max-w-[calc(100vw-32px)] bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-2xl p-2.5 gap-1.5 backdrop-blur-md"
      trigger={(ctx) => (
        <button
          type="button"
          class={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all text-xs font-medium cursor-pointer ${
            ctx.open()
              ? 'bg-[var(--brand-10)] text-[var(--brand)] border-[var(--brand)] shadow-xs'
              : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
          } ${props.triggerClass || ''}`}
          title="切换卡片展示视图模式（默认标准卡片，支持自动记忆偏好）"
        >
          <span class={`${currentOption().icon} text-xs text-[var(--brand)]`} />
          <span class="hidden sm:inline">{currentOption().name}</span>
          <span
            class={`i-carbon-chevron-down text-[10px] transition-transform ${
              ctx.open() ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}
    >
      {({ close }) => (
        <>
          {/* 下拉面板顶栏 */}
          <div class="px-2 py-1.5 text-[11px] font-bold text-[var(--text-muted)] border-b border-[var(--border)] flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="i-carbon-switcher text-xs text-[var(--brand)]" />
              <span>展示视图切换</span>
            </div>
            <span class="px-1.5 py-0.2 rounded text-[10px] bg-[var(--brand-10)] text-[var(--brand)] font-semibold">
              自动记忆偏好
            </span>
          </div>

          {/* 视图选项列表 */}
          <div class="flex flex-col gap-1 p-0.5">
            <For keyed={false} each={VIEW_MODE_OPTIONS}>
              {(rawOption) => {
                // keyed={false}：禁止在 For 回调内 createMemo
                const option = () =>
                  typeof rawOption === 'function'
                    ? (rawOption as () => ViewModeOption)()
                    : (rawOption as ViewModeOption);
                const isSelected = () => props.viewMode === option().id;
                return (
                  <div
                    onClick={() => {
                      props.onChangeViewMode(option().id);
                      close();
                    }}
                    class={`group/item flex items-start gap-2.5 p-2 rounded-xl border transition-all cursor-pointer select-none ${
                      isSelected()
                        ? 'bg-[var(--brand-10)] border-[var(--brand)] shadow-2xs'
                        : 'border-transparent hover:bg-[var(--bg-hover)] hover:border-[var(--border-subtle)]'
                    }`}
                  >
                    <div
                      class={`w-7 h-7 rounded-lg flex items-center justify-center text-sm shrink-0 mt-0.5 shadow-2xs transition-transform group-hover/item:scale-105 ${
                        isSelected()
                          ? 'bg-[var(--brand)] text-white'
                          : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border)]'
                      }`}
                    >
                      <span class={option().icon} />
                    </div>

                    <div class="flex-1 min-w-0">
                      <div class="flex items-center justify-between gap-1">
                        <span
                          class={`text-xs font-bold leading-none ${
                            isSelected()
                              ? 'text-[var(--brand)]'
                              : 'text-[var(--text-primary)] group-hover/item:text-[var(--brand)]'
                          }`}
                        >
                          {option().name}
                        </span>
                        <Show when={isSelected()}>
                          <span class="i-carbon-checkmark text-xs text-[var(--brand)] font-black shrink-0" />
                        </Show>
                      </div>
                      <p class="text-[10px] text-[var(--text-muted)] leading-tight mt-1">
                        {option().desc}
                      </p>
                    </div>
                  </div>
                );
              }}
            </For>
          </div>
        </>
      )}
    </XmDropdownPanel>
  );
}

export default XmHubViewSwitcher;
