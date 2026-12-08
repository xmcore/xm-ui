import { createSignal, createMemo, createEffect } from '../../utils/solidCompat';
import { cardDragService } from './cardDragService';
import type { UseCardSortListOptions, UseCardSortListReturn, CardDragPayload, CardDragItemProps, CardDragHandleProps } from './types';
import { capturePositions, animateDisplacement } from '../useDragSort/flip';
import { reorderArray, loadPersistedOrder, savePersistedOrder } from '../useDragSort/utils';

import { VIP_TIER_PRIORITY, getTierPriority, sortItemsByDefaultTier } from './cardSortTierHelpers';
export { VIP_TIER_PRIORITY, getTierPriority, sortItemsByDefaultTier };

export function useCardSortList<T = any>(
  options: UseCardSortListOptions<T>
): UseCardSortListReturn<T> {
  const getIdFn = (item: T): string => {
    if (options.getId) return options.getId(item);
    return (item as any)?.id ? String((item as any).id) : String(item);
  };

  const rawItems = createMemo<T[]>(() => {
    return options.items() || [];
  });

  const computeSortedOrder = (current: T[]): T[] => {
    if (!current || current.length === 0) {
      return [];
    }

    // 1. 先按规范进行初始分级排序：基础 (basic) -> 专业 (pro) -> 旗舰 (flagship) -> 增值 (addon)
    const tierSorted = sortItemsByDefaultTier(current, options.getTier, getIdFn);

    // 2. 检查是否有用户自定义拖拽持久化的排位
    const savedIds = loadPersistedOrder(options.storageKey);
    if (!savedIds || savedIds.length === 0) {
      return tierSorted;
    }

    const itemMap = new Map<string, T>();
    tierSorted.forEach((it) => itemMap.set(getIdFn(it), it));

    const finalSorted: T[] = [];
    savedIds.forEach((id) => {
      const found = itemMap.get(id);
      if (found !== undefined) {
        finalSorted.push(found);
        itemMap.delete(id);
      }
    });

    // 追加未在持久化缓存中的新项
    tierSorted.forEach((it) => {
      if (itemMap.has(getIdFn(it))) {
        finalSorted.push(it);
      }
    });

    return finalSorted;
  };

  const [order, setOrder] = createSignal<T[]>(computeSortedOrder(rawItems()), { ownedWrite: true });

  // 记录底层 rawItems 的原始 ID 序列，仅当底层数据源发生增删变化时重新计算
  let lastProcessedRawIds = (rawItems() || []).map(getIdFn).join(',');

  // 仅当底层 rawItems 数据源发生增删时（如外部加载或过滤）才重新计算排序
  createEffect(
    () => rawItems(),
    (currentRaw) => {
      if (!currentRaw) return;
      const currentRawIds = currentRaw.map(getIdFn).join(',');
      if (currentRawIds !== lastProcessedRawIds) {
        lastProcessedRawIds = currentRawIds;
        const next = computeSortedOrder(currentRaw);
        setOrder(next);
      }
    }
  );

  const moveItem = (fromIndex: number, toIndex: number, isPersist = true) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const current = order();
    if (fromIndex >= current.length || toIndex >= current.length) return;

    const prevPositions = capturePositions();
    const next = reorderArray(current, fromIndex, toIndex);

    if (isPersist) {
      if (options.storageKey) {
        const existingSaved = loadPersistedOrder(options.storageKey);
        if (existingSaved && existingSaved.length > next.length) {
          const currentIds = new Set(next.map(getIdFn));
          const mergedIds: string[] = [];
          let insertIndex = 0;
          for (const savedId of existingSaved) {
            if (currentIds.has(savedId)) {
              if (insertIndex < next.length) {
                mergedIds.push(getIdFn(next[insertIndex++]));
              }
            } else {
              mergedIds.push(savedId);
            }
          }
          while (insertIndex < next.length) {
            mergedIds.push(getIdFn(next[insertIndex++]));
          }
          savePersistedOrder(options.storageKey, mergedIds);
        } else {
          savePersistedOrder(options.storageKey, next.map(getIdFn));
        }
      }
      options.onOrderChange?.(next);
    }

    setOrder(next);

    animateDisplacement(prevPositions, null, {
      duration: 260,
    });
  };

  let lastDisplacementTime = 0;
  let lastTargetId = '';
  let dragSnapshotOrder: T[] | null = null;

  const handleReorderHover = (hoveredTargetId: string) => {
    const active = cardDragService.activeCardDrag();
    if (!active || active.id === hoveredTargetId) return;

    const now = performance.now();
    if (hoveredTargetId === lastTargetId && now - lastDisplacementTime < 160) return;
    if (now - lastDisplacementTime < 60) return;

    const currentList = order();
    const fromIndex = currentList.findIndex((it) => getIdFn(it) === active.id);
    const toIndex = currentList.findIndex((it) => getIdFn(it) === hoveredTargetId);

    if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
      lastDisplacementTime = now;
      lastTargetId = hoveredTargetId;
      moveItem(fromIndex, toIndex, false);
    }
  };

  const handleDropToSidebar = () => {
    // 拖至侧边栏固定为快捷方式时，恢复卡片网格原有顺序，避免被拖拽飞跃过程中的临时交换污染
    if (dragSnapshotOrder) {
      setOrder(dragSnapshotOrder);
      dragSnapshotOrder = null;
    }
    lastTargetId = '';
  };

  const handleCancelDrag = () => {
    if (dragSnapshotOrder) {
      setOrder(dragSnapshotOrder);
      dragSnapshotOrder = null;
    }
    lastTargetId = '';
  };

  const handleDropLocal = () => {
    const finalOrder = order();
    if (options.storageKey) {
      const existingSaved = loadPersistedOrder(options.storageKey);
      if (existingSaved && existingSaved.length > finalOrder.length) {
        const currentIds = new Set(finalOrder.map(getIdFn));
        const mergedIds: string[] = [];
        let insertIndex = 0;
        for (const savedId of existingSaved) {
          if (currentIds.has(savedId)) {
            if (insertIndex < finalOrder.length) {
              mergedIds.push(getIdFn(finalOrder[insertIndex++]));
            }
          } else {
            mergedIds.push(savedId);
          }
        }
        while (insertIndex < finalOrder.length) {
          mergedIds.push(getIdFn(finalOrder[insertIndex++]));
        }
        savePersistedOrder(options.storageKey, mergedIds);
      } else {
        savePersistedOrder(options.storageKey, finalOrder.map(getIdFn));
      }
    }
    options.onOrderChange?.(finalOrder);
    dragSnapshotOrder = null;
    lastTargetId = '';
  };

  const getItemProps = (item: T, _index?: number): CardDragItemProps => {
    const id = getIdFn(item);
    const payload: CardDragPayload = {
      id,
      name: (item as any)?.name || (item as any)?.title || id,
      path: (item as any)?.path,
      icon: (item as any)?.icon,
      vipTier: options.getTier ? options.getTier(item) : (item as any)?.vipTier,
      desc: (item as any)?.desc,
      category: (item as any)?.category,
      extra: item,
    };

    return {
      'data-card-id': id,
      draggable: false,
      onPointerDown: (e: PointerEvent) => {
        dragSnapshotOrder = [...order()];
        const targetEl = (e.currentTarget || e.target) as HTMLElement | null;
        const sourceElement = targetEl?.closest<HTMLElement>('[data-card-id]') || targetEl || null;
        cardDragService.startCardDrag(payload, e, {
          sourceElement,
          allowSidebarDrop: options.allowSidebarDrop ?? false,
          onReorderHover: handleReorderHover,
          onDropLocal: handleDropLocal,
          onDropToSidebar: handleDropToSidebar,
          onCancel: handleCancelDrag,
        });
      },
      onDragStart: (e: DragEvent) => {
        e.preventDefault();
      },
    };
  };

  const getHandleProps = (item: T, _index?: number): CardDragHandleProps => {
    const id = getIdFn(item);
    const payload: CardDragPayload = {
      id,
      name: (item as any)?.name || (item as any)?.title || id,
      path: (item as any)?.path,
      icon: (item as any)?.icon,
      vipTier: options.getTier ? options.getTier(item) : (item as any)?.vipTier,
      desc: (item as any)?.desc,
      category: (item as any)?.category,
      extra: item,
    };

    return {
      draggable: false,
      onPointerDown: (e: PointerEvent) => {
        dragSnapshotOrder = [...order()];
        const targetEl = (e.currentTarget || e.target) as HTMLElement | null;
        const sourceElement = targetEl?.closest<HTMLElement>('[data-card-id]') || targetEl || null;
        cardDragService.startCardDrag(payload, e, {
          sourceElement,
          allowSidebarDrop: options.allowSidebarDrop ?? false,
          onReorderHover: handleReorderHover,
          onDropLocal: handleDropLocal,
          onDropToSidebar: handleDropToSidebar,
          onCancel: handleCancelDrag,
        });
      },
      onDragStart: (e: DragEvent) => {
        e.preventDefault();
      },
      isJustDragged: () => cardDragService.isJustDragged(id),
      style: {
        cursor: 'grab',
        'user-select': 'none',
        'touch-action': 'none',
      },
    };
  };

  const resetOrder = () => {
    if (options.storageKey && typeof localStorage !== 'undefined') {
      localStorage.removeItem(options.storageKey);
    }
    const defaultSorted = sortItemsByDefaultTier(rawItems(), options.getTier, getIdFn);
    setOrder(defaultSorted);
  };

  return {
    sortedItems: order,
    order,
    setOrder,
    moveItem,
    resetOrder,
    getItemProps,
    getHandleProps,
    isDragging: (id: string) => cardDragService.isDragging(id),
    isJustDragged: (id?: string) => cardDragService.isJustDragged(id),
  };
}

export default useCardSortList;
