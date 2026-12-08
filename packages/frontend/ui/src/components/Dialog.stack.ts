import { XM_Z_INDEX } from '@xmcore/tokens';
/**
 * 全局浮层（Dialog + Drawer）统一动态栈管理器（唯一真相源）
 *
 * 自动为每个打开的 Dialog / Drawer 按真实打开顺序分配递增 z-index，
 * 彻底解决「移动端底部 Drawer 内点击触发 Dialog（如账号密码弹窗/确认框）时被 Drawer 遮挡」的叠层错位问题。
 *
 * 规则：
 *   • 自动模式（Dialog 不传 zIndex/zIndexKey；Drawer 不传 containerZIndex/containerZIndexKey）：
 *       z = modal基值(1000) + 在活跃浮层栈中的插入顺序(0-based)
 *       → 先开 Drawer (1000) → 再开 Dialog (1001) → 再开 Confirm (1002)，严格后开在上
 *   • 手动档位模式（传 zIndexKey / containerZIndexKey）：跳过计数，直接用指定档位
 *   • 逃逸模式（传 zIndex / containerZIndex 裸数值）：跳过计数，直接用裸数值
 */

export const XM_DIALOG_BASE_Z = XM_Z_INDEX.modal; // 1000

const _activeOverlayIds: string[] = [];
let _bodyScrollLockCount = 0;
let _prevBodyOverflow = '';

/** 注册一个浮层（Dialog / Drawer 打开时调用），返回分配到的 z-index */
export function registerDialog(id: string): number {
  if (!_activeOverlayIds.includes(id)) {
    _activeOverlayIds.push(id);
  }
  return XM_DIALOG_BASE_Z + _activeOverlayIds.indexOf(id);
}

/** 注销一个浮层（关闭/卸载时调用） */
export function unregisterDialog(id: string): void {
  const idx = _activeOverlayIds.indexOf(id);
  if (idx !== -1) _activeOverlayIds.splice(idx, 1);
}

/** 判断指定浮层是否处于当前栈顶（用于 Esc 键只关闭最顶层浮层） */
export function isTopOverlay(id: string): boolean {
  return _activeOverlayIds.length > 0 && _activeOverlayIds[_activeOverlayIds.length - 1] === id;
}

/** 引用计数锁定 body 滚动，防止内层浮层关闭时提前解锁外层浮层的滚动锁 */
export function acquireBodyScrollLock(): void {
  if (typeof document === 'undefined') return;
  if (_bodyScrollLockCount === 0) {
    _prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  _bodyScrollLockCount += 1;
}

export function releaseBodyScrollLock(): void {
  if (typeof document === 'undefined' || _bodyScrollLockCount === 0) return;
  _bodyScrollLockCount -= 1;
  if (_bodyScrollLockCount === 0) {
    document.body.style.overflow = _prevBodyOverflow;
  }
}

/** 仅供测试或调试：获取当前活跃浮层数量 */
export function getActiveDialogCount(): number {
  return _activeOverlayIds.length;
}
