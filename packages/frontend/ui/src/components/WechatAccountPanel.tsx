import { Show, For, createSignal, createMemo } from '../utils/solidCompat';
import { resolveLocalWechatAvatarDisplayUrl } from '../utils/localWechatAvatarUrl';
import { Avatar } from './Avatar';
import { AccountPlatformMark } from './AccountPlatformMark';
import type { WechatAccountDropdownProps, WechatAccountOption } from './WechatAccountDropdown.types';

interface WechatAccountPanelProps {
  props: WechatAccountDropdownProps;
  close: () => void;
  allVal: string;
  allTxt: string;
  resolvedValue: string;
}

export function WechatAccountPanel(panelProps: WechatAccountPanelProps) {
  const [searchQuery, setSearchQuery] = createSignal('');
  const isAllSelected = () => panelProps.resolvedValue === panelProps.allVal || panelProps.resolvedValue === 'all';

  const filteredOptions = createMemo(() => {
    const list = panelProps.props.options || [];
    const q = searchQuery().trim().toLowerCase();
    if (!q) return list;
    return list.filter((item) => {
      const n = (item.name || item.label || '').toLowerCase();
      const w = (item.wxid || item.id || '').toLowerCase();
      return n.includes(q) || w.includes(q);
    });
  });

  const handleSelect = (item: WechatAccountOption) => {
    const val = item.value ?? item.id ?? item.wxid ?? '';
    panelProps.props.onChange?.(val, item);
    panelProps.close();
  };

  const handleSelectAll = () => {
    const item: WechatAccountOption = {
      value: panelProps.allVal,
      id: panelProps.allVal,
      label: panelProps.allTxt,
      name: panelProps.allTxt,
      icon: panelProps.props.allIcon,
    };
    panelProps.props.onChange?.(panelProps.allVal, item);
    panelProps.close();
  };

  return (
    <div class="flex flex-col gap-0.5 p-1.5 text-xs">
      <div class="px-2.5 py-1.5 text-[11px] font-bold text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span>{panelProps.props.panelTitle || '切换微信账号'}</span>
        <span class="text-[10px] text-slate-400 font-normal">
          共 {(panelProps.props.options || []).length} 个账号
        </span>
      </div>

      <Show when={panelProps.props.searchable}>
        <div class="px-1 py-1 border-b border-slate-100 dark:border-slate-800">
          <div class="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <span class="i-carbon-search text-xs text-slate-400 shrink-0" />
            <input
              type="text"
              class="w-full bg-transparent border-none outline-none text-xs placeholder:text-slate-400"
              placeholder={panelProps.props.searchPlaceholder || '搜索微信名称/微信号...'}
              value={searchQuery()}
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
            />
          </div>
        </div>
      </Show>

      <div class="flex flex-col gap-0.5 max-h-60 overflow-y-auto pt-1">
        {/* 全部微信 (合并统计) 选项 */}
        <Show when={panelProps.props.allowAll}>
          <button
            type="button"
            onClick={handleSelectAll}
            class={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer border-none ${
              isAllSelected()
                ? 'bg-slate-100 dark:bg-slate-800 text-[var(--brand,#10b981)] font-bold'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                <Show when={panelProps.props.allIcon} fallback={<span class="i-carbon-user-multiple text-xs text-emerald-600 dark:text-emerald-400" />}>
                  {(icon) => icon()}
                </Show>
              </div>
              <span class="text-xs truncate max-w-[140px]">{panelProps.allTxt}</span>
            </div>
            <Show when={isAllSelected()}>
              <span class="i-carbon-checkmark text-sm text-[var(--brand,#10b981)] shrink-0" />
            </Show>
          </button>
        </Show>

        <For keyed={false} each={filteredOptions()}>
          {(item) => {
            const isCur = createMemo(() => (item().value ?? item().id ?? item().wxid) === panelProps.resolvedValue);
            return (
              <button
                type="button"
                onClick={() => handleSelect(item())}
                class={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left transition-colors cursor-pointer border-none ${
                  isCur()
                    ? 'bg-slate-100 dark:bg-slate-800 text-[var(--brand,#10b981)] font-bold'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div class="flex items-center gap-2 min-w-0">
                  <Show
                    when={item().icon}
                    fallback={
                      panelProps.props.renderAccountAvatar
                        ? panelProps.props.renderAccountAvatar({
                            size: 24,
                            name: item().name || item().label || item().wxid || '未知微信',
                            src: resolveLocalWechatAvatarDisplayUrl(item().avatar) ?? item().avatar,
                            online: item().online,
                            showStatus: item().online !== undefined,
                          })
                        : (
                          <Avatar
                            size={24}
                            name={item().name || item().label || item().wxid || '未知微信'}
                            src={resolveLocalWechatAvatarDisplayUrl(item().avatar) ?? item().avatar}
                            online={item().online}
                            showStatus={item().online !== undefined}
                            class="shrink-0"
                          />
                        )
                    }
                  >
                    <div class="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                      {item().icon!()}
                      <Show when={item().online !== undefined}>
                        <span
                          class={`absolute bottom-0 right-0 w-1.5 h-1.5 rounded-full ring-1 ring-inset ring-white ${
                            item().online ? 'bg-emerald-500' : 'bg-slate-400'
                          }`}
                        />
                      </Show>
                    </div>
                  </Show>
                  <div class="flex flex-col min-w-0">
                    <span class="flex items-center gap-1 min-w-0">
                      <span class="text-xs truncate max-w-[120px]">
                        {item().name || item().label || item().wxid || '未知微信'}
                      </span>
                      <Show when={!item().icon && item().platform}>
                        <AccountPlatformMark platform={item().platform} />
                      </Show>
                    </span>
                    <Show when={item().tag}>
                      <span class="text-[10px] text-slate-400 truncate">{item().tag}</span>
                    </Show>
                  </div>
                </div>

                <Show when={isCur()}>
                  <span class="i-carbon-checkmark text-sm text-[var(--brand,#10b981)] shrink-0" />
                </Show>
              </button>
            );
          }}
        </For>

        <Show when={filteredOptions().length === 0}>
          <div class="py-3 text-center text-xs text-slate-400">
            {panelProps.props.emptyText || '暂无已检测的微信实例'}
          </div>
        </Show>
      </div>
    </div>
  );
}
