import { createMemo, For, Show, type JSX } from '../utils/solidCompat';
import { Drawer } from '../components/Drawer';

export interface MobileMoreSheetItem {
  key: string;
  label: string;
  icon: string | JSX.Element | (() => JSX.Element);
  badge?: string | number | boolean;
  group?: string;
}

export interface MobileMoreSheetProps {
  open: boolean;
  onClose: () => void;
  items: MobileMoreSheetItem[];
  activeKey?: string;
  onSelect: (key: string) => void;
  title?: string;
  defaultGroupTitle?: string;
}

interface GroupedItems {
  group: string;
  items: MobileMoreSheetItem[];
}

/**
 * MobileMoreSheet — 全生态移动端底部「更多」溢出菜单半屏宫格面板
 *
 * 遵循全生态移动端导航规范：
 * 1. 底栏严格锁定 3~5 项，超出部分通过本面板单手拇指热区承接；
 * 2. 基于 Drawer（bottom + hideHeader={true}），支持下拉阻尼关闭；
 * 3. 纯净浅色基调 + 品牌设计令牌 var(--brand)，支持按 group 分组展示。
 */
export function MobileMoreSheet(props: MobileMoreSheetProps) {
  const groupedItems = createMemo<GroupedItems[]>(() => {
    const list = props.items || [];
    const map = new Map<string, MobileMoreSheetItem[]>();
    const fallbackGroup = props.defaultGroupTitle || '全部功能';

    for (const item of list) {
      const g = item.group || fallbackGroup;
      const bucket = map.get(g);
      if (bucket) {
        bucket.push(item);
      } else {
        map.set(g, [item]);
      }
    }

    return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
  });

  const hasMultipleGroups = createMemo(() => groupedItems().length > 1);

  const handleSelect = (key: string) => {
    props.onSelect(key);
    props.onClose();
  };

  return (
    <Drawer
      open={props.open}
      onClose={props.onClose}
      placement="bottom"
      hideHeader={true}
      maskClosable={true}
      noPadding={true}
      bodyClass="bg-[#f9fafb] px-4 pt-2"
    >
      <div class="flex flex-col gap-4 select-none">
        <Show when={props.title}>
          <div class="text-xs font-semibold text-[#6b7280] px-1">
            {props.title}
          </div>
        </Show>

        <For each={groupedItems()} keyed={false}>
          {(groupAcc) => (
            <div class="flex flex-col gap-2">
              <Show when={hasMultipleGroups() || !props.title}>
                <div class="text-xs font-medium text-[#6b7280] px-1">
                  {groupAcc().group}
                </div>
              </Show>

              <div class="grid grid-cols-3 gap-2.5">
                <For each={groupAcc().items} keyed={(item) => item.key}>
                  {(itemAcc) => {
                    const isActive = () => props.activeKey === itemAcc().key;
                    return (
                      <button
                        type="button"
                        onClick={() => handleSelect(itemAcc().key)}
                        class={[
                          'relative flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-xl border transition-all active:scale-95 cursor-pointer outline-none',
                          isActive()
                            ? 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.3)] text-[var(--brand)]'
                            : 'bg-[#ffffff] border-[#e5e7eb] text-[#374151] hover:bg-[#f3f4f6]',
                        ]}
                      >
                        <div class="relative flex items-center justify-center w-8 h-8 rounded-lg bg-[#f9fafb]">
                          <Show
                            when={typeof itemAcc().icon === 'function'}
                            fallback={
                              typeof itemAcc().icon === 'string' ? (
                                <span
                                  class={`${itemAcc().icon as string} text-lg leading-none ${
                                    isActive() ? 'text-[var(--brand)]' : 'text-[#4b5563]'
                                  }`}
                                />
                              ) : (
                                (itemAcc().icon as JSX.Element)
                              )
                            }
                          >
                            {(itemAcc().icon as () => JSX.Element)()}
                          </Show>

                          <Show
                            when={
                              itemAcc().badge !== undefined &&
                              itemAcc().badge !== null &&
                              itemAcc().badge !== false &&
                              itemAcc().badge !== 0
                            }
                          >
                            <Show
                              when={typeof itemAcc().badge === 'boolean'}
                              fallback={
                                <span class="absolute -top-1 -right-1.5 min-w-[14px] h-[14px] rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-0.5">
                                  {String(itemAcc().badge)}
                                </span>
                              }
                            >
                              <span class="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                            </Show>
                          </Show>
                        </div>

                        <span
                          class={[
                            'text-xs truncate max-w-full text-center',
                            isActive() ? 'font-bold text-[var(--brand)]' : 'font-medium text-[#111827]',
                          ]}
                        >
                          {itemAcc().label}
                        </span>
                      </button>
                    );
                  }}
                </For>
              </div>
            </div>
          )}
        </For>
      </div>
    </Drawer>
  );
}
