/**
 * Layout — 标准浅色白色主题企业级布局骨架组件族
 * 包含 Layout / LayoutHeader / LayoutAside / LayoutContent / LayoutFooter
 */
import type { JSX } from '../utils/solidCompat';

export interface LayoutProps {
  /** 是否包含侧边栏（自动切换为横向 Flex 排列） */
  hasSider?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export interface LayoutHeaderProps {
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export interface LayoutAsideProps {
  /** 侧栏宽度（默认 220px） */
  width?: number | string;
  /** 是否折叠为窄栏（64px） */
  collapsed?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export interface LayoutContentProps {
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export interface LayoutFooterProps {
  class?: string;
  style?: JSX.CSSProperties | string;
  children?: JSX.Element;
}

export function LayoutHeader(props: LayoutHeaderProps) {
  return (
    <header
      class={`xm-layout-header shrink-0 bg-white border-b border-[var(--border,#e5e7eb)] px-4 py-2.5 text-[var(--text-primary,#111827)] ${props.class || ''}`}
      style={typeof props.style === 'object' ? props.style : undefined}
    >
      {props.children}
    </header>
  );
}

export function LayoutAside(props: LayoutAsideProps) {
  const resolvedWidth = () => {
    if (props.collapsed) return '64px';
    if (typeof props.width === 'number') return `${props.width}px`;
    return props.width || '220px';
  };

  return (
    <aside
      class={`xm-layout-aside shrink-0 bg-[#f9fafb] border-r border-[var(--border,#e5e7eb)] transition-all duration-200 overflow-hidden ${props.class || ''}`}
      style={{
        width: resolvedWidth(),
        ...(typeof props.style === 'object' ? props.style : {}),
      }}
    >
      {props.children}
    </aside>
  );
}

export function LayoutContent(props: LayoutContentProps) {
  return (
    <main
      class={`xm-layout-content flex-1 min-w-0 bg-[#f9fafb] text-[var(--text-primary,#111827)] overflow-auto ${props.class || ''}`}
      style={typeof props.style === 'object' ? props.style : undefined}
    >
      {props.children}
    </main>
  );
}

export function LayoutFooter(props: LayoutFooterProps) {
  return (
    <footer
      class={`xm-layout-footer shrink-0 bg-white border-t border-[var(--border,#e5e7eb)] px-4 py-2.5 text-xs text-[var(--text-secondary,#6b7280)] ${props.class || ''}`}
      style={typeof props.style === 'object' ? props.style : undefined}
    >
      {props.children}
    </footer>
  );
}

function LayoutRoot(props: LayoutProps) {
  return (
    <section
      class={`xm-layout flex min-w-0 bg-white ${
        props.hasSider ? 'flex-row' : 'flex-col'
      } ${props.class || ''}`}
      style={typeof props.style === 'object' ? props.style : undefined}
    >
      {props.children}
    </section>
  );
}

export const Layout = Object.assign(LayoutRoot, {
  Header: LayoutHeader,
  Aside: LayoutAside,
  Content: LayoutContent,
  Footer: LayoutFooter,
});
