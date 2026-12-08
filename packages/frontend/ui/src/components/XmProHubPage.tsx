import { createSignal, createMemo, Show, For, createTrackedEffect } from '../utils/solidCompat';
import type { XmProHubPageProps, XmHubItem, XmHubCategory, XmHubBackTopConfig, XmHubViewMode } from './xmHubTypes';
import { StickyTop } from './StickyTop';
import { CategoryCardGrid } from './CategoryCardGrid';
import { XmHubDirectDropdown } from './XmHubDirectDropdown';
import { XmHubViewSwitcher } from './XmHubViewSwitcher';
import { XmHubHeader } from './XmHubHeader';
import { BackTop } from './BackTop';
import { useHubScrollRestoration } from '../hooks/useHubScrollRestoration';

const STORAGE_VIEW_MODE_KEY = 'xm_hub_view_mode';

export function XmProHubPage(props: XmProHubPageProps) {
  let rootContainerEl: HTMLDivElement | undefined;
  const [containerEl, setContainerEl] = createSignal<HTMLDivElement | null>(null);

  const hubRestoration = useHubScrollRestoration({
    storageKey: () => props.storageKeyPrefix || props.title || 'default_hub',
    containerRef: () => rootContainerEl || containerEl(),
    enabled: () => props.restoreScroll !== false,
  });

  const [searchQuery, setSearchQuery] = createSignal(hubRestoration.initialSearchQuery || '');
  const [selectedCategory, setSelectedCategory] = createSignal<string>(hubRestoration.initialCategory);

  // 🎛️ 视图模式（标准卡片 / 紧凑小卡 / 精简列表），默认标准卡片，支持全局与专属本地持久化记忆
  const getInitialViewMode = (): XmHubViewMode => {
    if (props.viewMode) return props.viewMode;
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const specificKey = props.storageKeyPrefix ? `${props.storageKeyPrefix}_view_mode` : null;
        if (specificKey) {
          const savedSpecific = window.localStorage.getItem(specificKey) as XmHubViewMode;
          if (savedSpecific && ['card', 'compact', 'list'].includes(savedSpecific)) {
            return savedSpecific;
          }
        }
        const saved = window.localStorage.getItem(STORAGE_VIEW_MODE_KEY) as XmHubViewMode;
        if (saved && ['card', 'compact', 'list'].includes(saved)) {
          return saved;
        }
      } catch {}
    }
    return props.defaultViewMode || 'card';
  };

  const [internalViewMode, setViewModeState] = createSignal<XmHubViewMode>(getInitialViewMode());
  const viewMode = createMemo(() => props.viewMode || internalViewMode());

  const handleViewModeChange = (mode: XmHubViewMode) => {
    setViewModeState(mode);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(STORAGE_VIEW_MODE_KEY, mode);
        if (props.storageKeyPrefix) {
          window.localStorage.setItem(`${props.storageKeyPrefix}_view_mode`, mode);
        }
      } catch {}
    }
    props.onViewModeChange?.(mode);
  };

  createTrackedEffect(() => {
    hubRestoration.updateFilterState(selectedCategory(), searchQuery());
  });

  const isBackTopEnabled = () => props.backTop !== false;

  const backTopConfig = createMemo<XmHubBackTopConfig>(() => {
    if (typeof props.backTop === 'object' && props.backTop !== null) {
      return props.backTop;
    }
    return {};
  });

  const filteredItems = createMemo(() => {
    const q = searchQuery().trim().toLowerCase();
    const cat = selectedCategory();

    return (props.items || []).filter((item) => {
      const matchCat = cat === 'all' || item.category === cat;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        (item.tag && item.tag.toLowerCase().includes(q)) ||
        (item.path && item.path.toLowerCase().includes(q))
      );
    });
  });

  const getItemsByCategory = (category: XmHubCategory['id']) => {
    return filteredItems().filter((item) => item.category === category);
  };

  const handleCardClick = (item: XmHubItem, e: MouseEvent) => {
    hubRestoration.saveImmediately();
    props.onItemClick?.(item, e);
  };

  const totalCount = () => (props.items || []).length;

  return (
    <div
      ref={(el) => {
        rootContainerEl = el;
        setContainerEl(el);
      }}
      onScroll={hubRestoration.handleScroll}
      class={`h-full w-full flex-1 flex flex-col min-h-0 bg-[var(--bg-base)] overflow-y-auto ${props.class || ''}`}
    >
      {/* ── 顶部 Header 横幅（标题、图标与业务简介） ── */}
      <XmHubHeader
        title={props.title}
        subtitle={props.subtitle}
        icon={props.icon}
        badgeText={props.badgeText}
        headerExtra={props.headerExtra}
      />

      {/* ── 吸顶分类 Tab、视图模式切换与直达同类应用 ── */}
      <StickyTop
        top="0px"
        zIndex={35}
        class="bg-[var(--bg-elevated)] backdrop-blur-md border-b border-[var(--border)] px-4 sm:px-8 py-2.5 transition-colors"
      >
        <div class="w-full flex items-center justify-between gap-3 min-w-0">
          {/* 左侧：分类 Tabs 按钮列表（单行无折叠，支持横向平滑滚动） */}
          <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              class={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                selectedCategory() === 'all'
                  ? 'bg-[var(--brand)] text-white shadow-xs'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              全部功能 ({totalCount()})
            </button>
            <For keyed={false} each={props.categories}>
              {(cat) => {
                const count = () => (props.items || []).filter((a) => a.category === cat().id).length;
                const isSelected = () => selectedCategory() === cat().id;
                const badgeNumber = () => {
                  if (cat().badge) {
                    const digits = String(cat().badge).match(/\d+/);
                    return digits ? digits[0] : cat().badge;
                  }
                  return count();
                };

                return (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(cat().id)}
                    class={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                      isSelected()
                        ? 'bg-[var(--brand)] text-white shadow-xs'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Show when={cat().icon}><span class={cat().icon} /></Show>
                    <span>{cat().name}</span>
                    <span class={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected() ? 'bg-[rgba(255,255,255,0.2)] text-white' : 'bg-[var(--bg-hover)] text-[var(--text-muted)]'
                    }`}>
                      {badgeNumber()}
                    </span>
                  </button>
                );
              }}
            </For>
          </div>

          {/* 右侧：视图类型切换下拉菜单 + 直达同类应用（常驻右端，绝不换行） */}
          <div class="flex items-center gap-2 shrink-0">
            {/* 🎛️ 切换卡片类型下拉（默认紧凑小卡，带用户选择记忆功能） */}
            <Show when={props.hideViewSwitcher !== true}>
              <XmHubViewSwitcher
                viewMode={viewMode()}
                onChangeViewMode={handleViewModeChange}
              />
            </Show>

            {/* 🚀 直达应用下拉 */}
            <Show when={!props.hideDirectApps && (props.items || []).length > 0}>
              <XmHubDirectDropdown
                items={props.items || []}
                hubTitle={props.title}
                onSelectApp={(item) => {
                  hubRestoration.saveImmediately();
                  props.onItemClick?.(item, {} as any);
                }}
              />
            </Show>
          </div>
        </div>
      </StickyTop>

      {/* ── 核心内容区 ── */}
      <div class="flex-1 w-full px-4 sm:px-8 py-6 flex flex-col gap-8">
        <Show
          when={filteredItems().length > 0}
          fallback={
            <div class="py-16 flex flex-col items-center justify-center text-center">
              <div class="w-16 h-16 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-3xl text-[var(--text-muted)] mb-3 shadow-2xs">
                <span class="i-carbon-search-locate" />
              </div>
              <h3 class="text-sm font-bold text-[var(--text-primary)]">未找到匹配的功能</h3>
              <p class="text-xs text-[var(--text-muted)] mt-1">
                {props.emptyText || '当前分类下暂无功能应用。'}
              </p>
              <button
                type="button"
                onClick={() => { setSelectedCategory('all'); }}
                class="mt-4 px-3.5 py-1.5 rounded-lg text-xs font-bold text-[var(--brand)] bg-[var(--brand-10)] hover:bg-[var(--brand-20)] transition-colors"
              >
                重置分类筛选
              </button>
            </div>
          }
        >
          <For keyed={false} each={props.categories}>
            {(rawCategory) => {
              // keyed={false}：dual Accessor，直接调用解包；禁止 For 内 createMemo
              const category = (): XmHubCategory =>
                typeof rawCategory === 'function'
                  ? (rawCategory as () => XmHubCategory)()
                  : (rawCategory as XmHubCategory);
              const categoryItems = () => getItemsByCategory(category().id);
              return (
                <Show when={categoryItems().length > 0}>
                  <div class="flex flex-col gap-3.5">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2.5">
                        <Show when={category().icon}>
                          <span class={`${category().icon} text-lg text-[var(--brand)]`} />
                        </Show>
                        <h2 class="text-base font-extrabold text-[var(--text-primary)] tracking-tight">
                          {category().name}
                        </h2>
                        <Show when={category().subtitle}>
                          <span class="text-xs text-[var(--text-muted)] hidden sm:inline">
                            — {category().subtitle}
                          </span>
                        </Show>
                      </div>
                      <span class="text-xs text-[var(--text-muted)] font-medium">
                        共 {categoryItems().length} 项
                      </span>
                    </div>
                    <CategoryCardGrid
                      category={category()}
                      items={categoryItems}
                      title={props.title}
                      storageKeyPrefix={props.storageKeyPrefix}
                      draggable={props.draggable}
                      onItemClick={handleCardClick}
                      showPath={props.showPath}
                      viewMode={viewMode()}
                    />
                  </div>
                </Show>
              );
            }}
          </For>
        </Show>

        {/* 底部自定义扩展区域 */}
        <Show when={props.footerExtra}>
          <div class="mt-4">
            {props.footerExtra}
          </div>
        </Show>
      </div>

      {/* 🚀 全生态智能内置回到顶部 (BackTop) 悬浮部件 */}
      <Show when={isBackTopEnabled()}>
        <BackTop
          target={containerEl}
          visibilityHeight={backTopConfig().visibilityHeight ?? 180}
          themeColor={backTopConfig().themeColor ?? 'var(--brand)'}
          enableBurst={backTopConfig().enableBurst ?? true}
          class={`!fixed ${backTopConfig().class || ''}`}
          style={{
            'z-index': 50,
            ...(backTopConfig().right ? { right: backTopConfig().right } : {}),
            ...(backTopConfig().bottom ? { bottom: backTopConfig().bottom } : {}),
            ...((backTopConfig().style as any) || {}),
          }}
        />
      </Show>
    </div>
  );
}

export default XmProHubPage;
