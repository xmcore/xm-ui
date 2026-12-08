import { For, Show } from '../utils/solidCompat';
import { XmHubCard } from './XmHubCard';
import { XmHubCompactCard } from './XmHubCompactCard';
import { XmHubListItem } from './XmHubListItem';
import type { XmHubItem, XmHubCategory, XmHubViewMode } from './xmHubTypes';
import { useCardSortList } from '../hooks/useCardDrag/useCardSortList';

export interface CategoryCardGridProps {
  category: XmHubCategory;
  items: () => XmHubItem[];
  title: string;
  storageKeyPrefix?: string;
  draggable?: boolean;
  onItemClick?: (item: XmHubItem, e: MouseEvent) => void;
  showPath?: boolean;
  viewMode?: XmHubViewMode;
}

export function CategoryCardGrid(props: CategoryCardGridProps) {
  const storageKey = () =>
    `${props.storageKeyPrefix || 'xm_hub_order_' + props.title}_${props.category.id}`;

  const sortList = useCardSortList<XmHubItem>({
    items: props.items,
    storageKey: storageKey(),
    getId: (item) => item.id,
    getTier: (item) => item.vipTier,
    allowSidebarDrop: true,
  });

  const currentView = () => props.viewMode || 'card';

  const containerClass = () => {
    switch (currentView()) {
      case 'compact':
        return 'grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2.5 sm:gap-3';
      case 'list':
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2';
      case 'card':
      default:
        return 'grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4';
    }
  };

  return (
    <div class={containerClass()}>
      <For keyed={false} each={sortList.sortedItems}>
        {(item, index) => {
          const getIdx = typeof index === 'function' ? index : () => Number(index);

          const sharedProps = {
            item,
            onClick: props.onItemClick,
            showPath: props.showPath,
            draggable: props.draggable !== false,
            itemProps: sortList.getItemProps(item, getIdx()),
            handleProps: sortList.getHandleProps(item, getIdx()),
            currentPosition: getIdx() + 1,
            totalItems: sortList.sortedItems().length,
            onMoveToPosition: (_id: string, pos: number) => sortList.moveItem(getIdx(), pos - 1),
            onMoveToTop: () => sortList.moveItem(getIdx(), 0),
            onMoveToBottom: () => sortList.moveItem(getIdx(), sortList.sortedItems().length - 1),
            onMoveUp: () => sortList.moveItem(getIdx(), Math.max(0, getIdx() - 1)),
            onMoveDown: () =>
              sortList.moveItem(
                getIdx(),
                Math.min(sortList.sortedItems().length - 1, getIdx() + 1)
              ),
          };

          return (
            <Show
              when={currentView() === 'compact'}
              fallback={
                <Show when={currentView() === 'list'} fallback={<XmHubCard {...sharedProps} />}>
                  <XmHubListItem {...sharedProps} />
                </Show>
              }
            >
              <XmHubCompactCard {...sharedProps} />
            </Show>
          );
        }}
      </For>
    </div>
  );
}

export default CategoryCardGrid;
