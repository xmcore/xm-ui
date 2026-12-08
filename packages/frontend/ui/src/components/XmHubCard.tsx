import { Show, createSignal, onSettled } from '../utils/solidCompat';
import type { XmHubCardProps, XmHubVipTier } from './xmHubTypes';
import { cardDragService } from '../hooks/useCardDrag/cardDragService';
import { DetachGhost } from './DetachGhost';
import { detachPayloadFromHubItem, hubCardDetachDriver, type HubCardDetachState } from './hubCardDetach';
import { DragSortHandle } from './DragSort/DragSortHandle';
import { HubCardCover } from './HubCardCover';

interface TierTheme {
  badgeClass: string;
  tagClass: string;
  hoverBorder: string;
  titleHover: string;
  enterHover: string;
  arrowHover: string;
  iconColor: string;
  defaultGradient: string;
}

export const TIER_THEMES: Record<XmHubVipTier, TierTheme> = {
  flagship: {
    badgeClass: 'bg-gradient-to-r from-[rgba(245,158,11,0.15)] to-[rgba(249,115,22,0.15)] text-amber-600 dark:text-amber-400 border border-[rgba(252,211,77,0.5)] dark:border-[rgba(217,119,6,0.4)]',
    tagClass: 'bg-[rgba(245,158,11,0.1)] text-amber-600 dark:text-amber-400 border border-[rgba(252,211,77,0.4)] dark:border-[rgba(217,119,6,0.3)]',
    hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-500',
    titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    enterHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    arrowHover: 'group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-orange-500 group-hover:text-white group-hover:border-transparent group-hover:shadow-md',
    iconColor: 'text-amber-600 dark:text-amber-400 bg-[rgba(245,158,11,0.1)] border border-[rgba(252,211,77,0.3)] dark:border-[rgba(180,83,9,0.4)]',
    defaultGradient: 'bg-[rgba(255,255,255,0.75)] dark:bg-[rgba(30,41,59,0.75)] bg-gradient-to-br from-[rgba(254,243,199,0.5)] via-[rgba(255,247,237,0.12)] to-transparent dark:from-[rgba(69,26,3,0.25)] dark:via-transparent dark:to-transparent border-[var(--border)]',
  },
  pro: {
    badgeClass: 'bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.25)]',
    tagClass: 'bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)]',
    hoverBorder: 'hover:border-[var(--brand)]',
    titleHover: 'group-hover:text-[var(--brand)]',
    enterHover: 'group-hover:text-[var(--brand)]',
    arrowHover: 'group-hover:bg-[var(--brand)] group-hover:text-white group-hover:border-transparent group-hover:shadow-md',
    iconColor: 'text-[var(--brand)] bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)]',
    defaultGradient: 'bg-[rgba(255,255,255,0.75)] dark:bg-[rgba(30,41,59,0.75)] bg-gradient-to-br from-[rgba(var(--brand-rgb),0.1)] via-[rgba(var(--brand-rgb),0.02)] to-transparent dark:from-[rgba(var(--brand-rgb),0.15)] dark:via-transparent dark:to-transparent border-[var(--border)]',
  },
  basic: {
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    tagClass: 'bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    hoverBorder: 'hover:border-slate-400 dark:hover:border-slate-500',
    titleHover: 'group-hover:text-slate-800 dark:group-hover:text-slate-100',
    enterHover: 'group-hover:text-slate-700 dark:group-hover:text-slate-300',
    arrowHover: 'group-hover:bg-slate-700 dark:group-hover:bg-slate-600 group-hover:text-white group-hover:border-transparent',
    iconColor: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] border border-slate-200 dark:border-slate-700',
    defaultGradient: 'bg-[rgba(255,255,255,0.75)] dark:bg-[rgba(30,41,59,0.75)] bg-gradient-to-br from-[rgba(241,245,249,0.5)] via-[rgba(248,250,252,0.12)] to-transparent dark:from-[rgba(30,41,59,0.25)] dark:via-transparent dark:to-transparent border-[var(--border)]',
  },
  addon: {
    badgeClass: 'bg-[rgba(6,182,212,0.1)] text-cyan-600 dark:text-cyan-400 border border-[rgba(34,211,238,0.3)]',
    tagClass: 'bg-[rgba(6,182,212,0.1)] text-cyan-600 dark:text-cyan-400 border border-[rgba(34,211,238,0.25)]',
    hoverBorder: 'hover:border-cyan-400 dark:hover:border-cyan-500',
    titleHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-400',
    enterHover: 'group-hover:text-cyan-600 dark:group-hover:text-cyan-400',
    arrowHover: 'group-hover:bg-gradient-to-r group-hover:from-cyan-500 group-hover:to-sky-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-md',
    iconColor: 'text-cyan-600 dark:text-cyan-400 bg-[rgba(6,182,212,0.1)] border border-[rgba(103,232,249,0.3)] dark:border-[rgba(14,116,144,0.4)]',
    defaultGradient: 'bg-[rgba(255,255,255,0.75)] dark:bg-[rgba(30,41,59,0.75)] bg-gradient-to-br from-[rgba(236,254,255,0.5)] via-[rgba(240,249,255,0.12)] to-transparent dark:from-[rgba(8,51,68,0.25)] dark:via-transparent dark:to-transparent border-[var(--border)]',
  }
};

