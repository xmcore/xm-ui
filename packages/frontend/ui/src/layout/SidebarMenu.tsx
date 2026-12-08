import { useSafeNavigate } from '../components/XmRouter'

import { useContext, createMemo, children, JSX, Show, For, onSettled } from '../utils/solidCompat';

import { SidebarContext } from './Sidebar';
import { SidebarItem } from './SidebarItem';
import { saveSidebarActiveState, getSidebarSavedState, isEligibleRootPathForRestore, getSidebarStorageScope, openSidebarAutoRestoreWindow } from './sidebarStorage';

/** 单个菜单项配置模型 */
export interface SidebarMenuItemConfig {
  /** 唯一标识（Tab 模式必填，如 'overview'） */
  key?: string;
  /** 显示名称（严格对齐 4 字或 2 字规范） */
  name: string;
  /** 图标类名（UnoCSS / Carbon / Lucide） */
  icon: string;
  /** 路由路径（路由模式必填，如 '/console/apps'，自动计算激活态） */
  path?: string;
  /** 徽标角标：支持数字、字符串或 JSX / Accessor */
  badge?: JSX.Element | (() => JSX.Element) | number | string;
  /** 自定义激活判断（可选） */
  active?: boolean | (() => boolean);
  /** 点击回调 */
  onClick?: (item: SidebarMenuItemConfig, e: MouseEvent) => void;
  /** 悬停回调（常用于 Tab 预加载，如 preloadTab） */
  onHover?: (item: SidebarMenuItemConfig) => void;
  /** 权限标识（未通过时不渲染） */
  permission?: string | string[] | (() => boolean);
  /** 是否隐藏该项 */
  hidden?: boolean | (() => boolean);
  /** 是否禁用 */
  disabled?: boolean | (() => boolean);
}

export interface SidebarMenuProps {
  title?: string;
  children?: JSX.Element;
  bottom?: boolean;
  /** 当菜单项/分类只有一个时，是否智能隐藏标题 */
  hideSingleTitle?: boolean;
  /** 数据配置驱动项列表（传此项即进入配置驱动模式） */
  items?: SidebarMenuItemConfig[] | (() => SidebarMenuItemConfig[]);
  /** 当前选中的 Tab Key（Tab 模式下受控绑定） */
  value?: string | (() => string);
  /** 切换选中的回调 */
  onChange?: (key: string, item: SidebarMenuItemConfig) => void;
  /** 权限校验钩子（集中过滤整个菜单中无权限的项） */
  checkPermission?: (permission: string | string[]) => boolean;
  /** 自定义持久化命名空间，默认自动根据产品与路由前缀识别 */
  storageKey?: string;
  /** 是否禁用关闭重启后的自动激活恢复，默认为 false（即开启） */
  disableAutoRestore?: boolean;
}

