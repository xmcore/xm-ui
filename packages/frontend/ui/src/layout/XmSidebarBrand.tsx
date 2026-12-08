import { useContext, Show, JSX, createMemo } from '../utils/solidCompat';
import { SidebarContext } from './Sidebar';
export interface XmSidebarBrandProps {
  /** 产品的 Logo 资源，支持 SVG 源码或图片 URL */
  logo?: string;
  /** 当没有 Logo 时，降级展示的单个字符 */
  logoFallbackText?: string;
  /** 产品大标题 */
  title: string;
  /** 点击 Logo 时的回调，通常用于切换折叠状态 */
  onLogoClick?: () => void;
  /** 折叠状态，若不传则从外部 SidebarContext 自动获取 */
  collapsed?: boolean;
  /** 附加样式类 */
  class?: string;
}

export function XmSidebarBrand(props: XmSidebarBrandProps) {
  const context = useContext(SidebarContext);
  const isCollapsed = createMemo(() => props.collapsed ?? context?.collapsed?.() ?? false);
  const fallback = createMemo(() => props.logoFallbackText ?? props.title?.charAt(0) ?? '');
  const isSvg = createMemo(() => Boolean(props.logo?.trim().startsWith('<svg') || props.logo?.trim().includes('<svg')));

  return (
    <div
      class={`flex items-center mb-[16px] mt-[8px] shrink-0 h-[40px] transition-all duration-300 ${
        isCollapsed() ? 'justify-center px-0' : 'px-[16px] gap-[10px]'
      } ${props.class || ''}`}
    >
      <div
        class="w-[32px] h-[32px] rounded-[10px] flex items-center justify-center shrink-0 overflow-hidden shadow-xs bg-[var(--brand-10,rgba(37,99,235,0.1))] border border-[rgba(var(--brand-rgb,37,99,235),0.2)] cursor-pointer"
        onClick={() => props.onLogoClick?.()}
      >
        <Show
          when={props.logo}
          fallback={<span class="text-[var(--brand,#2563eb)] font-bold text-[13px] leading-none">{fallback()}</span>}
        >
          <Show
            when={isSvg()}
            fallback={<img src={props.logo} alt="Logo" class="w-full h-full object-cover" draggable={false} />}
          >
            <div class="w-full h-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-full" innerHTML={props.logo} />
          </Show>
        </Show>
      </div>
      <Show when={!isCollapsed()}>
        <div class="flex-1 min-w-0 flex items-center animate-fade-in">
          <h1 class="m-0 text-[15px] font-[800] text-[var(--text-primary)] tracking-tight truncate leading-snug">
            {props.title}
          </h1>
        </div>
      </Show>
    </div>
  );
}
