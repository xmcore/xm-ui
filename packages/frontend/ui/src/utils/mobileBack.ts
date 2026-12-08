export type MobileBackHandler = () => boolean;
export type GlobalMobileBackRegister = (handler: MobileBackHandler) => () => void;

/**
 * 注册移动端系统返回 / 边缘侧滑拦截器。
 * 优先接入 @xm/shell 挂载的全局返回栈（__XM_PUSH_MOBILE_BACK_HANDLER__），
 * 未挂载时降级监听 xm-mobile-back 自定义事件。
 */
export function registerMobileBack(
  handler: MobileBackHandler,
  customRegister?: (handler: MobileBackHandler) => (() => void) | void,
): () => void {
  if (customRegister) {
    const dispose = customRegister(handler);
    return typeof dispose === 'function' ? dispose : () => {};
  }
  if (typeof window === 'undefined') return () => {};
  const globalReg = (
    window as unknown as { __XM_PUSH_MOBILE_BACK_HANDLER__?: GlobalMobileBackRegister }
  ).__XM_PUSH_MOBILE_BACK_HANDLER__;
  if (typeof globalReg === 'function') {
    return globalReg(handler);
  }
  const onBack = (e: Event) => {
    if (handler()) e.preventDefault();
  };
  window.addEventListener('xm-mobile-back', onBack);
  return () => window.removeEventListener('xm-mobile-back', onBack);
}
