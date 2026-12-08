import { onCleanup, createSignal, onSettled, createContext, useContext, omit, JSX, Show } from '../utils/solidCompat';
import { isTauriEnv } from '../hooks/useDialogDrag';
import { Scrollbar } from '../components/Scrollbar';
import './Sidebar.css';
import type { SidebarProps } from './sidebarTypes';
export type { SidebarProps };

export const sidebarContext = createContext<{
  collapsed: () => boolean;
  isMobile: () => boolean;
  valign: () => 'top' | 'center';
  glass: () => boolean | 'transparent' | 'frosted' | undefined;
}>({
  collapsed: () => false,
  isMobile: () => false,
  valign: () => 'center',
  glass: () => undefined,
});
export const SidebarContext = sidebarContext;

export function Sidebar(props: SidebarProps) {
  const safeProps = props || {};
  const others = omit(safeProps, 'class', 'children', 'fitContainer', 'collapsed', 'onCollapseChange', 'open', 'onClose', 'mobileBreakpoint', 'width', 'collapsedWidth', 'valign', 'disableTopPadding', 'glass', 'border');

  const breakpoint = () => safeProps?.mobileBreakpoint ?? 768;
  const [isMobile, setIsMobile] = createSignal(
    typeof window !== 'undefined' ? window.innerWidth < breakpoint() : false
  );

  if (typeof window !== 'undefined') {
    const handleResize = () => {
      setIsMobile(window.innerWidth < breakpoint());
    };
    onSettled(() => {
      window.addEventListener('resize', handleResize);
    });
    onCleanup(() => {
      window.removeEventListener('resize', handleResize);
    });
  }

  /** 移动端抽屉叠层（须配合 open/onClose）；无则为内联侧栏，允许折叠仅展示图标 */
  const isMobileDrawerMode = () =>
    isMobile() && (safeProps.open !== undefined || safeProps.onClose !== undefined);

  const effectiveCollapsed = () => {
    if (isMobileDrawerMode()) return false;
    return !!safeProps?.collapsed;
  };

  const widthVal = () => safeProps?.width ?? '200px';
  const collapsedWidthVal = () => safeProps?.collapsedWidth ?? '52px';

  const widthClass = () => {
    if (safeProps?.fitContainer) return '100%';
    return effectiveCollapsed() ? collapsedWidthVal() : widthVal();
  };

  const asideStyle = () => {
    if (isMobileDrawerMode()) {
      return {
        position: 'fixed',
        top: '0',
        left: '0',
        height: '100%',
        'z-index': 'var(--xm-z-modal, 1000)',
        transform: safeProps.open ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        width: safeProps.width ?? '220px',
      } as JSX.CSSProperties;
    }
    if (safeProps?.fitContainer) {
      return {
        width: '100%',
        height: '100%',
        'min-height': '100%',
        'align-self': 'stretch',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      } as JSX.CSSProperties;
    }
    const targetW = effectiveCollapsed() ? collapsedWidthVal() : widthVal();
    return {
      width: targetW,
      'min-width': targetW,
      'max-width': targetW,
      'flex-basis': targetW,
      'flex-shrink': '0',
      'flex-grow': '0',
      height: '100%',
      'min-height': '100%',
      'align-self': 'stretch',
      'box-sizing': 'border-box',
      transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1), max-width 0.3s cubic-bezier(0.4, 0, 0.2, 1), flex-basis 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    } as JSX.CSSProperties;
  };

  const isDesktopEnv = () => {
    if (typeof window === 'undefined') return false;
    return isTauriEnv();
  };

  return (
    <SidebarContext.Provider
      value={{
        collapsed: effectiveCollapsed,
        isMobile,
        valign: () => safeProps.valign ?? 'center',
        glass: () => safeProps.glass,
      }}
    >
      <Show when={isMobileDrawerMode()}>
        {/* Backdrop 遮罩 */}
        <div
          class="fixed inset-0 bg-[rgba(0,0,0,0.4)] backdrop-blur-sm transition-opacity duration-300"
          style={{
            'z-index': 'calc(var(--xm-z-modal, 1000) - 1)',
            opacity: safeProps.open ? '1' : '0',
            'pointer-events': safeProps.open ? 'auto' : 'none',
          }}
          onClick={() => safeProps.onClose?.()}
        />
      </Show>
      <aside
        class={`flex-shrink-0 flex flex-col pb-0 h-full overflow-hidden xm-sidebar-drag-handle xm-sidebar-container pt-0 ${
          safeProps.glass === 'frosted'
            ? 'xm-sidebar-glass xm-sidebar-frosted'
            : safeProps.glass === 'transparent'
            ? 'xm-sidebar-glass xm-sidebar-transparent !bg-transparent'
            : safeProps.glass
            ? 'xm-sidebar-glass'
            : `bg-[var(--bg-elevated,#fff)] ${safeProps.border === false ? '' : 'border-r border-[var(--border)]'} shadow-sm`
        } ${
          safeProps.class || ''
        }`}
        style={asideStyle()}
        {...others}
        data-tauri-drag-region={isDesktopEnv() && !isMobile() ? '' : undefined}
      >
        {safeProps.children}
      </aside>
    </SidebarContext.Provider>
  );
}

export interface SidebarBrandProps {
  logo?: string;
  logoFallbackText?: string;
  title: string;
  subtitle?: string;
  onLogoClick?: () => void;
  class?: string;
}

export function SidebarBrand(props: SidebarBrandProps) {
  const { collapsed } = useContext(SidebarContext);
  const fallback = () => props.logoFallbackText ?? props.title?.charAt(0) ?? '';
  const isSvg = () => props.logo?.trim().startsWith('<svg') || props.logo?.trim().includes('<svg');

  return (
    <div
      class={`flex items-center mb-4 mt-2 shrink-0 h-[40px] transition-all duration-300 ${
        collapsed() ? 'justify-center px-0' : 'px-4 gap-2.5'
      } ${props.class || ''} xm-sidebar-brand`}
    >
      <div
        class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 overflow-hidden shadow-sm bg-[var(--bg-elevated,#fff)] cursor-pointer"
        onClick={() => props.onLogoClick?.()}
      >
        <Show
          when={props.logo}
          fallback={<span class="text-[var(--text-primary)] font-bold text-sm">{fallback()}</span>}
        >
          <Show
            when={isSvg()}
            fallback={<img src={props.logo} alt="Logo" class="w-full h-full object-cover" draggable={false} />}
          >
            <div class="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full" innerHTML={props.logo} />
          </Show>
        </Show>
      </div>
      <Show when={!collapsed()}>
        <div class="flex-1 min-w-0 flex flex-col justify-center animate-fade-in">
          <h1 class="text-base font-black text-[var(--text-primary)] tracking-tight truncate leading-none">
            {props.title}
          </h1>
          <Show when={props.subtitle}>
            <p class="text-[10px] text-[var(--text-secondary)] font-bold tracking-wider leading-none truncate mt-1">
              {props.subtitle}
            </p>
          </Show>
        </div>
      </Show>
    </div>
  );
}

export interface SidebarNavProps {
  children?: JSX.Element;
  class?: string;
}

let lastSidebarScrollTop = 0;

export function SidebarNav(props: SidebarNavProps) {
  const { collapsed, valign } = useContext(SidebarContext);
  const isCenter = () => valign() === 'center';
  let viewportEl: HTMLDivElement | undefined;

  const handleScroll = (e: Event) => {
    const target = e.target as HTMLElement;
    if (target && target.scrollTop > 0) {
      lastSidebarScrollTop = target.scrollTop;
    }
  };

  onSettled(() => {
    if (viewportEl && lastSidebarScrollTop > 0) {
      viewportEl.scrollTop = lastSidebarScrollTop;
    }
  });

  return (
    <nav
      data-tauri-drag-region="false"
      class={`w-full flex-1 min-h-0 pywebview-no-drag overflow-hidden flex flex-col ${
        collapsed() ? 'px-1' : 'px-2.5'
      } ${props.class || ''}`}
    >
      <Scrollbar
        viewportRef={(el) => {
          viewportEl = el;
          if (lastSidebarScrollTop > 0) {
            el.scrollTop = lastSidebarScrollTop;
          }
        }}
        onScroll={handleScroll}
        class="w-full flex-1 min-h-0 overflow-x-hidden"
        contentClass="flex flex-col w-full min-h-full pb-2"
        overflowX="hidden"
      >
        <div class={`w-full flex flex-col gap-2 ${isCenter() ? 'my-auto' : ''}`}>
          {props.children}
        </div>
      </Scrollbar>
    </nav>
  );
}

export { SidebarMenu, type SidebarMenuProps, type SidebarMenuItemConfig } from './SidebarMenu';
export { SidebarItem, type SidebarItemProps } from './SidebarItem';
export * from './sidebarStorage';

export interface SidebarFooterProps {
  children?: JSX.Element;
  class?: string;
  /** 是否强制启用毛玻璃微光适配（默认继承父级 Sidebar 的 glass 模式） */
  glass?: boolean;
  /** 是否显示上分割线，默认为 true（在 glass 模式下渲染极微弱透光细线） */
  border?: boolean;
}

export function SidebarFooter(props: SidebarFooterProps) {
  const ctx = useContext(SidebarContext);
  const isGlass = () => props.glass ?? !!ctx.glass?.();
  const showBorder = () => props.border ?? true;

  const borderClass = () => {
    if (!showBorder()) return 'xm-sidebar-footer-borderless';
    if (isGlass()) return 'xm-sidebar-footer-glass';
    return 'border-t border-[var(--border)]';
  };

  return (
    <div
      data-tauri-drag-region="false"
      class={`xm-sidebar-footer p-1.5 mt-auto shrink-0 pywebview-no-drag overflow-hidden w-full ${borderClass()} ${props.class || ''}`}
      style="padding-top: 6px !important; padding-bottom: 6px !important;"
    >
      {props.children}
    </div>
  );
}
