import { xmZVar, type XmZDrawerContainerKey } from '@xmcore/tokens';
import { Show, Portal, createEffect, createSignal, JSX } from '../utils/solidCompat';
import { isTrueMobile } from '@xmcore/utils';
import { useDialogTouchClose } from './Dialog.touch';
import {
  XM_DIALOG_BASE_Z,
  acquireBodyScrollLock,
  isTopOverlay,
  registerDialog,
  releaseBodyScrollLock,
  unregisterDialog,
} from './Dialog.stack';
import { SheetHandleBar } from './SwipeDismissSheet';
import { useGlass } from '../contexts/GlassContext';
import { withBottomSafeArea } from '../utils/safeAreaExpr';
/**
 * Drawer — 侧边抽屉
 */

export interface DrawerProps {
  open: boolean
  onClose: () => void
  title?: JSX.Element
  description?: JSX.Element
  children: JSX.Element
  footer?: JSX.Element
  maskClosable?: boolean
  placement?: 'right' | 'left' | 'bottom' | 'top'
  width?: string
  height?: string
  class?: string
  /** 外层 fixed 容器 class（勿在此写 `z-[999999]` 等；用 `containerZIndexKey`） */
  containerClass?: string
  /** 规范叠档（默认 `drawer`）。须压过多层弹窗时用 `drawerElevated`。 */
  containerZIndexKey?: XmZDrawerContainerKey
  /**
   * 逃逸用外层裸 `z-index`（极少用）。与 `containerZIndexKey` 同时存在时以此为准。
   * 禁止 `XM_Z_INDEX.xxx + N`。
   */
  containerZIndex?: number
  noPadding?: boolean
  /** 是否隐藏头部（移动端 BottomSheet 默认 true，绝禁顶部生硬标题与 ✕） */
  hideHeader?: boolean
  /** 是否隐藏顶部手柄条（默认 false） */
  hideHandleBar?: boolean
  bodyClass?: string
  /** 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端） */
  glass?: boolean
  /** 是否关闭移动端底部安全区自动避让（默认 false） */
  ignoreSafeArea?: boolean
}

