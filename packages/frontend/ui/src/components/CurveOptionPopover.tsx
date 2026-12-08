/**
 * CurveOptionPopover.tsx — 流光线条选项弹窗通用数据驱动组件
 * PC 端采用 Popover 浮层与流光线条按钮 (CurveButton)，移动端自动切换为全生态标准 Dialog 弹窗
 * 移动端采用一排 3 个自适应卡片网格，hideHeader 隐藏生硬头部与关闭按钮，点击遮罩关闭。
 * 遵循 SolidJS 2.0 规范、300 行死锁红线与大仓生态零件规范。
 */
import { createSignal, createMemo, For, Show, type JSX } from '../utils/solidCompat'
import { Popover } from './Popover'
import { CurveButton } from './CurveButton'
import { Dialog } from './Dialog'
import { useGlass } from '../contexts/GlassContext'

export interface CurveOptionItem<T = string> {
  value: T
  label: string
  icon?: string
  sub?: string
  tag?: string
  colors?: string[]
  disabled?: boolean
}

export interface CurveOptionPopoverProps<T = string> {
  options: ReadonlyArray<CurveOptionItem<T>>
  value?: T
  onChange?: (val: T) => void
  children: JSX.Element
  open?: boolean
  onOpenChange?: (open: boolean) => void
  colors?: string[]
  columns?: number
  isMobile?: boolean
  compact?: boolean
  width?: string
  maxHeight?: string
  headerSlot?: JSX.Element
  footerSlot?: JSX.Element
  itemRender?: (item: CurveOptionItem<T>, isSelected: () => boolean, onItemClick: () => void) => JSX.Element
  /** 点击选项后是否自动关闭，默认 true。设为 false 时由调用方业务逻辑决定是否关闭 */
  closeOnChange?: boolean
}

