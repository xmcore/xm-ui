import { createSignal, Show, JSX } from '../../utils/solidCompat';
import { LayoutSwitcher } from './LayoutSwitcher';
import { MediaCoverGrid, MediaCoverItem } from './MediaCoverGrid';
import './mediaCoverView.css';

export type { MediaCoverItem };
export * from './UniversalThumbnailView';

export interface MediaCoverViewProps<T extends MediaCoverItem> {
  items: T[];
  activeId?: string;
  isPlaying?: boolean;
  defaultLayout?: 'grid' | 'list';
  layout?: 'grid' | 'list';
  onLayoutChange?: (layout: 'grid' | 'list') => void;
  onItemClick?: (item: T) => void;
  onItemDblClick?: (item: T) => void;
  renderListView?: (items: T[]) => JSX.Element;
  renderItemActions?: (item: T, children: JSX.Element) => JSX.Element;
  toolbarExtra?: JSX.Element;
  emptyText?: string;
  isMobile?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export function MediaCoverView<T extends MediaCoverItem>(props: MediaCoverViewProps<T>) {
  const [internalLayout, setInternalLayout] = createSignal<'grid' | 'list'>(props.defaultLayout || 'grid');

  const currentLayout = () => props.layout || internalLayout();

  const handleLayoutChange = (mode: 'grid' | 'list') => {
    setInternalLayout(mode);
    props.onLayoutChange?.(mode);
  };

  return (
    <div class={`w-full h-full flex flex-col min-h-0 overflow-hidden ${props.class || ''}`} style={props.style}>
      {/* 视图控制器栏 */}
      <div class="fav-view-controls py-2 flex items-center justify-between shrink-0">
        <Show when={props.toolbarExtra} fallback={<div />}>
          {props.toolbarExtra}
        </Show>

        <div class="flex items-center gap-3">
          <LayoutSwitcher
            layout={currentLayout}
            onChange={handleLayoutChange}
            total={props.items.length}
            compact={props.isMobile}
          />
        </div>
      </div>

      {/* 视图内容区 */}
      <div class="flex-1 min-h-0 relative">
        <Show
          when={currentLayout() === 'grid'}
          fallback={props.renderListView?.(props.items)}
        >
          <MediaCoverGrid
            items={props.items}
            activeId={props.activeId}
            isPlaying={props.isPlaying}
            onItemClick={props.onItemClick}
            onItemDblClick={props.onItemDblClick}
            renderItemActions={props.renderItemActions}
            emptyText={props.emptyText}
            isMobile={props.isMobile}
          />
        </Show>
      </div>
    </div>
  );
}