export function Drawer(props: DrawerProps) {
  const inheritedGlass = useGlass()
  const isGlass = () => (props.glass !== undefined ? props.glass : inheritedGlass())
  const drawerId = `drawer-${Math.random().toString(36).substring(2, 9)}`
  const useAutoZ = () => props.containerZIndex === undefined && props.containerZIndexKey === undefined
  const [autoZ, setAutoZ] = createSignal<number>(XM_DIALOG_BASE_Z)

  createEffect(
    () => [props.open, useAutoZ()] as const,
    ([open, auto]) => {
      if (!open) return
      if (auto) {
        setAutoZ(registerDialog(drawerId))
      }
      acquireBodyScrollLock()
      const handler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && props.maskClosable === true && (!auto || isTopOverlay(drawerId))) {
          props.onClose()
        }
      }
      window.addEventListener('keydown', handler)
      return () => {
        if (auto) {
          unregisterDialog(drawerId)
          setAutoZ(XM_DIALOG_BASE_Z)
        }
        releaseBodyScrollLock()
        window.removeEventListener('keydown', handler)
      }
    },
  )

  const isMobileEnv = () => typeof window !== 'undefined' && (window.innerWidth < 768 || isTrueMobile())
  const effectivePlacement = () => isMobileEnv() ? 'bottom' : (props.placement || 'right')

  const isLeft = () => effectivePlacement() === 'left'
  const isBottom = () => effectivePlacement() === 'bottom'
  const isTop = () => effectivePlacement() === 'top'
  const isRight = () => !isLeft() && !isBottom() && !isTop()

  const {
    touchOffset,
    isDraggingTouch,
    isClosingAnimation,
    closingDurationMs,
    maskOpacity,
    bindContainer,
    handlePointerStart,
    handlePointerMove,
    handlePointerEnd,
    handlePointerCancel,
  } = useDialogTouchClose({
    isMobile: isBottom,
    safeClose: () => props.onClose()
  })

  return (
    <Portal>
      <Show when={props.open}>
        <div
          class={`fixed inset-0 flex pywebview-no-drag ${props.containerClass || ''}`}
          style={{
            'z-index':
              props.containerZIndex !== undefined
                ? props.containerZIndex
                : props.containerZIndexKey !== undefined
                  ? xmZVar(props.containerZIndexKey)
                  : autoZ(),
          }}
        >
          {/* 遮罩 */}
          <div
            class="absolute inset-0 animate-fade-in pywebview-no-drag transition-opacity duration-200"
            style={{
              'opacity': isBottom() ? maskOpacity() : 1,
              'background-color': 'rgba(0, 0, 0, 0.35)'
            }}
            onClick={(e) => {
              e.stopPropagation()
              if (props.maskClosable !== false) props.onClose()
            }}
            onTouchEnd={(e) => {
              if (props.maskClosable !== false) {
                e.preventDefault()
                e.stopPropagation()
                props.onClose()
              }
            }}
          />
          {/* 抽屉面板 */}
          <div
            ref={bindContainer}
            class={`absolute flex flex-col shadow-2xl pywebview-no-drag ${
              isGlass()
                ? 'text-white border-[rgba(255,255,255,0.16)]'
                : 'bg-[var(--bg-elevated,#ffffff)] border-[var(--border,#e5e7eb)] text-[var(--text-primary)]'
            } ${
              isBottom() && isDraggingTouch() ? 'select-none' : ''
            } ${
              isLeft() ? 'inset-y-0 left-0 border-r' : ''
            } ${isRight() ? 'inset-y-0 right-0 border-l' : ''} ${
              isBottom() ? 'inset-x-0 bottom-0 border-t rounded-t-3xl animate-in slide-in-from-bottom duration-250 ease-out' : ''
            } ${isTop() ? 'inset-x-0 top-0 border-b rounded-b-3xl' : ''} ${props.class || ''}`}
            data-tauri-drag-region="false"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => { if (isBottom()) handlePointerStart(e); }}
            onPointerMove={(e) => { if (isBottom()) handlePointerMove(e); }}
            onPointerUp={(e) => { if (isBottom()) handlePointerEnd(e); }}
            onPointerCancel={(e) => { if (isBottom()) handlePointerCancel(e); }}
            style={{
              ...(isGlass() ? {
                background: 'rgba(15, 18, 28, 0.52)',
                'backdrop-filter': 'saturate(180%) blur(24px)',
                '-webkit-backdrop-filter': 'saturate(180%) blur(24px)',
              } : {}),
              width: (isBottom() || isTop()) ? '100%' : (props.width || '28rem'),
              height: (isBottom() || isTop()) ? (props.height || '50vh') : '100%',
              'max-height': (isBottom() || isTop()) ? (props.height || '85dvh') : 'none',
              ...(isBottom() ? {
                top: 'auto',
                bottom: '0px',
                left: '0px',
                right: '0px',
              } : {}),
              transform: isBottom() ? `translateY(${touchOffset()}px)` : undefined,
              transition: isBottom() ? (
                isClosingAnimation()
                  ? `transform ${closingDurationMs()}ms cubic-bezier(0.22, 1, 0.36, 1)`
                  : 'none'
              ) : undefined
            }}
          >
            {/* 顶部指示条 (抖音底部弹窗的拖拽手柄条，支持触屏与鼠标左键抓取下拉) */}
            <Show when={isBottom() && !props.hideHandleBar}>
              <SheetHandleBar />
            </Show>
            {/* 头部 (遵循生态铁律：显式 hideHeader 或未传 title/description 时绝不渲染多余横线与 ✕) */}
            <Show when={!props.hideHeader && (props.title || props.description)}>
              <div
                class={`flex items-center justify-between border-b ${
                  isBottom() ? 'px-4 py-2.5' : 'px-6 py-5'
                } ${
                  isGlass() ? 'border-[rgba(255,255,255,0.08)]' : 'border-[var(--border,#e5e7eb)]'
                }`}
              >
                <div class={`flex flex-col gap-0.5 flex-1 min-w-0 pr-2 ${isBottom() ? 'items-start text-left' : 'pr-4'}`}>
                  <Show when={props.title}><h2 class="text-base font-600 m-0 w-full truncate">{props.title}</h2></Show>
                  <Show when={props.description}><p class="text-xs text-[var(--text-muted)] m-0 w-full truncate">{props.description}</p></Show>
                </div>
                <Show when={!isBottom()}>
                  <button
                    class="w-7.5 h-7.5 rounded-full flex items-center justify-center hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all shrink-0 cursor-pointer active:scale-95"
                    onClick={() => props.onClose()}
                    aria-label="关闭抽屉"
                  >
                    <span class="i-carbon-close text-lg font-bold" />
                  </button>
                </Show>
              </div>
            </Show>
            {/* 内容 */}
            <div
              class={`flex-1 overflow-y-auto overflow-x-hidden xm-scrollbar ${props.bodyClass || ''} ${props.noPadding ? '' : (isBottom() ? 'px-3 py-2' : 'px-6 py-5')}`}
              style={{
                'padding-bottom': (isBottom() && !props.footer && !props.ignoreSafeArea)
                  ? withBottomSafeArea('0.75rem')
                  : undefined
              }}
            >{props.children}</div>
            {/* 底部 */}
            <Show when={props.footer}>
              <div
                class={`px-6 py-4 border-t flex items-center justify-end gap-3 ${isGlass() ? 'border-[rgba(255,255,255,0.08)]' : 'border-[var(--border,#e5e7eb)]'}`}
                style={{
                  'padding-bottom': (isBottom() && !props.ignoreSafeArea)
                    ? withBottomSafeArea('1rem')
                    : undefined
                }}
              >
                {props.footer}
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </Portal>
  )
}
