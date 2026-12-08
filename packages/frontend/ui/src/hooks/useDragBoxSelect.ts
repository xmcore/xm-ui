/// useDragBoxSelect — 全平台（Win / Mac / Android / Web）统一矩形框选引擎
import { createEffect, createSignal } from '../utils/solidCompat';
import {
  DRAG_BOX_IGNORE_SELECTOR,
  computeHitKeys,
  mergeBoxSelection,
  type BoxDragMode,
  type SelectionRect,
} from './dragBoxSelectGeom';

export type { SelectionRect };

export interface DragBoxSelectOptions<T> {
  container: () => HTMLElement | undefined;
  onSelectionChange: (selectedKeys: T[]) => void;
  selectedKeys: () => T[];
  disabled?: () => boolean;
  /** 可选子项选择器，默认匹配 [data-select-key] 与 [data-grid-item-id] */
  itemSelector?: string;
  /** 键值解析方式：'string' 保留原始字符串（路径等推荐），'auto' 兼容纯数字转 number */
  keyMode?: 'string' | 'auto';
  /** 是否允许从子项内部起框（默认 false，避免抢占点击/双击） */
  allowStartOnItem?: boolean;
  /** 是否启用移动端/触控长按框选（默认 true） */
  touchLongPress?: boolean;
  /** 触控长按激活阈值（毫秒，默认 260） */
  touchHoldMs?: number;
  /** 自动边缘滚动触发距离（px，默认 36，设为 0 关闭） */
  autoScrollEdge?: number;
}