export function SidebarMenu(props: SidebarMenuProps) {
  const { collapsed, glass } = useContext(SidebarContext);
  const isGlass = createMemo(() => Boolean(glass?.()));

  let navigate: any;
  try {
    navigate = useSafeNavigate();
  } catch {
    navigate = null;
  }

  const normalizedItems = createMemo(() => {
    const raw = typeof props.items === 'function' ? props.items() : props.items;
    if (!Array.isArray(raw)) return null;
    return raw.filter((item) => {
      if (!item) return false;
      const isHidden = typeof item.hidden === 'function' ? item.hidden() : item.hidden;
      if (isHidden) return false;
      if (item.permission) {
        if (typeof item.permission === 'function') {
          if (!item.permission()) return false;
        } else if (props.checkPermission) {
          if (!props.checkPermission(item.permission)) return false;
        }
      }
      return true;
    });
  });

  // 🌟 全生态通用菜单栏自愈记忆与自动激活恢复
  let isRestored = false;
  onSettled(() => {
    if (props.disableAutoRestore || isRestored) return;
    if (typeof window === 'undefined') return;

    const items = normalizedItems();
    if (!items || items.length === 0) return;

    const availablePaths = items.map((it) => it.path).filter((p): p is string => Boolean(p));
    const restoreScope = getSidebarStorageScope(props.storageKey, availablePaths);
    if (!openSidebarAutoRestoreWindow(restoreScope, availablePaths)) return;

    const currentPath = window.location.pathname || '/';
    if (!isEligibleRootPathForRestore(currentPath, availablePaths)) return;

    const saved = getSidebarSavedState(props.storageKey, availablePaths);
    if (!saved || (!saved.path && !saved.key)) return;

    const matched = items.find((it) => {
      if (saved.path && it.path) {
        const normSaved = saved.path.toLowerCase().replace(/\/$/, '') || '/';
        const normItem = it.path.toLowerCase().replace(/\/$/, '') || '/';
        return normItem === normSaved;
      }
      if (saved.key && it.key) {
        return it.key === saved.key;
      }
      return false;
    });

    if (matched) {
      isRestored = true;
      if (matched.key !== undefined && props.onChange) {
        props.onChange(matched.key, matched);
      }
      if (matched.path) {
        const normCurrent = currentPath.toLowerCase().replace(/\/$/, '') || '/';
        const normTarget = matched.path.toLowerCase().replace(/\/$/, '') || '/';
        if (normCurrent !== normTarget) {
          try {
            if (navigate) {
              navigate(matched.path, { replace: true });
              return;
            }
          } catch {}
          window.history.replaceState(null, '', matched.path);
          window.dispatchEvent(new PopStateEvent('popstate'));
          window.dispatchEvent(new Event('xm-location-change'));
        }
      }
    }
  });

  const resolvedChildren = children(() => props.children);
  const childrenCount = createMemo(() => {
    const items = normalizedItems();
    if (items) return items.length;
    const c = resolvedChildren();
    if (!c) return 0;
    const flat = Array.isArray(c) ? c.flat(Infinity).filter(Boolean) : [c];
    return flat.length;
  });

  const shouldShowTitle = createMemo(() => {
    if (collapsed()) return false;
    if (!props.title) return false;
    if (props.hideSingleTitle && childrenCount() <= 1) return false;
    return true;
  });

  const renderContent = () => {
    const items = normalizedItems();
    if (items) {
      return (
        <For keyed={false} each={items}>
          {(item) => {
            const isTabActive = createMemo(() => {
              if (item().active !== undefined) {
                return typeof item().active === 'function' ? item().active() : Boolean(item().active);
              }
              if (props.value !== undefined && item().key !== undefined) {
                const currentVal = typeof props.value === 'function' ? props.value() : props.value;
                return currentVal === item().key;
              }
              return undefined;
            });

            const handleClick = (e: MouseEvent) => {
              // 自动持久化当前菜单点击
              const currentItems = normalizedItems() || [];
              const availablePaths = currentItems.map((it) => it.path).filter((p): p is string => Boolean(p));
              saveSidebarActiveState(
                { path: item().path, key: item().key, name: item().name },
                props.storageKey,
                availablePaths
              );
              if (item().key !== undefined && props.onChange) {
                props.onChange(item().key!, item());
              }
              if (item().onClick) {
                item().onClick!(item(), e);
              }
            };

            return (
              <div
                class="w-full"
                onMouseEnter={() => item().onHover?.(item())}
                onTouchStart={() => item().onHover?.(item())}
              >
                <SidebarItem
                  icon={item().icon}
                  name={item().name}
                  path={item().path}
                  badge={item().badge}
                  active={isTabActive()}
                  onClick={handleClick}
                />
              </div>
            );
          }}
        </For>
      );
    }
    return resolvedChildren();
  };

  if (props.bottom) {
    return (
      <div class="mt-auto border-t border-[var(--border)] pt-4 pb-2 shrink-0 px-1">
        <Show when={shouldShowTitle()}>
          <h3 class={`px-3 text-[10px] font-bold uppercase tracking-widest mb-3 ${
            isGlass() ? 'text-[rgba(255,255,255,0.65)]' : 'text-[var(--text-secondary)]'
          }`}>
            {props.title}
          </h3>
        </Show>
        <ul class="space-y-1.5 !list-none !p-0 !m-0 w-full relative">{renderContent()}</ul>
      </div>
    );
  }

  return (
    <div class={`w-full flex-initial ${collapsed() ? 'px-0.5' : 'pr-1 px-1'}`}>
      <Show when={shouldShowTitle()}>
        <h3 class={`px-3 text-[10px] font-bold uppercase tracking-widest mb-3 ${
          isGlass() ? 'text-[rgba(255,255,255,0.65)]' : 'text-[var(--text-secondary)]'
        }`}>
          {props.title}
        </h3>
      </Show>
      <ul class="space-y-1.5 !list-none !p-0 !m-0 w-full relative">{renderContent()}</ul>
    </div>
  );
}
