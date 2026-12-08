import { onCleanup, onSettled } from '../../utils/solidCompat';
import type { PlayerControlBarProps } from './index';

/**
 * 判断事件触发目标是否处于输入、编辑或表单控件中，避免拦截用户的正常打字与光标导航
 */
function isEditingTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName.toLowerCase();
  if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') return true;
  if (target.isContentEditable || target.getAttribute('contenteditable') === 'true') return true;
  if (target.closest('.no-player-shortcuts, [data-no-player-shortcuts="true"]')) return true;
  return false;
}

interface ShortcutHandlerEntry {
  id: symbol;
  getProps: () => PlayerControlBarProps;
}

// 全局播放器快捷键活跃栈 (后挂载者优先，如全屏正在播放弹窗优先于底部吸底栏，天然避免多实例重复响应)
const activeShortcutHandlers: ShortcutHandlerEntry[] = [];
let isGlobalListenerAttached = false;

function handleGlobalPlayerKeyDown(e: KeyboardEvent) {
  if (isEditingTarget(e.target)) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;

  // 倒序寻找栈顶活跃且未显式禁用快捷键的播控实例
  let activeProps: PlayerControlBarProps | null = null;
  for (let i = activeShortcutHandlers.length - 1; i >= 0; i--) {
    const p = activeShortcutHandlers[i].getProps();
    if (p.enableKeyboardShortcuts !== false) {
      activeProps = p;
      break;
    }
  }

  if (!activeProps) return;

  const code = e.code || '';
  const key = e.key || '';

  // 1. 空格键：播放 / 暂停 (严格单次派发，拦截传播杜绝多实例翻转死锁)
  if (code === 'Space' || key === ' ') {
    if (activeProps.onTogglePlay) {
      e.preventDefault();
      e.stopImmediatePropagation();
      activeProps.onTogglePlay();
      window.dispatchEvent(new CustomEvent('xm-player-hotkey', { detail: { action: 'toggle-play' } }));
    }
    return;
  }

  // 2. 左方向键：上一首 (触发回调 + 派发视觉激活事件)
  if (key === 'ArrowLeft' && !e.shiftKey) {
    if (activeProps.onPrev) {
      e.preventDefault();
      e.stopImmediatePropagation();
      activeProps.onPrev();
      window.dispatchEvent(new CustomEvent('xm-player-hotkey', { detail: { action: 'prev' } }));
    }
    return;
  }

  // 3. 右方向键：下一首 (触发回调 + 派发视觉激活事件)
  if (key === 'ArrowRight' && !e.shiftKey) {
    if (activeProps.onNext) {
      e.preventDefault();
      e.stopImmediatePropagation();
      activeProps.onNext();
      window.dispatchEvent(new CustomEvent('xm-player-hotkey', { detail: { action: 'next' } }));
    }
    return;
  }

  // 4. 上方向键：音量增大 (科学黄金步进 5%，自动唤起音量滑条展示)
  if (key === 'ArrowUp' && !e.shiftKey) {
    if (activeProps.onVolumeChange) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const currentVol = activeProps.volume !== undefined ? activeProps.volume : 0.85;
      let nextVol: number;
      if (currentVol <= 1) {
        nextVol = Math.min(1, Math.round((currentVol + 0.05) * 100) / 100);
      } else {
        nextVol = Math.min(100, Math.round(currentVol + 5));
      }
      if (activeProps.isMuted && activeProps.onToggleMute) {
        activeProps.onToggleMute();
      }
      activeProps.onVolumeChange(nextVol);
      window.dispatchEvent(new CustomEvent('xm-player-hotkey-volume', { detail: { action: 'up', volume: nextVol } }));
    }
    return;
  }

  // 5. 下方向键：音量减小 (科学黄金步进 5%，自动唤起音量滑条展示)
  if (key === 'ArrowDown' && !e.shiftKey) {
    if (activeProps.onVolumeChange) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const currentVol = activeProps.volume !== undefined ? activeProps.volume : 0.85;
      let nextVol: number;
      if (currentVol <= 1) {
        nextVol = Math.max(0, Math.round((currentVol - 0.05) * 100) / 100);
      } else {
        nextVol = Math.max(0, Math.round(currentVol - 5));
      }
      activeProps.onVolumeChange(nextVol);
      window.dispatchEvent(new CustomEvent('xm-player-hotkey-volume', { detail: { action: 'down', volume: nextVol } }));
    }
  }
}

/**
 * 全生态通用播放器键盘热键监听 Hook
 * 采用 LIFO 单例事件总线架构，无论界面存在多少个吸底或全屏播控实例，均只由顶层活跃实例处理
 */
export function usePlayerKeyboardShortcuts(props: PlayerControlBarProps) {
  onSettled(() => {
    if (typeof window === 'undefined') return;

    const id = Symbol('player-shortcuts');
    activeShortcutHandlers.push({
      id,
      getProps: () => props,
    });

    if (!isGlobalListenerAttached) {
      window.addEventListener('keydown', handleGlobalPlayerKeyDown, { passive: false });
      isGlobalListenerAttached = true;
    }

    onCleanup(() => {
      const idx = activeShortcutHandlers.findIndex((h) => h.id === id);
      if (idx !== -1) {
        activeShortcutHandlers.splice(idx, 1);
      }
      if (activeShortcutHandlers.length === 0 && isGlobalListenerAttached) {
        window.removeEventListener('keydown', handleGlobalPlayerKeyDown);
        isGlobalListenerAttached = false;
      }
    });
  });
}

/** 仅供单测验证重置 */
export function _resetPlayerKeyboardShortcutsForTest() {
  activeShortcutHandlers.length = 0;
  if (typeof window !== 'undefined' && isGlobalListenerAttached) {
    window.removeEventListener('keydown', handleGlobalPlayerKeyDown);
    isGlobalListenerAttached = false;
  }
}
