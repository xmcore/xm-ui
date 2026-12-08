import { Show, type JSX } from '../utils/solidCompat';

export interface MobileNavBarProps {
  /** 导航栏标题 */
  title?: string;
  /** 点击返回按钮回调 */
  onBack?: () => void;
  /** 是否展示返回按钮，默认 true */
  showBack?: boolean;
  /** 返回按钮无障碍提示 */
  backAriaLabel?: string;
  /** 右侧自定义操作插槽 */
  rightSlot?: JSX.Element;
  /** 自定义左侧插槽 (优先覆盖默认返回按钮) */
  leftSlot?: JSX.Element;
  /** 标题对齐方式，默认 'center' */
  align?: 'center' | 'left';
  class?: string;
  style?: JSX.CSSProperties | string;
}

/**
 * MobileNavBar — 全生态统一移动端标准子页面导航栏组件
 *
 * 设计特征：
 * 1. 极致标准：纯图标圆润返回按钮，彻底剔除粗笨“返回”文字；
 * 2. 紧凑高度：固定标准 44px (h-11)，最大化节约垂直视口空间；
 * 3. 刘海由外壳统一让出。壳外单独使用时才吃 --xm-safe-top，桌面端该值为 0；
 * 4. 纯净浅色：单一白色背景与细微边框，杜绝 WebView2 实心黑斑。
 */
export function MobileNavBar(props: MobileNavBarProps) {
  const showBackBtn = () => props.showBack !== false && !!props.onBack;
  const safePad = {
    'padding-top': 'var(--xm-page-safe-top, var(--xm-safe-top, var(--xm-safe-top-fallback, env(safe-area-inset-top, 0px))))',
  }

  return (
    <header
      class={`sticky top-0 z-30 w-full bg-[#ffffff] border-b border-[#f1f5f9] shrink-0 select-none ${props.class || ''}`}
      style={typeof props.style === 'object' && props.style ? { ...safePad, ...props.style } : props.style || safePad}
    >
      <div class="h-11 px-3 flex items-center justify-between gap-2 relative">
        {/* 左侧操作区：标准圆形极简微图标返回按钮 */}
        <div class="flex items-center shrink-0 min-w-[32px]">
          <Show when={props.leftSlot} fallback={
            <Show when={showBackBtn()}>
              <button
                type="button"
                onClick={props.onBack}
                class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#f1f5f9] active:bg-[#e2e8f0] active:scale-90 transition-all text-[#0f172a] border-none bg-transparent cursor-pointer p-0"
                aria-label={props.backAriaLabel || '返回上一页'}
                title={props.backAriaLabel || '返回'}
              >
                <span class="i-carbon-chevron-left text-xl text-[#0f172a]" />
              </button>
            </Show>
          }>
            {props.leftSlot}
          </Show>
        </div>

        {/* 中间标题区 */}
        <div class={`flex-1 min-w-0 flex items-center ${props.align === 'left' ? 'justify-start' : 'justify-center text-center'}`}>
          <Show when={props.title}>
            <h2 class="text-sm font-bold text-[#0f172a] truncate max-w-[200px] sm:max-w-[280px] m-0 leading-none">
              {props.title}
            </h2>
          </Show>
        </div>

        {/* 右侧操作区 / 对称占位区 */}
        <div class="flex items-center justify-end shrink-0 min-w-[32px]">
          <Show when={props.rightSlot}>
            {props.rightSlot}
          </Show>
        </div>
      </div>
    </header>
  );
}

export default MobileNavBar;