export const DEFAULT_THEME = TIER_THEMES.basic;

export type XmHubBadgeSize = 'xs' | 'sm' | 'md';

export function defaultRenderVipBadge(tier?: XmHubVipTier, size: XmHubBadgeSize = 'md') {
  if (!tier) return null;
  const theme = TIER_THEMES[tier] || DEFAULT_THEME;
  const labelMap: Record<XmHubVipTier, string> = {
    flagship: '旗舰',
    pro: '专业',
    addon: '增值',
    basic: '基础',
  };

  const sizeClass = {
    xs: 'h-4 px-1.5 text-[8.5px]',
    sm: 'h-[18px] px-1.5 text-[9px]',
    md: 'h-5 px-2 text-[10px]',
  }[size];

  return (
    <span
      class={`${sizeClass} inline-flex items-center justify-center rounded-full font-black tracking-wider shrink-0 select-none shadow-2xs leading-none box-border align-middle ${theme.badgeClass}`}
    >
      {labelMap[tier] || tier}
    </span>
  );
}

export function XmHubCard(props: XmHubCardProps) {
  const item = () => props.item;
  const theme = () => (item().vipTier && TIER_THEMES[item().vipTier!]) || DEFAULT_THEME;
  let root: HTMLDivElement | undefined;
  let detachHandle: { onPointerDown: (e: PointerEvent) => void; recall: () => void; dispose: () => void } | undefined;
  const [detachState, setDetachState] = createSignal<HubCardDetachState>('docked');
  const away = () => {
    const state = detachState();
    return state === 'detached' || state === 'returning';
  };

  const ensureDetach = () => {
    if (props.draggable === false || detachHandle) return;
    const driver = hubCardDetachDriver();
    if (!driver) return;
    detachHandle = driver({
      getElement: () => root,
      getPayload: () => detachPayloadFromHubItem(item()),
      onClick: () => props.onClick?.(item(), new MouseEvent('click')),
      onState: setDetachState,
    });
  };

  onSettled(() => () => {
    detachHandle?.dispose();
    detachHandle = undefined;
  });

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
    if (props.draggable === false || away()) return;
    ensureDetach();
    detachHandle?.onPointerDown(e);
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
      ref={root}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      style={{
        '-webkit-backdrop-filter': 'blur(10px)',
        'backdrop-filter': 'blur(10px)',
      }}
      class={`group relative p-4 rounded-2xl border shadow-2xs hover:shadow-md backdrop-blur-[10px] cursor-pointer flex flex-col justify-between overflow-hidden hover:-translate-y-0.5 select-none ${away() || isDragging() ? 'transition-none' : 'transition-all duration-300'} ${away() ? 'bg-[#f9fafb] border-transparent shadow-none hover:translate-y-0' : bgClass()} ${
        isDragging() && !away()
          ? 'opacity-35 pointer-events-none'
          : ''
      } ${props.class || ''}`}
    >
      <Show when={away()}>
        <DetachGhost onRecall={() => detachHandle?.recall()} />
      </Show>
      {/* ── 🌟 专属动态主色矢量图腾背景（继承卡片图标与主色，18px物理毛玻璃，Hover灵动微晃） ── */}
      <div style={{ visibility: away() ? 'hidden' : undefined }}>
      <HubCardCover icon={item().icon} vipTier={item().vipTier} path={item().path} id={item().id} />
      </div>

      <div class="relative z-10 flex flex-col justify-between flex-1" style={{ visibility: away() ? 'hidden' : undefined }}>
        <div>
          {/* 顶部：图标 + 标题 + 徽标/状态/排序手柄 */}
          <div class="flex items-start justify-between gap-3 mb-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-105 shadow-2xs group-hover:shadow-md ${iconColorClass()}`}>
                <span class={item().icon} />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <h3 class={`text-sm font-bold text-[var(--text-primary)] transition-colors truncate ${theme().titleHover}`}>
                    {item().name}
                  </h3>
                  <Show when={item().tag}>
                    <span class={`h-[18px] px-1.5 inline-flex items-center justify-center rounded-full text-[9px] font-bold shrink-0 shadow-2xs leading-none box-border align-middle ${theme().tagClass}`}>
                      {item().tag}
                    </span>
                  </Show>
                </div>
              </div>
            </div>

            <div class="flex items-center shrink-0 ml-auto">
              <div class="flex items-center gap-1.5">
                <Show when={item().status}>
                  <span class={`h-5 px-2 inline-flex items-center justify-center rounded-full text-[10px] font-bold shrink-0 select-none shadow-2xs leading-none box-border ${theme().tagClass}`}>
                    {item().status}
                  </span>
                </Show>
                {props.renderBadge ? props.renderBadge(item().vipTier) : defaultRenderVipBadge(item().vipTier)}
              </div>

              {/* 排序微调手柄或拖拽指示：悬停平滑展开 */}
              <Show when={props.handleProps || props.onMoveToPosition}>
                <div
                  class="w-0 group-hover:w-5 max-w-0 group-hover:max-w-[20px] opacity-0 group-hover:opacity-100 overflow-hidden transition-all duration-200 ease-out flex items-center justify-center shrink-0 group-hover:ml-1.5"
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
                    icon="i-carbon-draggable text-[11px]"
                    class="!w-5 !h-5 !min-w-5 !min-h-5 !rounded-md shrink-0 flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity box-border cursor-grab active:cursor-grabbing"
                  />
                </div>
              </Show>
            </div>
          </div>

          {/* 描述内容 */}
          <p class="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed transition-colors group-hover:text-[var(--text-primary)]">
            {item().desc}
          </p>
        </div>

        {/* 底部悬浮指示器 */}
        <div class="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-end text-xs transition-colors">
          <div class="flex items-center gap-1.5">
            <Show when={props.draggable !== false}>
              <span
                class="text-[10px] text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity font-medium hidden sm:inline whitespace-nowrap select-none"
                title={props.dragTooltip || '移动拖到左侧菜单；按住不动再拖则拖到桌面'}
              >
                {props.dragHint || '拖至左栏 · 按住再上桌面'}
              </span>
            </Show>
            <div class={`w-6 h-6 rounded-lg bg-[var(--bg-hover)] flex items-center justify-center text-xs text-[var(--text-muted)] transition-all transform group-hover:translate-x-0.5 shadow-2xs ${theme().arrowHover}`}>
              <span class="i-carbon-arrow-right" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default XmHubCard;
