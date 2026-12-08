import { Show, type JSX } from '../utils/solidCompat';
import { Popconfirm } from '../components/Popconfirm';
import { Tooltip } from '../components/Tooltip';

export interface MobileHeaderProps {
  /** 展开左侧菜单抽屉回调 */
  onOpenDrawer?: () => void;
  /** 菜单按钮提示文案 */
  drawerTitle?: string;
  drawerAriaLabel?: string;
  /** 退出登录回调 (若传入则右侧渲染带确认弹窗的电源图标按钮) */
  onLogout?: () => void;
  logoutConfirmTitle?: string;
  logoutOkText?: string;
  logoutCancelText?: string;
  /** 自定义右侧操作区插槽 (若传入则优先替代默认电源按钮) */
  rightSlot?: JSX.Element;
  /** 自定义中间内容插槽 (默认纯净留白) */
  centerSlot?: JSX.Element;
  /** 自定义左侧插槽 (若传入则优先替代默认菜单按钮) */
  leftSlot?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties | string;
}

/**
 * MobileHeader — 全生态移动端视口专属常驻极简顶栏
 *
 * 遵循 docs/standards/shell.md 与大仓设计规范：
 * 1. 极致紧凑轻量 (44px/h-11)，最大化释放垂直内容空间；
 * 2. 默认去除冗余名称与品牌文案，纯净浅色基调；
 * 3. 左侧统一菜单抽屉展开按钮，右侧统一电源退出按钮 (带二次确认 Popconfirm)；
 * 4. 刘海由外壳统一让出。壳外单独使用时才吃 --xm-safe-top。
 */
export function MobileHeader(props: MobileHeaderProps) {
  const safePad = {
    'padding-top': 'var(--xm-page-safe-top, var(--xm-safe-top, env(safe-area-inset-top, 0px)))',
  }
  return (
    <header
      class={`sticky top-0 z-30 w-full bg-[#ffffff] border-b border-[var(--border,#e5e7eb)] shadow-[0_1px_3px_rgba(0,0,0,0.02)] shrink-0 ${props.class || ''}`}
      style={typeof props.style === 'object' && props.style ? { ...safePad, ...props.style } : props.style || safePad}
    >
      <div class="h-11 px-3 flex items-center justify-between gap-2">
        {/* 左侧：菜单栏展开按钮或自定义插槽 */}
        <div class="flex items-center shrink-0">
          <Show when={props.leftSlot} fallback={
            <Show when={props.onOpenDrawer}>
              <button
                type="button"
                onClick={props.onOpenDrawer}
                class="w-8 h-8 rounded-lg bg-[var(--bg-card,#f9fafb)] flex items-center justify-center border border-[var(--border,#e5e7eb)] shadow-xs shrink-0 cursor-pointer hover:bg-[var(--bg-hover,#f3f4f6)] active:scale-95 transition-all text-[var(--text-primary,#111827)]"
                aria-label={props.drawerAriaLabel || '展开菜单栏'}
                title={props.drawerTitle || '展开菜单'}
              >
                <span class="i-carbon-menu text-base" />
              </button>
            </Show>
          }>
            {props.leftSlot}
          </Show>
        </div>

        {/* 中间：默认留白或自定义插槽 */}
        <div class="flex-1 flex items-center justify-center overflow-hidden">
          {props.centerSlot}
        </div>

        {/* 右侧：生态标准退出登录按钮（带 Popconfirm 二次确认）或自定义插槽 */}
        <div class="flex items-center gap-1.5 shrink-0">
          <Show when={props.rightSlot} fallback={
            <Show when={props.onLogout}>
              <Popconfirm
                title={props.logoutConfirmTitle || '确认退出登录？'}
                okText={props.logoutOkText || '确认退出'}
                cancelText={props.logoutCancelText || '取消'}
                okVariant="danger"
                placement="bottomRight"
                onConfirm={() => props.onLogout?.()}
              >
                <Tooltip placement="bottom" content="退出登录">
                  <button
                    type="button"
                    class="w-8 h-8 rounded-lg bg-[var(--bg-card,#f9fafb)] flex items-center justify-center border border-[var(--border,#e5e7eb)] shadow-xs shrink-0 cursor-pointer hover:bg-red-50 hover:text-[#ef4444] hover:border-red-200 active:scale-95 transition-all text-[var(--text-secondary,#6b7280)]"
                    aria-label="退出登录"
                    title="退出登录"
                  >
                    <span class="i-carbon-power text-base" />
                  </button>
                </Tooltip>
              </Popconfirm>
            </Show>
          }>
            {props.rightSlot}
          </Show>
        </div>
      </div>
    </header>
  );
}

export default MobileHeader;
