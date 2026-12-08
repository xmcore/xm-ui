/**
 * clickOutside - Solid 2.0 元素外部点击关闭指令 / Ref 工厂函数
 *
 * 使用 capture phase 拦截外部点击；通过 el.isConnected 自动解绑，
 * 严禁在 ref 回调作用域中无保护调用 onCleanup（防止 Solid 2.0 CLEANUP_IN_FORBIDDEN_SCOPE 崩溃）。
 */
function bindClickOutside(el: Element, handler: (e: MouseEvent) => void) {
  const onClick = (e: MouseEvent) => {
    if (!el.isConnected) {
      document.removeEventListener('mousedown', onClick, true);
      document.removeEventListener('touchstart', onTouch, true);
      return;
    }
    const target = e.target as Node;
    if (!el.contains(target)) {
      if (target instanceof Element && (target.closest('.xm-popconfirm-popup') || target.closest('[data-xm-ignore-click-outside]'))) {
        return;
      }
      handler(e);
    }
  };

  const onTouch = (e: TouchEvent) => {
    if (!el.isConnected) {
      document.removeEventListener('mousedown', onClick, true);
      document.removeEventListener('touchstart', onTouch, true);
      return;
    }
    const target = e.target as Node;
    if (target && !el.contains(target)) {
      if (target instanceof Element && (target.closest('.xm-popconfirm-popup') || target.closest('[data-xm-ignore-click-outside]'))) {
        return;
      }
      handler(e as unknown as MouseEvent);
    }
  };

  document.addEventListener('mousedown', onClick, true);
  document.addEventListener('touchstart', onTouch, { capture: true, passive: true });
}

export function clickOutside(handlerOrEl: any, accessor?: any): any {
  if (typeof handlerOrEl === 'function' && accessor === undefined) {
    const handler = handlerOrEl;
    return (el: Element) => {
      if (el) {
        bindClickOutside(el, handler);
      }
    };
  }

  if (handlerOrEl && typeof accessor === 'function') {
    const fn = accessor();
    if (typeof fn === 'function') {
      bindClickOutside(handlerOrEl, fn);
    }
  }
}
