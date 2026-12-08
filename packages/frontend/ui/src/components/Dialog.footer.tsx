import { Show, For } from '../utils/solidCompat';
import { Button } from './Button';
import { DialogProps } from './Dialog.types';
import { withBottomSafeArea } from '../utils/safeAreaExpr';

export interface DialogFooterProps {
  props: DialogProps
  isGlass: boolean
  safeClose: () => void
}

export function hasDialogFooter(props: DialogProps, isSheetMode: boolean): boolean {
  return Boolean(
    props.footer ||
      (props.footerActions && props.footerActions.length > 0) ||
      ((props.onOk || props.onConfirm) && (props.okText || props.confirmText)) ||
      (!isSheetMode && (props.cancelText || props.okText || props.confirmText))
  )
}

export function DialogFooter(p: DialogFooterProps) {
  const { props, isGlass, safeClose } = p
  const okVar = () => (props.okVariant ?? props.confirmVariant) || 'primary'
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      class={`xm-dialog-footer shrink-0 w-full box-border flex items-center ${
        props.hideFooterBorder ? 'border-t-0' : 'border-t'
      } ${
        isGlass
          ? 'bg-transparent border-[rgba(255,255,255,0.06)]'
          : 'bg-[var(--bg-elevated)] border-[var(--border)]'
      } ${props.footerClass ? '' : 'py-3.5 px-4 sm:px-6'} ${props.footerClass || ''}`}
      style={{
        'padding-bottom': props.ignoreSafeArea ? undefined : withBottomSafeArea('0.875rem')
      }}
    >
      <div 
        class={`flex items-center gap-3 w-full min-w-0 max-w-full ${
          props.footerAlign === 'center'
            ? 'justify-center'
            : (props.footerAlign === 'left' ? 'justify-start' : 'justify-end')
        }`}
      >
        {props.footer || (props.footerActions && props.footerActions.length > 0) ? (
          <Show when={props.footer} fallback={
            <For keyed={false} each={props.footerActions}>
              {(a) => (
                <Button variant={a().variant || 'ghost'} glass={isGlass} onClick={a().onClick} loading={a().loading} disabled={a().disabled} class={a().class}>
                  {a().text}
                </Button>
              )}
            </For>
          }>
            {props.footer}
          </Show>
        ) : (
          <>
            <Show when={props.cancelText}>
              <Button 
                variant="secondary"
                onClick={safeClose}
                class={`px-4 py-2 text-xs font-semibold text-[var(--text-secondary,#4b5563)] hover:text-[var(--text-primary,#111827)] hover:bg-[var(--bg-hover,#f3f4f6)] border border-[var(--border,#e5e7eb)] rounded-xl transition-all ${props.cancelClass || ''}`}
              >
                {props.cancelText}
              </Button>
            </Show>
            <Show when={props.okText ?? props.confirmText}>
              <Button 
                variant={okVar() as any}
                onClick={() => (props.onOk ?? props.onConfirm)?.()} 
                loading={props.okLoading ?? props.confirmLoading}
                danger={okVar() === 'danger'}
                class={`${
                  props.okClass
                    ? props.okClass
                    : `px-5 py-2 text-xs font-semibold rounded-xl transition-all ${
                        okVar() === 'danger'
                          ? 'bg-red-600 hover:bg-red-700 text-white border-transparent shadow-none'
                          : okVar() === 'ghost' || okVar() === 'secondary'
                          ? ''
                          : 'bg-[var(--brand)] text-white hover:brightness-110 active:brightness-95'
                      }`
                }`}
              >
                {props.okText ?? props.confirmText}
              </Button>
            </Show>
          </>
        )}
      </div>
    </div>
  )
}
