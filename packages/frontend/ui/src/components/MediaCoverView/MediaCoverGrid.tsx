import { Scrollbar } from '../Scrollbar';
import { VinylDisc } from '../NowPlaying/VinylDisc';
import { onCleanup, createMemo, createSignal, untrack, For, Show, type JSX } from '../../utils/solidCompat';
import './mediaCoverView.css';

import { type MediaCoverItem, type MediaCoverGridProps, calcMediaGridCols, calcMediaGridRowHeight, calcVisibleMediaGridRange } from './mediaCoverGridHelpers';
export type { MediaCoverItem, MediaCoverGridProps };

export function MediaCoverGrid<T extends MediaCoverItem>(props: MediaCoverGridProps<T>) {
  let gridScrollRef: HTMLDivElement | undefined;
  let gridResizeObserver: ResizeObserver | null = null;

  const [gridWidth, setGridWidth] = createSignal(800);
  const [scrollTop, setScrollTop] = createSignal(0);
  const [containerHeight, setContainerHeight] = createSignal(500);

  const handleGridRef = (el: HTMLDivElement) => {
    gridScrollRef = el;
    if (gridResizeObserver) {
      gridResizeObserver.disconnect();
      gridResizeObserver = null;
    }
    if (el) {
      setScrollTop(el.scrollTop);
      setContainerHeight(el.clientHeight || 500);
      setGridWidth(el.clientWidth || 800);

      gridResizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && Math.abs(width - gridWidth()) > 4) setGridWidth(width);
          if (height > 0 && Math.abs(height - containerHeight()) > 4) setContainerHeight(height);
        }
        // 多屏铺满时 layout 可能先改几何再等一帧才有 contentRect，用 client 尺寸兜底
        if (gridScrollRef) {
          const cw = gridScrollRef.clientWidth;
          const ch = gridScrollRef.clientHeight;
          if (cw > 0 && Math.abs(cw - gridWidth()) > 4) setGridWidth(cw);
          if (ch > 0 && Math.abs(ch - containerHeight()) > 4) setContainerHeight(ch);
        }
        if (gridScrollRef && isVirtual()) {
          setScrollTop(gridScrollRef.scrollTop);
        }
      });
      gridResizeObserver.observe(el);
    }
  };

  onCleanup(() => {
    if (gridResizeObserver) {
      gridResizeObserver.disconnect();
    }
  });

  // 🛡️ 智能阈值防御：超过 24 首即启用视口虚拟切片，确保 DOM 节点恒定在 15~25 范围内，无论多少粒子均极致丝滑
  const isVirtual = createMemo(() => props.items.length > 24);

  let scrollFrameId: number | null = null;
  const handleScroll = () => {
    if (!isVirtual() || !gridScrollRef) return;
    if (scrollFrameId !== null) cancelAnimationFrame(scrollFrameId);
    scrollFrameId = requestAnimationFrame(() => {
      scrollFrameId = null;
      if (gridScrollRef && isVirtual()) {
        const nextScroll = gridScrollRef.scrollTop;
        const rowH = rowHeight();
        const threshold = Math.max(48, Math.floor(rowH * 0.45));
        if (Math.abs(nextScroll - scrollTop()) > threshold) {
          setScrollTop(nextScroll);
        }
      }
    });
  };

  const cols = createMemo(() => calcMediaGridCols(gridWidth(), props.isMobile));
  const rowHeight = createMemo(() => calcMediaGridRowHeight(gridWidth(), cols(), props.isMobile));
  const visibleGridRange = createMemo(() => calcVisibleMediaGridRange(
    props.items.length, isVirtual(), cols(), Math.max(80, rowHeight()), Math.max(0, scrollTop()), Math.max(100, containerHeight()),
  ), undefined, {
    equals: (prev, next) => prev?.startIndex === next?.startIndex && prev?.endIndex === next?.endIndex
  });

  const paddingTop = createMemo(() => {
    const baseTop = props.isMobile ? 12 : 20;
    if (!isVirtual()) return baseTop;
    return baseTop + visibleGridRange().startRow * rowHeight();
  });

  const paddingBottom = createMemo(() => {
    const basePad = props.isMobile ? 64 : 32;
    if (!isVirtual()) return basePad;
    const remainingRows = visibleGridRange().totalRows - visibleGridRange().endRow;
    return Math.max(0, remainingRows * rowHeight()) + basePad;
  });

  const slicedGridData = createMemo(() => {
    if (!isVirtual()) {
      return props.items;
    }
    const range = visibleGridRange();
    const sliced = props.items.slice(range.startIndex, range.endIndex);
    if (sliced.length === 0 && props.items.length > 0) {
      return props.items.slice(0, Math.max(1, cols() * 4));
    }
    return sliced;
  });

  onCleanup(() => {
    if (scrollFrameId !== null) cancelAnimationFrame(scrollFrameId);
  });

  return (
    <Scrollbar
      class="h-full w-full"
      overflowY="auto"
      overflowX="hidden"
      overlay={true}
      viewportRef={handleGridRef}
      onScroll={handleScroll}
    >
      <Show
        when={props.items.length > 0}
        fallback={
          <div class="fav-empty-state">
            <span class="i-carbon-music fav-empty-icon" />
            <p class="fav-empty-title">{props.emptyText || '无匹配歌曲'}</p>
            <p class="fav-empty-sub">尝试调整搜索或筛选条件</p>
          </div>
        }
      >
        <div
          class="fav-disc-wall"
          style={{
            'grid-template-columns': `repeat(${cols()}, minmax(0, 1fr))`,
            'padding-top': `${paddingTop()}px`,
            'padding-bottom': `${paddingBottom()}px`,
          }}
        >
          <For keyed={false} each={slicedGridData()}>
            {(rawItem) => {
              const item = () => (typeof rawItem === 'function' ? (rawItem as any)() : rawItem) as T;
              const itemId = () => item()?.id;
              const isActive = createMemo(() => Boolean(props.activeId && String(props.activeId) === String(itemId())));
              const isItemPlaying = createMemo(() => {
                const id = itemId();
                if (props.playingId !== undefined && props.playingId !== null && id !== undefined) {
                  return String(props.playingId) === String(id);
                }
                return isActive() && Boolean(props.isPlaying);
              });
              const DiscComp = props.VinylDiscComponent || VinylDisc;
              const itemCoverUrl = createMemo(() => {
                const cur = item();
                if (!cur) return undefined;
                return props.getCoverUrl
                  ? props.getCoverUrl(cur)
                  : (cur.coverUrl || (cur as any).cover || (cur as any).picUrl || (cur as any).al?.picUrl);
              });

              const card = (
                <button
                  data-track-id={itemId()}
                  class={`fav-disc-card ${isActive() ? 'playing' : ''}`}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    const cur = item();
                    if (cur && props.onContextMenu) {
                      props.onContextMenu(e, cur);
                    }
                  }}
                  onDblClick={() => {
                    const cur = item();
                    if (cur) props.onItemDblClick?.(cur);
                  }}
                  onClick={() => {
                    const cur = item();
                    if (!cur) return;
                    if (props.isMobile && props.onMobileClick) {
                      props.onMobileClick(cur);
                    } else {
                      props.onItemClick?.(cur);
                    }
                  }}
                >
                  <div
                    class="fav-disc-cover flex items-center justify-center w-full aspect-square bg-transparent!"
                    style={{
                      background: 'transparent !important',
                      'background-color': 'transparent !important',
                      'box-shadow': 'none !important',
                    }}
                  >
                    <DiscComp
                      id={itemId()}
                      title={item()?.title}
                      artist={item()?.artist}
                      coverUrl={itemCoverUrl()}
                      track={item()}
                      isPlaying={isItemPlaying()}
                      active={isActive()}
                      variant="medium"
                      size="100%"
                      interactive={true}
                      class="vinyl-grid-lite"
                      enableParticles={props.enableParticles !== undefined ? props.enableParticles : isItemPlaying()}
                      enableFirepower={props.enableParticles !== false}
                      showDownloadProgress={false}
                    />
                  </div>
                  <div
                    class="fav-disc-info bg-transparent! border-none! shadow-none! rounded-none! p-0!"
                    style={{
                      background: 'transparent !important',
                      'background-color': 'transparent !important',
                      border: 'none !important',
                      'box-shadow': 'none !important',
                      'border-radius': '0 !important',
                      padding: '0 !important',
                    }}
                  >
                    <div class="fav-disc-title bg-transparent!" title={item()?.title || '未知曲目'}>{item()?.title || '未知曲目'}</div>
                    <div class="fav-disc-artist bg-transparent!" title={item()?.artist || '未知艺人'}>{item()?.artist || '未知艺人'}</div>
                  </div>
                </button>
              );

              return props.renderItemActions
                ? (() => {
                    const cur = item();
                    return cur ? props.renderItemActions!(cur, card) : card;
                  })()
                : card;
            }}
          </For>
        </div>
      </Show>
    </Scrollbar>
  );
}

export default MediaCoverGrid;
