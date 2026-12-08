import { Show, For, createSignal, createMemo, onSettled, createEffect, createTrackedEffect } from '../../utils/solidCompat';
import { IndustryPickerProps } from './types';
import { useIndustryPicker } from './useIndustryPicker';
import { Input } from '../Input';
import { Skeleton } from '../Skeleton';
import { IndexBar } from '../IndexBar';
import { ChoiceSelectCard } from '../ChoiceSelect';
import { resolveIcon } from './utils';
import { xmZVar } from '@xmcore/tokens';

interface IndustryPickerPanelProps {
  props: IndustryPickerProps;
  state: ReturnType<typeof useIndustryPicker>;
}

export function IndustryPickerPanel(panelProps: IndustryPickerPanelProps) {
  const { props, state } = panelProps;

  // 🚀 首屏优先渐进挂载：初次挂载仅渲染前 3 组 + 激活目标组（确保首帧立即可选并瞬时滚动定位），
  // 随后微任务队列异步补齐剩余全部卡片，消除单帧近千节点卡顿瓶颈
  const [renderFull, setRenderFull] = createSignal(props.inline);
  onSettled(() => {
    if (renderFull()) return;
    const timer = setTimeout(() => {
      setRenderFull(true);
    }, 40);
    return () => clearTimeout(timer);
  });

  createTrackedEffect(() => {
    if (renderFull() && state.open()) {
      state.scrollToSelected();
    }
  });

  const visibleGroups = createMemo(() => {
    const groups = state.groupedIndustries();
    if (renderFull() || state.searchKeyword()) return groups;
    const targetLetter = state.targetActiveLetter();
    if (targetLetter) {
      const targetGroup = groups.find(g => g.letter === targetLetter);
      if (targetGroup && !groups.slice(0, 3).includes(targetGroup)) {
        return [...groups.slice(0, 3), targetGroup];
      }
    }
    return groups.slice(0, 3);
  });

  return (
    <div
      class={props.inline ? 'w-full bg-transparent flex-1 flex flex-col min-h-0' : 'w-full max-h-[480px] flex flex-col min-h-0 select-none'}
    >

      <div class={`p-3 border-b shrink-0 ${state.themeClasses().header}`}>
        <Input
          type="text"
          placeholder="搜索行业（支持同义词，如 服装/服饰）"
          prefixIcon="i-carbon-search"
          clearable={true}
          value={state.searchKeyword()}
          onInput={(e) => state.setSearchKeyword(e.currentTarget.value)}
          onClear={() => state.setSearchKeyword('')}
          class="w-full"
        />

        {/* 回退/系统默认快捷项（对标 SalesPackagePanel 快捷选项交互） */}
        <Show when={props.fallbackOption}>
          <div class="mt-2 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                props.fallbackOption!.onSelect();
                state.setOpen(false);
              }}
              class={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left border transition-all cursor-pointer text-xs ${
                props.fallbackOption!.isActive
                  ? 'bg-brand-soft border-brand-20 text-brand font-bold'
                  : 'border-dashed border-[var(--border-subtle)] hover:bg-[#f9fafb] text-[var(--text-secondary)]'
              }`}
            >
              <div class="flex items-center gap-2 min-w-0">
                <div class={`${props.fallbackOption!.icon || 'i-carbon-network-3'} text-xs text-brand shrink-0`} />
                <span class="truncate">{props.fallbackOption!.label}</span>
              </div>
              <Show when={props.fallbackOption!.isActive}>
                <div class="w-2 h-2 rounded-full bg-brand shrink-0" />
              </Show>
            </button>
          </div>
        </Show>

        {/* Feature Gate: 筛选标签页 — 仅在有配额限制时显示 */}
        <Show when={props.quota && props.quota.max > 0}>
          <div class="flex gap-1 mt-2">
            {[
              { key: 'all' as const, label: '全部', icon: 'i-carbon-list' },
              { key: 'activated' as const, label: `已开通 (${props.quota!.activatedIds.length})`, icon: 'i-carbon-checkmark-outline' },
              { key: 'locked' as const, label: '未解锁', icon: 'i-carbon-locked' },
            ].map(tab => (
              <button
                class={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  state.filterTab() === tab.key
                    ? tab.key === 'locked'
                      ? 'bg-[rgba(249,115,22,0.2)] text-orange-400 shadow-sm'
                      : 'shadow-sm'
                    : `${state.themeClasses().indexBar} hover:bg-[rgba(255,255,255,0.05)]`
                }`}
                style={
                  state.filterTab() === tab.key && tab.key !== 'locked'
                    ? { 'background-color': 'var(--brand-soft)', 'color': 'var(--product-brand)' }
                    : undefined
                }
                onClick={() => state.setFilterTab(state.filterTab() === tab.key ? 'all' : tab.key)}
              >
                <div class={`${tab.icon} text-[10px]`} />
                {tab.label}
              </button>
            ))}
          </div>
        </Show>
      </div>

      <div class="flex-1 overflow-hidden flex">
        <div ref={state.setScrollContainer} data-ipicker-scroll class={`flex-1 overflow-y-auto custom-scrollbar relative ${props.inline ? 'pr-2' : ''}`}>
          <Show 
            when={!state.loading() || state.groupedIndustries().length > 0} 
            fallback={
              <div class="px-3 py-4 flex flex-col gap-4">
                <For keyed={false} each={[1, 2, 3, 4, 5]}>
                  {() => (
                    <div class="flex items-center gap-3">
                      <Skeleton type="avatar" class="w-10 h-10 rounded-xl shrink-0" />
                      <div class="flex-1 flex flex-col gap-2">
                        <Skeleton type="title" class="w-3/4 h-4 rounded-lg" />
                        <Skeleton type="text" class="w-1/2 h-2 rounded-md opacity-50" />
                      </div>
                    </div>
                  )}
                </For>
              </div>
            }
          >
            <For keyed={false} each={visibleGroups()}>
              {(group) => (
                <div id={`ipicker-group-${group().letter}`} class="mt-2.5 first:mt-0 px-3">
                  {/* 字母索引分组标题：宽度与卡片 100% 对齐、圆角设计 */}
                  <div class="sticky top-0 z-20 py-1 bg-white">
                    <div
                      class={`py-1 px-3 rounded-lg text-[11px] font-black border transition-all flex items-center justify-between ${state.themeClasses().groupHeader}`}
                    >
                      <span>{group().letter === '★' ? '已选' : group().letter}</span>
                    </div>
                  </div>
                  <div class="py-1 flex flex-col gap-1.5">
                    <For keyed={false} each={(group().letter === '★' && !state.selectedGroupExpanded() && props.inline && props.mode !== 'single') ? group().items.slice(0, 5) : group().items}>
                      {(ind) => {
                        // 使用即时函数替代 createMemo，消除 200+ 响应式节点创建对主线程的阻塞
                        const isActive = () => state.isSelected(ind().name);
                        const isLocked = () => state.isItemLocked(ind().id);
                        if (props.customRender) {
                          return props.customRender(ind(), isActive(), () => state.handleSelect(ind()));
                        }

                        return (
                          <ChoiceSelectCard
                            layout="row"
                            selected={isActive()}
                            locked={isLocked()}
                            class="group"
                            pickerItemId={ind().id}
                            onClick={() => state.handleSelect(ind())}
                            trailing={
                              <>
                                <Show when={isLocked()}>
                                  <span class="text-[10px] font-black px-1.5 py-0.5 rounded bg-orange-100 text-orange-500 shrink-0 whitespace-nowrap">
                                    升级解锁
                                  </span>
                                </Show>
                                <Show when={!isLocked() && props.onSettingsClick}>
                                  <button
                                    type="button"
                                    class="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-[var(--bg-hover)]"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      props.onSettingsClick!(ind());
                                    }}
                                  >
                                    <div class="i-carbon-settings text-sm" />
                                  </button>
                                </Show>
                              </>
                            }
                          >
                            <div
                              class={`text-lg shrink-0 ${
                                isLocked()
                                  ? 'i-carbon-locked text-[var(--text-muted)] opacity-50'
                                  : `${resolveIcon(ind().icon, ind().name)} ${
                                      isActive()
                                        ? 'text-[var(--product-brand)] scale-110'
                                        : 'text-[var(--text-muted)] opacity-50'
                                    }`
                              }`}
                            />
                            <div class="flex-1 min-w-0">
                              <div
                                class={`font-bold text-sm truncate ${
                                  !isLocked() && isActive() ? 'text-[var(--product-brand)]' : ''
                                }`}
                              >
                                {ind().name}
                              </div>
                              <Show when={ind().product}>
                                <div class="text-[10px] opacity-50 truncate">{ind().product}</div>
                              </Show>
                            </div>
                          </ChoiceSelectCard>
                        );
                      }}
                    </For>
                  </div>
                </div>
              )}
            </For>
          </Show>
        </div>

        {/* 标准 IndexBar 零件 — 完整 A-Z 矩阵 + 激活高亮 + 大字母气泡 + 拖拽/滚轮步进 */}
        <IndexBar
          availableIndexes={state.availableLetters()}
          activeLetter={state.hoveredLetter() || undefined}
          onSelect={(letter) => state.scrollToLetter(letter)}
          class="shrink-0"
        />
      </div>

      {/* ═══ Feature Gate: 底部订阅配额进度条 ═══ */}
      <Show when={props.quota && props.quota.max > 0}>
        <div class={`shrink-0 border-t px-3 py-2.5 ${state.themeClasses().footer}`}>
          {(() => {
            const used = () => props.quota!.usedCount !== undefined
              ? props.quota!.usedCount
              : props.quota!.activatedIds.filter(id => id && id !== 'sys_general' && id !== '通用行业').length;
            const isFull = () => used() >= props.quota!.max;
            return (
              <>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-[11px] font-bold">
                    {props.quota!.planName} · 可选 {props.quota!.max} 个专属行业
                  </span>
                  <span class={`text-[11px] font-black ${isFull() ? 'text-orange-500' : 'text-[var(--product-brand)]'}`}>
                    {used()}/{props.quota!.max}
                  </span>
                </div>
                <div class="w-full h-1.5 bg-[var(--border-subtle)] rounded-full overflow-hidden">
                  <div
                    class={`h-full rounded-full transition-all ${isFull() ? 'bg-orange-400' : 'bg-[var(--product-brand)]'}`}
                    style={`width: ${Math.min(100, (used() / props.quota!.max) * 100)}%`}
                  />
                </div>
                <div class="mt-2 flex items-center justify-between gap-1.5">
                  <Show when={props.quota!.onManage}>
                    <button
                      type="button"
                      class="flex-1 text-center text-[11px] font-bold py-1 px-2 rounded-lg bg-[var(--brand-soft)] text-[var(--product-brand)] hover:brightness-95 transition-all cursor-pointer border border-[var(--brand-20)]"
                      onClick={() => {
                        state.setOpen(false);
                        props.quota!.onManage?.();
                      }}
                    >
                      配置/更换行业人设
                    </button>
                  </Show>
                  <Show when={props.quota!.onUpgrade}>
                    <button
                      type="button"
                      class={`text-center text-[11px] font-bold text-orange-500 hover:text-orange-600 py-1 px-2 rounded-lg hover:bg-[rgba(249,115,22,0.1)] transition-colors cursor-pointer ${props.quota!.onManage ? 'shrink-0' : 'w-full'}`}
                      onClick={() => {
                        state.setOpen(false);
                        props.quota!.onUpgrade?.();
                      }}
                    >
                      升级套餐 →
                    </button>
                  </Show>
                </div>
              </>
            );
          })()}
        </div>
      </Show>
    </div>
  );
}
export default IndustryPickerPanel;
