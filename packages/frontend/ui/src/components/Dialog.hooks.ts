import { onCleanup, createSignal, createEffect } from '../utils/solidCompat';
import { isTrueMobile } from '@xmcore/utils';
import { xmZVar } from '@xmcore/tokens';
import {
  XM_DIALOG_BASE_Z,
  acquireBodyScrollLock,
  isTopOverlay,
  registerDialog,
  releaseBodyScrollLock,
  unregisterDialog,
} from './Dialog.stack';
export function useDialogHooks(
  props: any
) {
  // 1. 响应式移动端/H5检测
  const getInitialMobile = () =>
    typeof window !== 'undefined'
      ? isTrueMobile() || window.innerWidth < 768 || (window.matchMedia && window.matchMedia('(max-width: 768px)').matches)
      : false;
  const [isMobile, setIsMobile] = createSignal(getInitialMobile());

  if (typeof window !== 'undefined') {
    const updateMob = () => setIsMobile(isTrueMobile() || window.innerWidth < 768);
    window.addEventListener('resize', updateMob, { passive: true });
    window.addEventListener('orientationchange', updateMob, { passive: true });
    onCleanup(() => {
      window.removeEventListener('resize', updateMob);
      window.removeEventListener('orientationchange', updateMob);
    });
  }

  // 2. 自动 z-index 注册与层叠
  const dialogId = `dialog-${Math.random().toString(36).substring(2, 9)}`
  const _useAutoZ = () => props.zIndex === undefined && (props.zIndexKey === undefined || props.zIndexKey === 'modal')
  const [_autoZ, _setAutoZ] = createSignal<number>(XM_DIALOG_BASE_Z)

  createEffect(() => [(props.open ?? props.isOpen), _useAutoZ()], ([open, autoZ]) => {
    if (!autoZ) return
    if (open) {
      const z = registerDialog(dialogId)
      _setAutoZ(z)
      return () => {
        unregisterDialog(dialogId)
        _setAutoZ(XM_DIALOG_BASE_Z)
      }
    }
  })

  // 3. Webview 状态跨域同步消息发送
  createEffect(() => [(props.open ?? props.isOpen)], ([open]) => {
    if (typeof window === 'undefined' || window.parent === window) return
    if (open) {
      window.parent.postMessage({
        type: 'xm-dialog-state',
        id: dialogId,
        open: true,
        zIndexKey: props.zIndexKey,
        zIndex: props.zIndex
      }, '*')
      return () => {
        window.parent.postMessage({
          type: 'xm-dialog-state',
          id: dialogId,
          open: false
        }, '*')
      }
    }
  })

  // 4. 关闭动作封装及 Escape 按键轻量退出监听
  const safeClose = () => {
    if (props.onClose) props.onClose()
    if (props.onOpenChange) props.onOpenChange(false)
  }

  createEffect(() => [(props.open ?? props.isOpen)], ([open]) => {
    if (open) {
      acquireBodyScrollLock()
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && props.maskClosable === true && (!_useAutoZ() || isTopOverlay(dialogId))) {
          safeClose()
        }
      }
      window.addEventListener('keydown', handleEsc)
      return () => {
        releaseBodyScrollLock()
        window.removeEventListener('keydown', handleEsc)
      }
    }
  })

  const zIndexVal = () => {
    return props.zIndex !== undefined
      ? props.zIndex
      : (props.zIndexKey !== undefined && props.zIndexKey !== 'modal')
        ? xmZVar(props.zIndexKey)
        : _autoZ()
  }

  return {
    isMobile,
    dialogId,
    safeClose,
    zIndexVal
  }
}
