import { createMemo, For, Show, type JSX } from '../utils/solidCompat';
import { StandardPage } from './PageScaffold/StandardPage';
import { MobileSectionGroup, MobileSettingRow } from './MobileSectionGroup';
import type { MobileMoreSheetItem } from './MobileMoreSheet';

export interface MobileMorePageProps {
  items: MobileMoreSheetItem[];
  activeKey?: string;
  onSelect: (key: string) => void;
  title?: string;
  subtitle?: string;
  defaultGroupTitle?: string;
  class?: string;
}

interface GroupedMoreItems {
  group: string;
  items: MobileMoreSheetItem[];
}

/**
 * MobileMorePage — 全生态移动端「更多」一级独立页面
 *
 * 复用 StandardPage（三段式头部/中部/底部）+ MobileSectionGroup + MobileSettingRow，
 * 承接超出底栏 5 槽位的溢出功能入口；配合 MobilePushPage 实现侧滑推入二级页面闭环。
 */
export function MobileMorePage(props: MobileMorePageProps): JSX.Element {
  const groupedItems = createMemo<GroupedMoreItems[]>(() => {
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

  const formatBadge = (badge: MobileMoreSheetItem['badge']): string | undefined => {
    if (badge === undefined || badge === null || badge === false || badge === 0) {
      return undefined;
    }
    return typeof badge === 'boolean' ? '新' : String(badge);
  };

  return (
    <StandardPage
      class={props.class}
      header={{
        title: props.title || '更多功能',
        subtitle: props.subtitle,
        variant: 'main',
      }}
      bodyClass="bg-[#f9fafb] px-4 py-4"
    >
      <div class="w-full max-w-2xl mx-auto flex flex-col gap-4">
        <Show when={groupedItems().length > 0}>
          <For each={groupedItems()} keyed={false}>
            {(groupAcc) => (
              <MobileSectionGroup title={groupAcc().group}>
                <For each={groupAcc().items} keyed={false}>
                  {(itemAcc) => {
                    const badgeText = formatBadge(itemAcc().badge);
                    const iconName =
                      typeof itemAcc().icon === 'string'
                        ? (itemAcc().icon as string)
                        : 'i-carbon-apps';
                    const isActive = () => props.activeKey === itemAcc().key;

                    return (
                      <MobileSettingRow
                        icon={iconName}
                        title={itemAcc().label}
                        badge={badgeText}
                        badgeBrand={Boolean(badgeText)}
                        arrow={true}
                        class={isActive() ? 'bg-[var(--brand-10)]' : undefined}
                        onClick={() => props.onSelect(itemAcc().key)}
                      />
                    );
                  }}
                </For>
              </MobileSectionGroup>
            )}
          </For>
        </Show>
      </div>
    </StandardPage>
  );
}

export default MobileMorePage;
