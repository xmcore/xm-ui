import { createSignal, createMemo, createEffect } from '../../utils/solidCompat';
import { DragSortOptions, DragSortReturn, DropPosition } from './types';
import { reorderArray, loadPersistedOrder, savePersistedOrder } from './utils';
import { capturePositions, animateDisplacement } from './flip';
import { createDragEventHandlers } from './useDragEvents';

export * from './types';
export * from './utils';
export * from './flip';

export function useDragSort<T = string>(options: DragSortOptions<T>): DragSortReturn<T> {
  const getIdFn = (item: T): string => {
    if (options.getId) return options.getId(item);
    return String(item);
  };

  const rawItems = createMemo<T[]>(() => {
    return typeof options.items === 'function' ? (options.items as () => T[])() : options.items;
  });

  const [order, setOrder] = createSignal<T[]>([]);
  const [draggingId, setDraggingId] = createSignal<string | null>(null);
  const [dropTargetId, setDropTargetId] = createSignal<string | null>(null);
  const [dropPosition, setDropPosition] = createSignal<DropPosition>('after');

  createEffect(() => rawItems(), (currentRaw) => {
    if (!currentRaw || currentRaw.length === 0) {
      setOrder([]);
      return;
    }
    const savedIds = loadPersistedOrder(options.storageKey);
    if (!savedIds || savedIds.length === 0) {
      setOrder([...currentRaw]);
      return;
    }
    const itemMap = new Map<string, T>();
    currentRaw.forEach((it) => itemMap.set(getIdFn(it), it));
    const sorted: T[] = [];
    savedIds.forEach((id) => {
      const found = itemMap.get(id);
      if (found !== undefined) {
        sorted.push(found);
        itemMap.delete(id);
      }
    });
    currentRaw.forEach((it) => {
      if (itemMap.has(getIdFn(it))) {
        sorted.push(it);
      }
    });
    setOrder(sorted);
  });

  const moveItem = (fromIndex: number, toIndex: number, isPersist = true) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const current = order();
    if (fromIndex >= current.length || toIndex >= current.length) return;

    // 🌟 FLIP 动画：在 DOM 变动前捕获所有卡片旧坐标
    const prevPositions = capturePositions();

    const next = reorderArray(current, fromIndex, toIndex);
    setOrder(next);

    // 🌟 触发受影响兄弟卡片的平滑推挤滑入动画
    animateDisplacement(prevPositions, null, {
      duration: options.animationDuration ?? 260,
      excludeId: draggingId(),
    });

    if (isPersist) {
      savePersistedOrder(options.storageKey, next.map(getIdFn));
      options.onOrderChange?.(next, fromIndex, toIndex);
    }
  };

  const moveToPosition = (id: string, targetPosition: number) => {
    const current = order();
    const fromIndex = current.findIndex((it) => getIdFn(it) === id);
    if (fromIndex === -1) return;
    const toIndex = Math.max(0, Math.min(current.length - 1, targetPosition - 1));
    moveItem(fromIndex, toIndex);
  };

  const moveUp = (id: string) => {
    const from = order().findIndex((it) => getIdFn(it) === id);
    if (from > 0) moveItem(from, from - 1);
  };

  const moveDown = (id: string) => {
    const from = order().findIndex((it) => getIdFn(it) === id);
    if (from !== -1 && from < order().length - 1) moveItem(from, from + 1);
  };

  const handlers = createDragEventHandlers<T>({
    order, draggingId, setDraggingId, dropTargetId, setDropTargetId,
    dropPosition, setDropPosition, getIdFn, moveItem, options,
  });

  return {
    order, setOrder, draggingId, dropTargetId, dropPosition,
    getItemProps: handlers.getItemProps,
    getHandleProps: handlers.getHandleProps,
    moveToPosition,
    moveToTop: (id) => moveToPosition(id, 1),
    moveToBottom: (id) => moveToPosition(id, order().length),
    moveUp, moveDown, moveItem,
    resetOrder: () => {
      if (options.storageKey && typeof window !== 'undefined') {
        localStorage.removeItem(options.storageKey);
      }
      setOrder([...rawItems()]);
    },
    isDragging: (id: string) => draggingId() === id,
    isDropTarget: (id: string) => dropTargetId() === id,
    isJustDragged: handlers.isJustDragged,
  };
}

export const createDragSort = useDragSort;
export default useDragSort;
