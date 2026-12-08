/** 全页点击发激光时排除的 UI 控件（侧栏表单等仍由产品层自行 dispatch） */
export function isUiChromePointerTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el?.closest) return false
  if (el.closest('button,input,textarea,select,a,label,[role="button"],[role="switch"],[role="textbox"],[data-detach-toolbar]')) return true
  if (
    el.closest(
      '.standard-app-sidebar,aside.xm-sidebar-container,[data-sidebar-chrome],[data-sidebar-user-widget],.xm-sidebar-footer',
    )
  ) {
    return true
  }
  if (el.closest('.xm-stealth-command-form,.xm-popconfirm-popup,.xm-stealth-command-dock,[data-ui-chrome]')) {
    return true
  }
  if (el.closest('[data-no-artifact-laser]')) return true
  return false
}

/** 侧栏命中区域（全屏 WebGL 铺底时，client 坐标落在侧栏内则不发激光） */
export function isPointerInAppSidebar(clientX: number, clientY: number): boolean {
  if (typeof document === 'undefined') return false
  const el = document.querySelector('.standard-app-sidebar, aside.xm-sidebar-container')
  if (!el) return false
  const r = el.getBoundingClientRect()
  const pad = 4
  return clientX >= r.left - pad && clientX <= r.right + pad && clientY >= r.top - pad && clientY <= r.bottom + pad
}