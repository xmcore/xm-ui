import { createMemo, createEffect, children, Show, For, Portal } from '../utils/solidCompat';
import { useDialogDrag, isTauriEnv } from '../hooks/useDialogDrag';
import { DialogProps, DIALOG_SIZE_WIDTHS } from './Dialog.types';
import {
  useDialogTouchClose, getContainerClass, getDialogClass, resolveDialogSheetMode,
} from './Dialog.touch';
import { useDialogHooks } from './Dialog.hooks';
import { DialogFooter, hasDialogFooter } from './Dialog.footer';
import { SheetHandleBar } from './SwipeDismissSheet';
import { GlassProvider, useGlass } from '../contexts/GlassContext';
import { withBottomSafeArea } from '../utils/safeAreaExpr';

function withGlass(style: Record<string, string | number>, glass: boolean) {
  return !glass ? style : { ...style, background: 'rgba(15, 18, 28, 0.48)', 'backdrop-filter': 'saturate(180%) blur(24px)', '-webkit-backdrop-filter': 'saturate(180%) blur(24px)', 'border-color': 'rgba(255,255,255,0.16)', color: '#ffffff' }
}

export function Dialog(props: DialogProps) {
  const resolvedChildren = children(() => props.children)
  const inheritedGlass = useGlass()
  const isGlass = createMemo(() => !props.solidBg && (props.glass !== undefined ? props.glass : inheritedGlass()))

  const modalMaxWidth = createMemo(() => {
    const raw = props.width ?? props.size
    if (typeof raw === 'string') {
      const s = raw.trim()
      if (DIALOG_SIZE_WIDTHS[s]) return DIALOG_SIZE_WIDTHS[s]
      if (/^\d+$/.test(s)) return `${s}px`
      if (/^(min|max|calc|clamp)\(.*\)$/i.test(s)) return s
      if (/^[\d.]+\s*(px|rem|em|vw|vh|%|ch|vmin|vmax)$/i.test(s)) return s
    }
    if (typeof raw === 'number') return `${raw}px`
    return '32rem'
  })

  const safeClose = () => {
    props.onCancel?.()
    props.onClose?.()
    props.onOpenChange?.(false)
  }

  const isOpen = createMemo(() => props.open ?? props.isOpen ?? false)
  const { isMobile, zIndexVal } = useDialogHooks(props)

  const { offset, localFullScreen, handleHeaderMouseDown } = useDialogDrag({
    open: () => isOpen(), fullScreen: () => props.fullScreen, isMobile, onClose: props.onClose, onOpenChange: props.onOpenChange
  })

  const isFullScreenMode = () => !!(props.fullScreen || localFullScreen())
  // placement=center → 居中卡片；默认 auto 保持「移动底抽屉 / PC 居中」
  const isSheetMode = createMemo(() => resolveDialogSheetMode({
    isMobile: isMobile(), fullScreen: props.fullScreen, localFullScreen: localFullScreen(), placement: props.placement,
  }))
  const showHandleBar = createMemo(() => isSheetMode() && props.showHandleBar !== false)

  const {
    touchOffset, isDraggingTouch, isClosingAnimation, closingDurationMs, maskOpacity,
    bindContainer, handlePointerStart, handlePointerMove, handlePointerEnd, handlePointerCancel,
  } = useDialogTouchClose({ isMobile: () => isSheetMode(), isFullScreen: isFullScreenMode, safeClose })

  const containerClass = createMemo(() => getContainerClass(props.fullScreen, localFullScreen(), isSheetMode()))
  const dialogClass = createMemo(() => getDialogClass(props.fullScreen, localFullScreen(), isSheetMode()))

  const customThemeStyles = createMemo(() => !props.themeColor ? {} : {
    '--brand': props.themeColor, '--product-brand': props.themeColor,
    '--checkbox-checked-bg': props.themeColor, '--checkbox-checked-border': props.themeColor
  })

  const glassOn = () => isGlass() && !isFullScreenMode()

  const dialogStyle = createMemo(() => {
    const base: Record<string, string | number> = {
      '-webkit-app-region': 'no-drag', ...customThemeStyles(),
      ...((typeof props.style === 'object' && props.style) ? (props.style as any) : {})
    }
    if (isFullScreenMode()) {
      return withGlass({
        ...base, 'max-width': '100%', 'width': '100%', 'height': '100%', 'max-height': '100%',
        'min-height': '100%', 'background': 'var(--bg-elevated,#ffffff)', 'border-radius': '0px',
        'box-shadow': 'none', 'transform': 'none'
      }, false)
    }
    const styleObj = (typeof props.style === 'object' && props.style) ? (props.style as any) : {}
    const resolvePropOrStyle = (propVal: any, styleKey: string, styleCamelKey: string, fallback: string) => {
      if (propVal !== undefined && propVal !== null) {
        return typeof propVal === 'number' ? `${propVal}px` : propVal
      }
      if (styleObj[styleKey] !== undefined) return styleObj[styleKey]
      if (styleObj[styleCamelKey] !== undefined) return styleObj[styleCamelKey]
      return fallback
    }

    const finalHeight = resolvePropOrStyle(props.height, 'height', 'height', 'auto')
    const finalMinHeight = resolvePropOrStyle(props.minHeight, 'min-height', 'minHeight', 'unset')
    const finalMaxHeight = resolvePropOrStyle(props.maxHeight, 'max-height', 'maxHeight', '90vh')

    if (isSheetMode()) {
      return withGlass({
        ...base, 'background': 'var(--bg-elevated,#ffffff)', 'border-color': 'var(--border,#e2e8f0)',
        'box-shadow': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        'max-width': '100%', 'width': '100%', 'height': finalHeight, 'min-height': finalMinHeight !== 'unset' ? finalMinHeight : (finalHeight !== 'auto' ? finalHeight : 'auto'),
        'max-height': finalMaxHeight !== '90vh' ? finalMaxHeight : '85dvh', 'transform': `translateY(${touchOffset()}px)`,
        'transition': isClosingAnimation()
          ? `transform ${closingDurationMs()}ms cubic-bezier(0.22, 1, 0.36, 1)` : 'none'
      }, glassOn())
    }
    return withGlass({
      ...base, 'width': modalMaxWidth(), 'max-width': `min(96vw, ${modalMaxWidth()})`,
      'height': finalHeight, 'min-height': finalMinHeight, 'max-height': finalMaxHeight,
      'background': 'var(--bg-elevated,#ffffff)', 'box-shadow': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      'transform': `translate(${offset().x}px, ${offset().y}px)`, 'transition': 'none'
    }, glassOn())
  })

  const glassActionCls = () => (isGlass()
    ? 'text-[rgba(255,255,255,0.75)] hover:text-white hover:bg-[rgba(255,255,255,0.12)]'
    : 'hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]')
  return (
    <GlassProvider glass={isGlass()}>
      <Show when={isOpen()}>
        <Portal>
          <div
          role="dialog"
          aria-modal="true"
          class={`fixed inset-0 flex pywebview-no-drag ${containerClass()}`}
          data-tauri-drag-region="false"
          style={{ 'z-index': zIndexVal(), '-webkit-app-region': 'no-drag' }}
        >
          <div
            class="fixed inset-0 animate-fade-in xm-dialog-mask transition-opacity duration-200"
            data-tauri-drag-region="false"
            style={{
              'opacity': maskOpacity(),
              'background-color': props.maskVariant === 'transparent' ? 'transparent' : props.maskVariant === 'light' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.35)'
            }}
            onClick={(e) => {
              e.stopPropagation()
              const maskClosableVal = props.maskClosable !== undefined ? props.maskClosable : (props as any).closeOnOverlayClick
              if (maskClosableVal !== false) safeClose()
            }}
            onTouchEnd={(e) => {
              const maskClosableVal = props.maskClosable !== undefined ? props.maskClosable : (props as any).closeOnOverlayClick
              if (maskClosableVal !== false) {
                e.preventDefault()
                e.stopPropagation()
                safeClose()
              }
            }}
          />
          <div
            ref={bindContainer}
            class={`xm-dialog-card relative z-10 w-full overflow-hidden shadow-2xl flex flex-col pywebview-no-drag text-[var(--text-primary)] ${dialogClass()} ${isDraggingTouch() ? 'select-none' : ''} ${props.class || ''} ${
              isFullScreenMode()
                ? 'border-0 bg-[var(--bg-elevated,#ffffff)]'
                : glassOn()
                  ? 'border border-[rgba(255,255,255,0.1)] bg-transparent text-white'
                  : (!isSheetMode() ? 'border border-[var(--border,#e2e8f0)] bg-[var(--bg-elevated,#ffffff)]' : '')
            }`}
            data-tauri-drag-region="false"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={handlePointerStart}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerCancel}
            style={dialogStyle()}
          >
            <Show when={showHandleBar()}>
              <SheetHandleBar />
            </Show>

            <Show when={!props.hideHeader}>
              <div 
                {...props.headerProps}
                data-tauri-drag-region={(!props.disableDrag && isTauriEnv() && !isSheetMode() && typeof window !== 'undefined' && window === window.parent) ? 'deep' : undefined}
                class={`xm-dialog-header relative flex items-center justify-between shrink-0 ${isSheetMode() ? 'px-4 py-3 border-b-0' : 'px-6 py-4 border-b'} ${!isSheetMode() ? (isGlass() ? 'border-[rgba(255,255,255,0.06)]' : 'border-[var(--border,#e5e7eb)]') : ''} ${props.headerProps?.class || ''}`}
                style={{
                  'background': (isSheetMode() || isGlass()) ? 'transparent' : 'var(--bg-elevated,#fff)',
                  'cursor': (props.fullScreen || localFullScreen() || isSheetMode()) || props.disableDrag ? undefined : 'move',
                  'padding-top': isSheetMode() && (props.fullScreen || localFullScreen()) ? 'max(env(safe-area-inset-top, 40px), 40px)' : undefined,
                }}
                onMouseDown={(e) => {
                  const t = e.target as HTMLElement
                  if (t.closest('[data-xm-dialog-selectable]')) return
                  if (props.disableDrag) {
                    e.preventDefault()
                    e.stopPropagation()
                    return
                  }
                  handleHeaderMouseDown(e)
                }}
              >
                <div 
                  class={`flex flex-col gap-0.5 min-w-0 pr-2 sm:pr-3 ${
                    (props.headerCenter || (props as any).centerSlot) ? 'shrink-0' : 'flex-1'
                  } ${isSheetMode() && !(props.fullScreen || localFullScreen()) ? 'items-center text-center pr-0 w-full' : ''}`}
                >
                  <div class={`flex items-center gap-2 min-w-0 ${isSheetMode() && !(props.fullScreen || localFullScreen()) ? 'justify-center w-full' : ''}`}>
                    <Show when={props.onBack && !isSheetMode()}>
                      <button
                        onClick={props.onBack}
                        style={{ '-webkit-app-region': 'no-drag' }}
                        class={`flex items-center justify-center rounded-full transition-colors shrink-0 select-none ${glassActionCls()} ${
                          isSheetMode() ? 'w-6.5 h-6.5' : ((props.fullScreen || localFullScreen()) ? 'w-8 h-8' : 'w-7 h-7')
                        }`}
                      >
                        <span class={`i-carbon-arrow-left ${!isSheetMode() ? 'text-lg' : 'text-base'}`} />
                      </button>
                    </Show>
                    <Show when={props.title}>
                      <h2 
                        data-xm-dialog-selectable
                        data-tauri-drag-region="false"
                        class={`xm-dialog-title font-600 m-0 leading-tight truncate min-w-0 select-text cursor-text ${
                          isGlass() ? 'text-white' : 'text-[var(--text-primary)]'
                        } ${
                          isSheetMode() ? 'text-sm' : ((props.fullScreen || localFullScreen()) ? 'text-lg' : 'text-base')
                        } ${props.titleClass || ''}`}
                        style={{
                          '-webkit-app-region': 'no-drag',
                          'user-select': 'text',
                          ...((typeof props.titleStyle === 'object' && props.titleStyle) ? (props.titleStyle as any) : {}),
                        }}
                        title={typeof props.title === 'string' ? props.title : undefined}
                      >
                        {props.title}
                      </h2>
                    </Show>
                  </div>
                  <Show when={props.description}>
                    <p 
                      data-xm-dialog-selectable
                      data-tauri-drag-region="false"
                      class={`xm-dialog-description m-0 select-text cursor-text ${
                        isGlass() ? 'text-[rgba(255,255,255,0.72)]' : 'text-[var(--text-muted)]'
                      } ${!isSheetMode() ? 'text-sm' : 'text-[12px]'} ${props.descriptionClass || ''}`}
                      style={{ '-webkit-app-region': 'no-drag', 'user-select': 'text' }}
                    >
                      {props.description}
                    </p>
                  </Show>
                </div>

                <Show when={(props.headerCenter || (props as any).centerSlot) && (!isSheetMode() || props.fullScreen || localFullScreen())}>
                  <div class="flex-1 min-w-0 flex items-center justify-center px-2 sm:px-4" data-tauri-drag-region="false" style={{ '-webkit-app-region': 'no-drag' }}>
                    {props.headerCenter || (props as any).centerSlot}
                  </div>
                </Show>

                <Show when={Boolean((props.headerActions && props.headerActions.length > 0) || props.headerExtra || (props.closable !== undefined ? props.closable : !isMobile()))}>
                  <div class="flex items-center gap-1.5 sm:gap-2 shrink-0" data-tauri-drag-region="false" style={{ '-webkit-app-region': 'no-drag' }}>
                    <Show when={props.headerExtra}>
                      <div style={{ '-webkit-app-region': 'no-drag' }}>
                        {props.headerExtra}
                      </div>
                    </Show>
                    <Show when={props.headerActions && props.headerActions.length > 0}>
                      <For keyed={false} each={props.headerActions}>
                        {(action) => (
                          <button
                            type="button"
                            class={`rounded-full flex items-center justify-center transition-all duration-200 w-8 h-8 hover:scale-110 active:scale-90 disabled:opacity-50 disabled:pointer-events-none outline-none border-0 bg-transparent cursor-pointer ${glassActionCls()} ${action().class || ''}`}
                            style={{ '-webkit-app-region': 'no-drag' }}
                            title={action().title || action().tooltip}
                            disabled={action().disabled || action().loading}
                            onClick={() => action().onClick()}
                          >
                            <span class={`${action().loading ? 'i-carbon-progress-bar-round animate-spin text-[var(--brand,#3b82f6)]' : action().icon} text-base`} />
                          </button>
                        )}
                      </For>
                    </Show>
                    <Show when={props.closable !== undefined ? props.closable : !isMobile()}>
                      <button
                        class={`rounded-full flex items-center justify-center transition-all duration-200 w-8 h-8 hover:scale-110 active:scale-90 outline-none border-0 bg-transparent cursor-pointer ${glassActionCls()}`}
                        style={{ '-webkit-app-region': 'no-drag' }}
                        onClick={safeClose}
                        aria-label="关闭"
                      >
                        <span class="i-carbon-close text-lg font-bold" />
                      </button>
                    </Show>
                  </div>
                </Show>
              </div>
            </Show>
            <div class="flex min-h-0 flex-1 flex-col overflow-hidden w-full">
              <div
                class={props.contentClass !== undefined ? props.contentClass : `min-h-0 flex-1 overflow-y-auto overflow-x-hidden ${isSheetMode() ? 'px-3.5 py-2.5' : 'px-6 py-5'} xm-scrollbar overscroll-contain`}
                style={{ 'padding-bottom': (!props.ignoreSafeArea && (isSheetMode() || isFullScreenMode()) && !hasDialogFooter(props, isSheetMode())) ? withBottomSafeArea('0.75rem') : undefined }}
              >{resolvedChildren()}</div>
            </div>
            <Show when={hasDialogFooter(props, isSheetMode())}><DialogFooter props={props} isGlass={isGlass()} safeClose={safeClose} /></Show>
          </div>
        </div>
      </Portal>
      </Show>
    </GlassProvider>
  )
}
