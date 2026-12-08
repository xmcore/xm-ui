import { omit, JSX, merge, Show } from '../utils/solidCompat';
export interface PageContainerProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 页面标题（用于语义标识，避免透传为原生 DOM title 导致鼠标全屏悬浮弹出原生浮条） */
  title?: string

  /** 是否占满整屏高度并限制内容滚动 (适用于通讯录等内置滚动的复杂工具页) */
  fullHeight?: boolean
  
  /** 是否无缝铺满（移除所有外边距与灰色底色，内容整体白底满边） */
  flush?: boolean
  
  /** 内容区是否自带白色圆角卡片包裹 */
  withCard?: boolean
  
  maxWidth?: 'narrow' | 'default' | 'full'
  
  /** 内容区内边距：默认手机左右 px-2，避免和卡片内边距叠成大白边；none 去内边距；compact 更紧 */
  pad?: 'default' | 'none' | 'compact'
}

export function PageContainer(rawProps: PageContainerProps) {
  // Use 'default' as the base max-width for most basic pages, full for dashboards or complex tools
  const props = merge({ maxWidth: 'full', fullHeight: false, withCard: false, pad: 'default' } as const, rawProps)
  
  const rest = omit(props, 'title', 'fullHeight', 'flush', 'withCard', 'maxWidth', 'pad', 'class')

  // full 宽度时不用 mx-auto，避免在 flex/滚动容器里出现左右不对称的「视觉边距」
  const widthClass = () => {
    switch (props.maxWidth) {
      case 'narrow': return 'max-w-4xl w-full mx-auto'
      case 'default': return 'max-w-7xl w-full mx-auto'
      case 'full':
      default: return 'w-full max-w-none'
    }
  }

  // 与 @xmcore/theme 语义变量一致，移动端默认去除生硬底色实现通透纯净
  const containerBg = props.flush ? 'bg-[var(--bg-primary)]' : 'bg-transparent md:bg-[var(--bg-base)]';
  const bodyPadding = props.flush
    ? 'p-0'
    : props.pad === 'none'
      ? 'p-0'
      : props.pad === 'compact'
        ? 'px-2 py-2.5 sm:px-3 sm:py-3 md:px-6 md:py-6'
        : 'px-2 py-3 sm:px-3 sm:py-4 md:px-8 md:pt-3 md:pb-8'

  return (
    <div class={`flex flex-col w-full min-w-0 ${containerBg} ${props.fullHeight ? 'h-full overflow-hidden flex-1' : 'min-h-full'} ${widthClass()}`}>
      {/* 统一规范的内容区 */}
      <div 
        class={`flex-1 ${bodyPadding} ${props.fullHeight ? 'overflow-hidden flex flex-col' : ''} ${props.class || ''}`}
        {...rest}
      >
        <Show 
          when={props.withCard && !props.flush} 
          fallback={props.children}
        >
          <div class={`bg-[var(--bg-card)] rounded-2xl shadow-sm border border-[var(--border-subtle)] ${props.fullHeight ? 'h-full overflow-hidden flex flex-col' : ''}`}>
            {props.children}
          </div>
        </Show>
      </div>
    </div>
  )
}
