import { Show, For, onSettled, createEffect, type JSX } from '../utils/solidCompat';
import { Button } from './Button';
import { StickyTop } from './StickyTop';
import { getTabAutoStorageKey, getStoredTab, setStoredTab } from '../utils/tabStorage';

/**
 * PageHeaderTabItem — 场景切换标签项定义
 */
export interface PageHeaderTabItem {
  id: string;
  label: string | JSX.Element;
  icon?: string;
}

/**
 * PageHeaderProps — 页面标题栏统一属性
 */
export interface PageHeaderProps {
  /** 为 false 时不展示大标题与 icon（侧栏已高亮当前页名时使用） */
  showTitle?: boolean;
  /** 页面主标题 */
  title?: JSX.Element;
  /** 图标类名，例如 i-carbon-reply / i-carbon-flow-stream */
  icon?: string;
  /** 图标颜色，默认使用 var(--brand) */
  iconColor?: string;
  /** 页面副标题/业务功能描述 */
  description?: JSX.Element;
  /** 右侧自定义额外操作区 */
  extra?: JSX.Element;
  /** 可选：直接配置数据驱动场景切换 Tabs 胶囊组 */
  tabs?: PageHeaderTabItem[];
  /** 当前激活的 Tab ID */
  activeTab?: string;
  /** 切换 Tab 回调 */
  onTabChange?: (tabId: any) => void;
  /**
   * Tabs 场景切换外观风格变体：
   * - 'neutral' (默认/推荐): 现代中性浮雕白卡风格（外层微灰卡槽 + 激活项纯白微投影高亮 + 品牌色图标点缀），与右侧操作区/分段开关主次分明，绝不撞色；
   * - 'brand': 经典实心品牌色高亮（激活项全纯绿底白字）；
   */
  tabsVariant?: 'neutral' | 'brand';
  /**
   * Tabs 摆放对齐模式：
   * - 'left': Tabs 紧跟左侧大标题之后固定停靠，右侧 Extra 按钮组独立靠右 (ml-auto)，杜绝因 Extra 动态显隐造成 Tabs 移位乱跳（强烈推荐）；
   * - 'right' (默认): 经典模式，Tabs 与 Extra 打包成同排右侧组。
   */
  tabsPosition?: 'left' | 'right';
  /** 是否在 Tabs 与 Extra 之间渲染垂直微分割线（默认在两者同时存在时自动开启） */
  showDivider?: boolean;
  /** 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Tabs 集合签名生成唯一键） */
  tabsStorageKey?: string;
  /** 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true */
  persistTabs?: boolean;
  /** 根容器自定义样式类名 */
  class?: string;
  /** 是否启用粘性吸顶效果 */
  sticky?: boolean;
  /** 吸顶偏移高度（默认 0px） */
  stickyTop?: string;
  /** 吸顶层级（默认 15） */
  stickyZIndex?: number;
  /** 多 Tab 窄屏：缩小胶囊左右内边距（如 320px 四 Tab） */
  tabsDense?: boolean;
}

/**
 * PageHeader — 全生态统一页面标题栏
 *
 * 规范：
 * 1. 左侧：【图标 + 大标题 + 业务描述】垂直成组；
 * 2. 右侧：与标题整组左右齐头对齐，支持数据驱动 Tabs 胶囊与 Extra 操作插槽；
 * 3. 响应式：在窄屏下自动纵向折叠，杜绝横向溢出与文字截断；
 * 4. 吸顶能力：支持配置 sticky，滚动时自动粘性停靠并配合毛玻璃背板。
 */