export function createDragBoxSelect<T = string | number>(options: DragBoxSelectOptions<T>) {
  const [isSelecting, setIsSelecting] = createSignal(false);
  const [startPos, setStartPos] = createSignal({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = createSignal({ x: 0, y: 0 });
  const [dragActive, setDragActive] = createSignal(false);

  let hasMoved = false;
  let dragMode: BoxDragMode = 'replace';
  let baseKeys: T[] = [];
  let lastClientX = 0;
  let lastClientY = 0;
  let rafId: number | null = null;
  let touchTimer: ReturnType<typeof setTimeout> | null = null;
  let touchStartClient = { x: 0, y: 0 };
  let activePointerId: number | null = null;

  const selectionRect = (): SelectionRect | null => {
    if (!isSelecting() || !hasMoved) return null;
    const s = startPos();
    const c = currentPos();
    return {
      left: Math.min(s.x, c.x),
      top: Math.min(s.y, c.y),
      width: Math.abs(s.x - c.x),
      height: Math.abs(s.y - c.y),
    };
  };

  function updateCoordsFromClient(clientX: number, clientY: number) {
    const el = options.container();
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(el.scrollWidth, clientX - rect.left + el.scrollLeft));
    const y = Math.max(0, Math.min(el.scrollHeight, clientY - rect.top + el.scrollTop));
    setCurrentPos({ x, y });

    const s = startPos();
    if (!hasMoved && (Math.abs(x - s.x) > 4 || Math.abs(y - s.y) > 4)) {
      hasMoved = true;
    }
    if (hasMoved) {
      const box = selectionRect();
      if (box) {
        const hits = computeHitKeys<T>(el, box, options.itemSelector, options.keyMode);
        options.onSelectionChange(mergeBoxSelection(dragMode, baseKeys, hits));
      }
    }
  }

  function stopAutoScroll() {
    if (rafId != null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function tickAutoScroll() {
    if (!isSelecting() || !hasMoved) {
      stopAutoScroll();
      return;
    }
    const el = options.container();
    const edge = options.autoScrollEdge ?? 36;
    if (!el || edge <= 0) {
      stopAutoScroll();
      return;
    }
    const rect = el.getBoundingClientRect();
    let dx = 0;
    let dy = 0;

    if (lastClientY < rect.top + edge) dy = -Math.ceil(((rect.top + edge - lastClientY) / edge) * 14);
    else if (lastClientY > rect.bottom - edge) dy = Math.ceil(((lastClientY - (rect.bottom - edge)) / edge) * 14);

    if (lastClientX < rect.left + edge) dx = -Math.ceil(((rect.left + edge - lastClientX) / edge) * 12);
    else if (lastClientX > rect.right - edge) dx = Math.ceil(((lastClientX - (rect.right - edge)) / edge) * 12);

    if (dx !== 0 || dy !== 0) {
      const prevTop = el.scrollTop;
      const prevLeft = el.scrollLeft;
      el.scrollTop += dy;
      el.scrollLeft += dx;
      if (el.scrollTop !== prevTop || el.scrollLeft !== prevLeft) {
        updateCoordsFromClient(lastClientX, lastClientY);
      }
    }
    rafId = requestAnimationFrame(tickAutoScroll);
  }

  function canStartAtTarget(target: HTMLElement | null, clientX: number, clientY: number): boolean {
    const el = options.container();
    if (!el || !target) return false;
    const rect = el.getBoundingClientRect();
    if (clientX >= rect.left + el.clientWidth || clientY >= rect.top + el.clientHeight) return false;
    if (target.closest(DRAG_BOX_IGNORE_SELECTOR)) return false;
    if (!options.allowStartOnItem && target.closest(options.itemSelector || '[data-select-key], [data-grid-item-id]')) {
      return false;
    }
    return true;
  }

  function beginSession(clientX: number, clientY: number, shiftKey: boolean, ctrlOrMeta: boolean) {
    const el = options.container();
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft;
    const y = clientY - rect.top + el.scrollTop;

    dragMode = shiftKey ? 'add' : ctrlOrMeta ? 'toggle' : 'replace';
    baseKeys = [...options.selectedKeys()];
    hasMoved = false;
    lastClientX = clientX;
    lastClientY = clientY;
    setStartPos({ x, y });
    setCurrentPos({ x, y });
    setIsSelecting(true);
    setDragActive(true);
  }

  function clearTouchTimer() {
    if (touchTimer != null) {
      clearTimeout(touchTimer);
      touchTimer = null;
    }
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (options.disabled?.()) return;
    if (e.pointerType !== 'touch' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (!canStartAtTarget(target, e.clientX, e.clientY)) return;

    if (e.pointerType === 'touch') {
      if (options.touchLongPress === false) return;
      clearTouchTimer();
      activePointerId = e.pointerId;
      touchStartClient = { x: e.clientX, y: e.clientY };

      const onTouchPreMove = (me: PointerEvent) => {
        if (me.pointerId !== activePointerId) return;
        if (Math.abs(me.clientX - touchStartClient.x) > 8 || Math.abs(me.clientY - touchStartClient.y) > 8) {
          cleanupPreTouch();
        }
      };
      const cleanupPreTouch = () => {
        clearTouchTimer();
        window.removeEventListener('pointermove', onTouchPreMove);
        window.removeEventListener('pointerup', cleanupPreTouch);
        window.removeEventListener('pointercancel', cleanupPreTouch);
      };

      window.addEventListener('pointermove', onTouchPreMove, { passive: true });
      window.addEventListener('pointerup', cleanupPreTouch, { passive: true });
      window.addEventListener('pointercancel', cleanupPreTouch, { passive: true });

      touchTimer = setTimeout(() => {
        cleanupPreTouch();
        try { navigator.vibrate?.(12); } catch { /* ignore */ }
        beginSession(touchStartClient.x, touchStartClient.y, false, false);
        hasMoved = true;
      }, options.touchHoldMs ?? 260);
      return;
    }

    e.preventDefault();
    activePointerId = e.pointerId;
    beginSession(e.clientX, e.clientY, e.shiftKey, e.ctrlKey || e.metaKey);
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (options.disabled?.() || e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (!canStartAtTarget(target, e.clientX, e.clientY)) return;
    e.preventDefault();
    activePointerId = null;
    beginSession(e.clientX, e.clientY, e.shiftKey, e.ctrlKey || e.metaKey);
  };

  createEffect(
    () => dragActive(),
    (active) => {
      if (!active) return;
      const onMove = (e: PointerEvent | MouseEvent) => {
        if ('pointerId' in e && activePointerId != null && e.pointerId !== activePointerId) return;
        if ('pointerType' in e && e.pointerType === 'touch') e.preventDefault?.();
        lastClientX = e.clientX;
        lastClientY = e.clientY;
        updateCoordsFromClient(e.clientX, e.clientY);
        if (hasMoved && rafId == null) rafId = requestAnimationFrame(tickAutoScroll);
      };
      const onUp = (e: PointerEvent | MouseEvent) => {
        if ('pointerId' in e && activePointerId != null && e.pointerId !== activePointerId) return;
        if (!hasMoved) {
          const keys = options.selectedKeys();
          if (!e.shiftKey && !e.metaKey && !e.ctrlKey && keys.length > 0) options.onSelectionChange([]);
        }
        stopAutoScroll();
        setIsSelecting(false);
        setDragActive(false);
        hasMoved = false;
        activePointerId = null;
      };
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      return () => {
        stopAutoScroll();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
    },
  );

  return { isSelecting, selectionRect, handlePointerDown, handleMouseDown };
}
