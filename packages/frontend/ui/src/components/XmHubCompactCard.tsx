import { Show } from '../utils/solidCompat';
import type { XmHubCardProps, XmHubVipTier } from './xmHubTypes';
import { cardDragService } from '../hooks/useCardDrag/cardDragService';
import { DragSortHandle } from './DragSort/DragSortHandle';
import { TIER_THEMES, DEFAULT_THEME, defaultRenderVipBadge } from './XmHubCard';

/**
 * XmHubCompactCard — 紧凑小卡片视图组件
 *
 * 专为高密度信息浏览打造：
 * 1. 高度仅约 68px（较标准卡片压缩 60% 纵向空间），一屏容纳 20+ 个功能；
 * 2. 精简展示图标、规范标题、VIP/标签徽标以及极简一句话副标题；
 * 3. 完整保留卡片点击穿透、拖拽排序 (DragSortHandle) 以及高质感 Hover 微动效。
 */
export function XmHubCompactCard(props: XmHubCardProps) {
  const item = () => props.item;
  const theme = () => (item().vipTier && TIER_THEMES[item().vipTier!]) || DEFAULT_THEME;

  const bgClass = () => item().accentGradient || `${theme().defaultGradient} ${theme().hoverBorder}`;
  const iconColorClass = () => item().iconColor || theme().iconColor;

  const isDragging = () => props.isDragging ?? cardDragService.isDragging(item().id);

  const handleClick = (e: MouseEvent) => {
    if (props.itemProps?.isJustDragged?.() || cardDragService.isJustDragged(item().id)) {
      return;
    }
    props.onClick?.(item(), e);
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (props.draggable === false) return;
    if (props.itemProps?.onPointerDown) {
      props.itemProps.onPointerDown(e);
      return;
    }
    cardDragService.startCardDrag(
      {
        id: item().id,
        name: item().name,
        path: item().path,
        icon: item().icon,
        vipTier: item().vipTier,
        desc: item().desc,
        category: item().category,
      },
      e
    );
  };

  return (
    <div
      {...(props.itemProps || {})}
      data-card-id={item().id}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      title={`${item().name} — ${item().desc}`}
      class={`group relative p-2.5 sm:p-3 rounded-xl border shadow-2xs hover:shadow-md backdrop-blur-[8px] transition-all duration-200 cursor-pointer flex items-center justify-between gap-2.5 overflow-hidden hover:-translate-y-0.5 select-none ${bgClass()} ${
        isDragging()
          ? 'opacity-35 scale-[0.98] border-2 border-dashed border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.04)] shadow-inner pointer-events-none'
          : ''
      } ${props.class || ''}`}
    >
      {/* 左侧：轻量图标 */}
      <div
        class={`w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${iconColorClass()}`}
      >
        <span class={item().icon || 'i-carbon-application'} />
      </div>

      {/* 中部与右侧：标题 + 标签 + 简略描述（两端对齐） */}
      <div class="flex-1 min-w-0 flex flex-col justify-center gap-1">
        {/* 顶部标题行：标题与标签/徽标两端对齐 */}
        <div class="flex items-center justify-between gap-1.5 min-w-0">
          <h3
            class={`text-xs font-bold text-[var(--text-primary)] transition-colors truncate ${theme().titleHover}`}
          >
            {item().name}
          </h3>

          <div class="flex items-center shrink-0 ml-auto">
            {/* 标签与徽标组合：未悬停手柄时靠齐最右端 */}
            <div class="flex items-center gap-1.5">
              <Show when={props.showTag && item().tag}>
                <span
                  class={`h-[18px] px-1.5 inline-flex items-center justify-center rounded-full text-[9px] font-bold shrink-0 shadow-2xs leading-none box-border align-middle ${theme().tagClass}`}
                >
                  {item().tag}
                </span>
              </Show>

              <Show when={item().status}>
                <span
                  class={`hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold text-[var(--brand)] bg-[var(--brand-10)] shrink-0`}
                >
                  {item().status}
                </span>
              </Show>

              <Show when={item().vipTier}>
                {props.renderBadge ? props.renderBadge(item().vipTier) : defaultRenderVipBadge(item().vipTier, 'sm')}
              </Show>
            </div>

            {/* 排序微调手柄：未悬停时不占宽度完全贴右，悬停时平滑伸展滑出，标签动效左移 */}
            <Show when={props.handleProps || props.onMoveToPosition}>
              <div
                class="w-0 group-hover:w-4 max-w-0 group-hover:max-w-[16px] opacity-0 group-hover:opacity-100 overflow-hidden transition-all duration-200 ease-out flex items-center justify-center shrink-0 group-hover:ml-1.5"
                onClick={(e: MouseEvent) => e.stopPropagation()}
              >
                <DragSortHandle
                  id={item().id}
                  currentPosition={props.currentPosition || 1}
                  totalItems={props.totalItems || 1}
                  handleProps={props.handleProps}
                  onMoveToPosition={props.onMoveToPosition}
                  onMoveToTop={props.onMoveToTop}
                  onMoveToBottom={props.onMoveToBottom}
                  onMoveUp={props.onMoveUp}
                  onMoveDown={props.onMoveDown}
                  icon="i-carbon-draggable text-[10px]"
                  class="!w-4 !h-4 !min-w-4 !min-h-4 !rounded flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity box-border cursor-grab active:cursor-grabbing"
                />
              </div>
            </Show>
          </div>
        </div>

        <p class="text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors truncate leading-tight">
          {item().desc || ''}
        </p>
      </div>
    </div>
  );
}

export default XmHubCompactCard;