export function PageHeader(props: PageHeaderProps) {
  const showTitle = () => props.showTitle !== false;
  const hasTabs = () => Boolean(props.tabs && props.tabs.length > 0);
  const hasExtra = () => Boolean(props.extra);
  const hasRightContent = () => hasTabs() || hasExtra();
  const isNeutral = () => props.tabsVariant !== 'brand';
  const isLeftTabs = () => props.tabsPosition === 'left';
  const showDivider = () => props.showDivider !== false && hasTabs() && hasExtra();

  const storageKey = () => {
    if (props.persistTabs === false) return '';
    if (props.tabsStorageKey) return props.tabsStorageKey;
    const ids = props.tabs?.map((t) => t.id) || [];
    return getTabAutoStorageKey('ph', ids);
  };

  let isRestored = false;

  onSettled(() => {
    if (props.persistTabs === false || !props.tabs || props.tabs.length === 0) return;
    const key = storageKey();
    if (!key) return;
    const validIds = props.tabs.map((t) => t.id);
    const saved = getStoredTab(key, validIds);
    if (saved && saved !== props.activeTab) {
      props.onTabChange?.(saved);
    }
    isRestored = true;
  });

  createEffect(
    () => props.activeTab,
    (cur) => {
      if (isRestored && cur && props.persistTabs !== false) {
        const key = storageKey();
        if (key && props.tabs?.some((t) => t.id === cur)) {
          setStoredTab(key, cur);
        }
      }
    }
  );

  const handleTabClick = (tabId: string) => {
    if (props.persistTabs !== false) {
      const key = storageKey();
      if (key) {
        setStoredTab(key, tabId);
      }
    }
    props.onTabChange?.(tabId);
  };

  const dense = () => Boolean(props.tabsDense);
  const multiTabs = () => (props.tabs?.length ?? 0) > 3;

  const renderTabs = () => (
    <div
      class={`box-border flex items-center gap-1 p-0.5 rounded-xl transition-all max-w-full ${
        multiTabs() ? 'h-auto min-h-8 flex-wrap' : 'h-8 flex-nowrap'
      } ${
      isNeutral()
        ? 'bg-[rgba(243,244,246,0.92)] dark:bg-[rgba(31,41,55,0.85)] border border-[rgba(229,231,235,0.9)] dark:border-[rgba(55,65,81,0.8)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)]'
        : 'bg-gray-100 border border-gray-200'
    }`}>
      <For keyed={false} each={props.tabs}>
        {(tab) => {
          const isActive = () => props.activeTab === tab().id;
          return (
            <Button
              variant={isActive() ? (isNeutral() ? 'ghost' : 'primary') : 'ghost'}
              size="sm"
              onClick={() => handleTabClick(tab().id)}
              class={`!h-7 !py-0 ${dense() ? '!px-2' : '!px-3'} !rounded-lg !text-xs transition-all shadow-none flex items-center justify-center gap-1.5 ${
                isActive()
                  ? (isNeutral()
                      ? '!bg-white dark:!bg-gray-700 !text-gray-900 dark:!text-white !font-bold shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] border border-[rgba(0,0,0,0.06)] dark:border-[rgba(255,255,255,0.12)]'
                      : '!bg-[var(--brand)] !text-white shadow-sm !font-bold')
                  : (isNeutral()
                      ? '!text-gray-600 dark:text-gray-400 hover:!text-gray-900 dark:hover:!text-gray-200 hover:!bg-[rgba(255,255,255,0.7)] dark:hover:!bg-[rgba(55,65,81,0.5)] !bg-transparent !font-medium'
                      : '!text-gray-600 hover:!text-gray-900 hover:!bg-white !bg-transparent !font-medium')
              }`}
            >
              <Show when={tab().icon}>
                <span class={`${tab().icon} text-sm shrink-0 transition-colors ${
                  isActive() && isNeutral() ? 'text-[var(--brand)] font-bold' : ''
                }`} />
              </Show>
              <span class="whitespace-nowrap flex items-center gap-1.5 leading-none">{tab().label}</span>
            </Button>
          );
        }}
      </For>
    </div>
  );

  const content = (
    <Show
      when={isLeftTabs()}
      fallback={
        <div class={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${props.sticky ? 'py-2 px-1' : 'pb-1 mb-5'} ${props.class || ''}`}>
          {/* 左侧：图标 + 大标题 + 业务描述 */}
          <Show when={(showTitle() && props.title != null) || Boolean(props.description)}>
            <div class="min-w-0 shrink-0">
              <Show when={showTitle() && props.title != null}>
                <h1 class="text-xl font-bold flex items-center gap-2 text-gray-900 tracking-tight m-0 leading-tight">
                  <Show when={props.icon}>
                    <span class={`${props.icon} shrink-0 ${props.iconColor || 'text-[var(--brand)]'} text-2xl`} />
                  </Show>
                  <span>{props.title}</span>
                </h1>
              </Show>
              <Show when={props.description}>
                <p class="text-xs text-gray-500 mt-1 m-0 leading-relaxed">
                  {props.description}
                </p>
              </Show>
            </div>
          </Show>

          {/* 右侧：同排数据驱动 Tabs 胶囊组与 Extra 操作插槽 */}
          <Show when={hasRightContent()}>
            <div class="flex items-center gap-2.5 shrink-0 self-start lg:self-auto max-w-full overflow-x-auto">
              <Show when={hasTabs()}>{renderTabs()}</Show>
              <Show when={showDivider()}>
                <div class="h-4.5 w-[1px] bg-[rgba(209,213,219,0.8)] dark:bg-[rgba(75,85,99,0.8)] shrink-0 mx-0.5 self-center" />
              </Show>
              <Show when={hasExtra()}>
                <div class="flex items-center gap-2 shrink-0">
                  {props.extra}
                </div>
              </Show>
            </div>
          </Show>
        </div>
      }
    >
      {/* tabsPosition === 'left' 模式：Tabs 固定停靠在左侧标题旁，Extra 独立靠右，彻底杜绝移位乱跳 */}
      <div class={`flex flex-col lg:flex-row lg:items-center gap-4 ${props.sticky ? 'py-2 px-1' : 'pb-1 mb-5'} ${props.class || ''}`}>
        {/* 左侧：图标 + 大标题 + 业务描述 */}
        <Show when={(showTitle() && props.title != null) || Boolean(props.description)}>
          <div class="min-w-0 shrink-0">
            <Show when={showTitle() && props.title != null}>
              <h1 class="text-xl font-bold flex items-center gap-2 text-gray-900 tracking-tight m-0 leading-tight">
                <Show when={props.icon}>
                  <span class={`${props.icon} shrink-0 ${props.iconColor || 'text-[var(--brand)]'} text-2xl`} />
                </Show>
                <span>{props.title}</span>
              </h1>
            </Show>
            <Show when={props.description}>
              <p class="text-xs text-gray-500 mt-1 m-0 leading-relaxed">
                {props.description}
              </p>
            </Show>
          </div>
        </Show>

        {/* 左侧固定停靠的场景切换 Tabs */}
        <Show when={hasTabs()}>
          <div class="shrink-0 self-start lg:self-center overflow-x-auto max-w-full">
            {renderTabs()}
          </div>
        </Show>

        {/* 右侧 Extra 独立居右（ml-auto） */}
        <Show when={hasExtra()}>
          <div class="flex items-center gap-2 shrink-0 ml-auto self-start lg:self-center">
            {props.extra}
          </div>
        </Show>
      </div>
    </Show>
  );

  return (
    <Show
      when={props.sticky}
      fallback={content}
    >
      <StickyTop
        top={props.stickyTop ?? '0px'}
        zIndex={props.stickyZIndex ?? 15}
        class="bg-[var(--bg-base)] backdrop-blur-md mb-4 -mx-1 px-1 transition-colors"
      >
        {content}
      </StickyTop>
    </Show>
  );
}