export function CurveOptionPopover<T = string>(props: CurveOptionPopoverProps<T>) {
  const [internalOpen, setInternalOpen] = createSignal(false)
  const isOpen = () => (props.open !== undefined ? props.open : internalOpen())
  const setIsOpen = (val: boolean) => {
    if (props.open === undefined) {
      setInternalOpen(val)
    }
    props.onOpenChange?.(val)
  }

  // 区分主窗口与桌面歌词小窗口（对齐 CoverSettings 标杆自适应规范）
  const isSlave = () =>
    Boolean(
      props.compact ||
        (typeof window !== 'undefined' &&
          (window.location.search.includes('window=desktop-lyric') ||
            window.location.search.includes('embed=playerbar') ||
            (window as any).__XM_WINDOW_TYPE__ === 'desktop-lyric' ||
            window.innerHeight < 220))
    )

  const [winWidth, setWinWidth] = createSignal(typeof window !== 'undefined' ? window.innerWidth : 1024)
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', () => setWinWidth(window.innerWidth))
  }

  // 仅在非桌面歌词挂件下，精准判定移动端自适应模式（props.isMobile 或宽度 < 768px）
  const isMobileMode = () => !isSlave() && (Boolean(props.isMobile) || winWidth() < 768)

  const isMobileScreen = () => typeof window !== 'undefined' && window.innerWidth < 640
  const isCompact = () => isSlave() || isMobileScreen() || !!props.isMobile
  const cols = () => {
    if (isSlave()) return 2
    if (isCompact()) {
      if (typeof window !== 'undefined' && window.innerWidth < 350) return 2
      return 3
    }
    return props.columns || 3
  }

  const defaultWidth = () => {
    if (props.width) return props.width
    if (isCompact()) return 'min(420px, calc(100vw - 16px))'
    const c = cols()
    const calculatedWidth = c * 180 + (c - 1) * 12 + 28
    return `min(${calculatedWidth}px, calc(100vw - 32px))`
  }

  // 🌟 PC 桌面端：经典流光线条列表渲染
  const renderDesktopContent = (onItemClick: () => void) => {
    const compact = isCompact()
    const slave = isSlave()
    const curCols = cols()

    return (
      <div
        class={`curve-option-popover-container select-none ${slave ? '' : 'action-list-multi-col'} ${compact ? 'is-compact-popover' : ''}`}
        style={{
          '--popover-theme-color': props.colors?.[0] || 'var(--brand, var(--brand-primary))',
          width: defaultWidth(),
          'max-height': props.maxHeight || (slave ? 'min(240px, calc(100vh - 16px))' : 'none'),
          padding: compact ? '6px 8px' : '12px 14px',
          overflow: slave ? 'auto' : 'visible',
          display: 'flex',
          'flex-direction': 'column',
          gap: compact ? '4px' : '8px',
          'box-sizing': 'border-box',
        }}
      >
        <Show when={props.headerSlot}>
          <div class="pb-2 mb-1">
            {props.headerSlot}
          </div>
        </Show>

        <div
          class="curve-option-grid"
          style={{
            display: 'grid',
            'grid-template-columns': compact
              ? `repeat(${curCols}, minmax(0, 1fr))`
              : `repeat(${curCols}, 180px)`,
            'justify-content': 'center',
            gap: compact ? '2px 4px' : '8px 12px',
            width: '100%',
            overflow: slave ? 'auto' : 'visible',
          }}
        >
          <For keyed={false} each={props.options}>
            {(item, index) => {
              const isSelected = createMemo(() => props.value === item().value)
              const handleClick = () => {
                if (item().disabled) return
                props.onChange?.(item().value)
                if (props.closeOnChange !== false) {
                  onItemClick()
                }
              }

              if (props.itemRender) {
                return props.itemRender(item, isSelected, handleClick)
              }

              return (
                <CurveButton
                  noShift={true}
                  delay={(index % curCols) * 0.06 + Math.floor(index / curCols) * 0.03}
                  active={isSelected()}
                  colors={item().colors || props.colors || ['var(--brand)', 'rgba(var(--brand-rgb), 0.65)']}
                  btnWidth="100%"
                  isMobile={compact}
                  onClick={handleClick}
                >
                  <div class={`flex items-center w-full min-w-0 ${compact ? 'px-0.5' : 'px-1'}`}>
                    <div class={`flex items-center min-w-0 flex-1 ${compact ? 'gap-1' : 'gap-2'}`}>
                      <Show when={item().icon}>
                        <span class={`${item().icon} shrink-0 ${compact ? 'text-[11px]' : 'text-base'}`} />
                      </Show>
                      <span
                        class={`truncate font-semibold tracking-wide ${compact ? 'text-[10px] leading-tight' : 'text-xs'}`}
                        title={item().label}
                      >
                        {item().label}
                      </span>
                    </div>
                  </div>
                </CurveButton>
              )
            }}
          </For>
        </div>

        <Show when={props.footerSlot}>
          <div class="pt-2 mt-1">
            {props.footerSlot}
          </div>
        </Show>
      </div>
    )
  }

  // 🌟 移动端：标准 Dialog 弹窗内部一排 3 个卡片网格渲染
  const isGlass = useGlass()
  const renderMobileContent = (onItemClick: () => void) => {
    return (
      <div class="curve-option-mobile-dialog flex flex-col gap-2.5 select-none w-full max-h-[70vh] overflow-y-auto px-0.5 pb-0.5">
        <Show when={props.headerSlot}>
          <div class="w-full pb-1">
            {props.headerSlot}
          </div>
        </Show>

        <div class="grid grid-cols-3 gap-2 sm:gap-2.5 w-full">
          <For keyed={false} each={props.options}>
            {(item) => {
              const isSelected = createMemo(() => props.value === item().value)
              const handleClick = () => {
                if (item().disabled) return
                props.onChange?.(item().value)
                if (props.closeOnChange !== false) {
                  onItemClick()
                }
              }

              if (props.itemRender) {
                return props.itemRender(item, isSelected, handleClick)
              }

              return (
                <button
                  type="button"
                  onClick={handleClick}
                  class={`flex flex-col items-center justify-center p-2 rounded-xl transition-all cursor-pointer select-none border text-center ${
                    isGlass()
                      ? (isSelected()
                          ? 'bg-[rgba(var(--brand-rgb),0.28)] border-[rgba(var(--brand-rgb),0.85)] text-white shadow-sm scale-[1.02]'
                          : 'bg-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.14)] active:scale-95 border-[rgba(255,255,255,0.14)] text-[rgba(255,255,255,0.9)]')
                      : (isSelected()
                          ? 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.6)] text-[var(--brand)] shadow-xs scale-[1.02]'
                          : 'bg-[#ffffff] hover:bg-[#f9fafb] active:scale-95 border-[#e5e7eb] text-[#374151]')
                  }`}
                  style={{
                    'min-height': '66px',
                  }}
                >
                  <Show when={item().icon}>
                    <span
                      class={`${item().icon} text-xl mb-1 shrink-0 ${
                        isGlass()
                          ? (isSelected() ? 'text-white scale-110' : 'text-[rgba(255,255,255,0.72)]')
                          : (isSelected() ? 'text-[var(--brand)] scale-110' : 'text-[#6b7280]')
                      } transition-transform`}
                    />
                  </Show>
                  <span
                    class="text-[11px] font-medium leading-tight truncate w-full text-center tracking-tight"
                    title={item().label}
                  >
                    {item().label}
                  </span>
                </button>
              )
            }}
          </For>
        </div>

        <Show when={props.footerSlot}>
          <div class="w-full pt-1">
            {props.footerSlot}
          </div>
        </Show>
      </div>
    )
  }

  return (
    <Show
      when={isMobileMode()}
      fallback={
        <Popover
          trigger="click"
          placement="top"
          showArrow={false}
          plain={true}
          open={isOpen()}
          onOpenChange={setIsOpen}
          noPadding={true}
          content={renderDesktopContent(() => setIsOpen(false))}
        >
          {props.children}
        </Popover>
      }
    >
      <span onClick={() => setIsOpen(true)} class="inline-flex cursor-pointer">
        {props.children}
      </span>
      <Dialog
        open={isOpen()}
        onClose={() => setIsOpen(false)}
        onOpenChange={setIsOpen}
        hideHeader={true}
        width="min(460px, 92vw)"
      >
        {renderMobileContent(() => setIsOpen(false))}
      </Dialog>
    </Show>
  )
}
