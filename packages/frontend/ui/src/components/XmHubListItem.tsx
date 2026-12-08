import { Show } from '../utils/solidCompat';
import type { XmHubCardProps } from './xmHubTypes';
import { cardDragService } from '../hooks/useCardDrag/cardDragService';
import { DragSortHandle } from './DragSort/DragSortHandle';
import { TIER_THEMES, DEFAULT_THEME, defaultRenderVipBadge } from './XmHubCard';

/**
 * XmHubListItem — 极简精简列表行组件
 *
 * 专为超多卡片场景下的极致利用纵向空间打造：
 * 1. 单行高度约 38px，极度紧凑，多列排布下一屏展示 50+ 个功能；
 * 2. 鼠标悬停高亮，直观明了；
 * 3. 完整支持点击穿透与拖拽排序。
 */
export function XmHubListItem(props: XmHubCardProps) {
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
      class={`group relative px-2.5 py-1.5 rounded-lg border shadow-2xs hover:shadow-xs backdrop-blur-[6px] transition-all duration-150 cursor-pointer flex items-center justify-between gap-2 overflow-hidden hover:-translate-y-0.5 select-none ${bgClass()} ${
        isDragging()
          ? 'opacity-35 scale-[0.98] border-2 border-dashed border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.04)] pointer-events-none'
          : ''
      } ${props.class || ''}`}
    >
      {/* 左侧：微型图标 + 标题 */}
      <div class="flex items-center gap-2 min-w-0 flex-1">
        <div
          class={`w-6 h-6 rounded-md flex items-center justify-center text-xs shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${iconColorClass()}`}
        >
          <span class={item().icon || 'i-carbon-application'} />
        </div>

        <span
          class={`text-xs font-semibold text-[var(--text-primary)] transition-colors truncate ${theme().titleHover}`}
        >
          {item().name}
        </span>
      </div>

      {/* 右侧：标签 / 状态 / 徽标 / 拖拽把手 / 轻量右箭头（两端对齐） */}
      <div class="flex items-center shrink-0 ml-auto">
        <div class="flex items-center gap-1.5">
          <Show when={item().tag}>
            <span
              class={`h-4 px-1.5 inline-flex items-center justify-center rounded-full text-[8.5px] font-bold shrink-0 shadow-2xs leading-none box-border align-middle ${theme().tagClass}`}
            >
              {item().tag}
            </span>
          </Show>

          <Show when={item().status}>
            <span class="text-[9px] text-[var(--text-muted)] font-medium truncate max-w-[60px] hidden xl:inline">
              {item().status}
            </span>
          </Show>

          <Show when={item().vipTier}>
            {props.renderBadge ? props.renderBadge(item().vipTier) : defaultRenderVipBadge(item().vipTier, 'xs')}
          </Show>
        </div>

        {/* 排序微调手柄：悬停平滑展开 */}
        <Show when={props.handleProps || props.onMoveToPosition}>
          <div
            class="w-0 group-hover:w-3.5 max-w-0 group-hover:max-w-[14px] opacity-0 group-hover:opacity-100 overflow-hidden transition-all duration-200 ease-out flex items-center justify-center shrink-0 group-hover:ml-1.5"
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
              icon="i-carbon-draggable text-[9px]"
              class="!w-3.5 !h-3.5 !min-w-3.5 !min-h-3.5 !rounded flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity box-border cursor-grab active:cursor-grabbing"
            />
          </div>
        </Show>
      </div>
    </div>
  );
}

export default XmHubListItem;
