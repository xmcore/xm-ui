import { createSignal, For, Show, onSettled, createEffect, type JSX } from '../utils/solidCompat';
import { getTabAutoStorageKey, getStoredTab, setStoredTab } from '../utils/tabStorage';

export interface MobileTabBarItem {
  key: string;
  icon: string | JSX.Element | (() => JSX.Element);
  label: string;
  badge?: string | number | boolean;
  matchKeys?: string[];
}

export interface MobileTabBarProps {
  /** 当前激活标签 Key（兼容 activeTab 与 currentTab，支持响应式函数或字面量） */
  activeTab?: string | (() => string);
  currentTab?: string | (() => string);
  /** 切换标签回调（兼容 onTabChange 与 onSelectTab） */
  onTabChange?: (key: string) => void;
  onSelectTab?: (key: string) => void;
  /** 标签项列表 */
  items: MobileTabBarItem[];
  /** 自定义 class 类名 */
  class?: string;
  /** 是否采用透明背景 */
  transparent?: boolean;
  /** 透明背景下的文字/图标色调：默认在 transparent=true 时为 dark（浅色字），传 light 时使用深色字适配白底 */
  tone?: 'dark' | 'light';
  /** 是否固定定位在屏幕底部（默认 true） */
  fixed?: boolean;
  /** 双击事件回调 */
  onDblClick?: (e: MouseEvent) => void;
  /** 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Tabs 集合签名生成唯一键） */
  storageKey?: string;
  /** 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true */
  persist?: boolean;
}

export function MobileTabBar(props: MobileTabBarProps) {
  const getActiveKey = () => {
    const raw = props.activeTab ?? props.currentTab;
    if (typeof raw === 'function') {
      return (raw as () => string)();
    }
    return raw || '';
  };

  const storageKey = () => {
    if (props.persist === false) return '';
    if (props.storageKey) return props.storageKey;
    const keys = (props.items || []).map((i) => i.key);
    return getTabAutoStorageKey('mobile_bar', keys);
  };

  let isRestored = false;

  onSettled(() => {
    if (props.persist !== false && props.items && props.items.length > 0) {
      const key = storageKey();
      if (key) {
        const validKeys = props.items.map((i) => i.key);
        const saved = getStoredTab(key, validKeys);
        if (saved && saved !== getActiveKey()) {
          handleSelect(saved);
        }
      }
    }
    isRestored = true;
  });

  createEffect(
    () => getActiveKey(),
    (cur) => {
      if (isRestored && cur && props.persist !== false) {
        const key = storageKey();
        if (key && props.items?.some((i) => i.key === cur)) {
          setStoredTab(key, cur);
        }
      }
    }
  );

  const handleSelect = (key: string) => {
    if (props.persist !== false) {
      const sKey = storageKey();
      if (sKey) {
        setStoredTab(sKey, key);
      }
    }
    if (props.onTabChange) {
      props.onTabChange(key);
    } else if (props.onSelectTab) {
      props.onSelectTab(key);
    }
  };

  const isTabActive = (item: MobileTabBarItem) => {
    const active = getActiveKey();
    if (active === item.key) return true;
    if (item.matchKeys?.includes(active)) return true;
    return false;
  };

  const isFixed = () => props.fixed !== false;
  const [isLandscapeCompact, setIsLandscapeCompact] = createSignal(false);

  onSettled(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(orientation: landscape) and (max-height: 520px)');
    setIsLandscapeCompact(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsLandscapeCompact(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  });

  return (
    <nav
      class={`mobile-tabbar flex items-center justify-around select-none no-drag ${
        isFixed() ? 'fixed bottom-0 inset-x-0 z-40' : 'w-full relative z-10'
      } ${
        props.transparent
          ? 'bg-transparent border-none'
          : isFixed()
            ? 'bg-[#ffffff] border-t border-[#e5e7eb] shadow-[0_-2px_10px_rgba(0,0,0,0.03)]'
            : 'bg-transparent border-none'
      } ${isLandscapeCompact() ? 'pb-0' : 'pb-[env(safe-area-inset-bottom,0px)]'} ${props.class || ''}`}
      style={{
        'min-height': isFixed()
          ? (isLandscapeCompact() ? '40px' : 'calc(52px + env(safe-area-inset-bottom, 0px))')
          : 'auto',
      }}
      onDblClick={(e) => props.onDblClick?.(e)}
    >
      <div
        class={`w-full flex items-center justify-around ${
          isLandscapeCompact()
            ? 'h-10 px-[max(8px,env(safe-area-inset-left,0px))]'
            : 'h-14 px-2'
        }`}
      >
        <For each={props.items} keyed={(t) => t.key}>
          {(t) => {
            const active = () => isTabActive(t());
            return (
              <button
                type="button"
                onClick={() => handleSelect(t().key)}
                class={`flex items-center justify-center flex-1 cursor-pointer transition-all active:scale-95 outline-none border-none bg-transparent ${
                  isLandscapeCompact() ? 'flex-row py-0.5 gap-1.5' : 'flex-col py-1 gap-0.5'
                } ${
                  active()
                    ? 'text-[var(--brand,#2C77E5)] font-bold'
                    : props.transparent && props.tone !== 'light'
                      ? 'text-[rgba(255,255,255,0.75)] hover:text-white'
                      : 'text-[var(--text-muted,#6b7280)] hover:text-[var(--text-primary,#111827)]'
                }`}
              >
                <div
                  class={`relative flex items-center justify-center shrink-0 ${
                    isLandscapeCompact() ? 'w-4 h-4 text-base' : 'w-6 h-6 text-xl'
                  }`}
                >
                  <Show
                    when={typeof t().icon === 'function'}
                    fallback={
                      typeof t().icon === 'string' ? (
                        <span class={`${t().icon} ${isLandscapeCompact() ? 'text-base' : 'text-xl'} leading-none`} />
                      ) : (
                        (t().icon as JSX.Element)
                      )
                    }
                  >
                    {(t().icon as () => JSX.Element)()}
                  </Show>

                  {/* 角标 Badge 支持 */}
                  <Show when={t().badge !== undefined && t().badge !== null && t().badge !== false && t().badge !== 0}>
                    <Show
                      when={typeof t().badge === 'boolean'}
                      fallback={
                        <span class="absolute -top-1 -right-2 min-w-[14px] h-[14px] rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center px-0.5 animate-pulse">
                          {String(t().badge)}
                        </span>
                      }
                    >
                      <span class="absolute top-0 right-0 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                    </Show>
                  </Show>
                </div>

                <span
                  class={`${isLandscapeCompact() ? 'text-xs' : 'text-[10px]'} truncate max-w-[64px] text-center`}
                  style={{
                    'font-weight': active() ? '700' : '500',
                  }}
                >
                  {t().label}
                </span>
              </button>
            );
          }}
        </For>
      </div>
    </nav>
  );
}
