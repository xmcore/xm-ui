import { Accessor, Setter } from '../../utils/solidCompat';
import { DropPosition, DragItemProps, DragHandleProps, DragSortOptions } from './types';
import { savePersistedOrder } from './utils';
import { capturePositions, animateDisplacement } from './flip';

export interface DragEventContext<T> {
  order: Accessor<T[]>;
  draggingId: Accessor<string | null>;
  setDraggingId: Setter<string | null>;
  dropTargetId: Accessor<string | null>;
  setDropTargetId: Setter<string | null>;
  dropPosition: Accessor<DropPosition>;
  setDropPosition: Setter<DropPosition>;
  getIdFn: (item: T) => string;
  moveItem: (fromIndex: number, toIndex: number, isPersist?: boolean) => void;
  options: DragSortOptions<T>;
}

export function createDragEventHandlers<T>(ctx: DragEventContext<T>) {
  let justDragged = false;
  let activeDragId: string | null = null;
  let isPointerDragging = false;
  let startX = 0;
  let startY = 0;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let ghostEl: HTMLElement | null = null;
  let lastDisplacementTime = 0;
  let lastTargetId = '';

  // 🌟 兄弟卡片实时挤开与 FLIP 让位动画
  const attemptLiveDisplacement = (currentDragId: string, hoveredTargetId: string) => {
    if (!currentDragId || !hoveredTargetId || currentDragId === hoveredTargetId) return;
    if (ctx.options.liveDisplacement === false) return;

    const now = performance.now();
    if (hoveredTargetId === lastTargetId && now - lastDisplacementTime < 160) return;
    if (now - lastDisplacementTime < 60) return;

    const currentList = ctx.order();
    const fromIndex = currentList.findIndex((it) => ctx.getIdFn(it) === currentDragId);
    const toIndex = currentList.findIndex((it) => ctx.getIdFn(it) === hoveredTargetId);

    if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
      lastDisplacementTime = now;
      lastTargetId = hoveredTargetId;
      ctx.moveItem(fromIndex, toIndex, false);
    }
  };

  // 🌟 结束拖拽，持久化保存与触发兄弟位移完成动画
  const finalizeDrop = () => {
    const prevPositions = capturePositions();
    const finalOrder = ctx.order();
    savePersistedOrder(ctx.options.storageKey, finalOrder.map(ctx.getIdFn));
    ctx.options.onOrderChange?.(finalOrder, 0, 0);
    ctx.setDraggingId(null);
    ctx.setDropTargetId(null);
    lastTargetId = '';
    justDragged = true;

    animateDisplacement(prevPositions, null, {
      duration: ctx.options.animationDuration ?? 260,
    });

    setTimeout(() => {
      justDragged = false;
    }, 200);
  };

  // 🌟 清理全局拖拽样式与悬浮镜像 Ghost
  const cleanupGlobalDragState = () => {
    if (ghostEl) {
      ghostEl.remove();
      ghostEl = null;
    }
    try {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    } catch {}
  };

  // 🌟 全局 Pointer 拖拽与跟随引擎（挂载在 window，确保无论鼠标移动到何处、松开均 100% 响应）
  const startPointerDragSession = (id: string, e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    // 过滤按钮、输入框等交互控件，避免冲突
    if (target && target.closest('button, input, textarea, select, a, [role="button"], .interactive-action')) {
      return;
    }

    activeDragId = id;
    isPointerDragging = false;
    startX = e.clientX;
    startY = e.clientY;

    const onGlobalPointerMove = (moveEvt: PointerEvent) => {
      if (activeDragId !== id) return;

      const dist = Math.hypot(moveEvt.clientX - startX, moveEvt.clientY - startY);

      // 移动超过 4px 阈值，正式激活拖拽态并生成跟随光标的浮动卡片镜像
      if (!isPointerDragging && dist > 4) {
        isPointerDragging = true;
        justDragged = true;
        ctx.setDraggingId(id);

        try {
          document.body.style.cursor = 'grabbing';
          document.body.style.userSelect = 'none';
        } catch {}

        // 查找当前卡片宿主元素并克隆生成浮动镜像
        const sourceCard = document.querySelector(`[data-drag-id="${id}"]`) as HTMLElement | null;
        if (sourceCard) {
          const rect = sourceCard.getBoundingClientRect();
          grabOffsetX = startX - rect.left;
          grabOffsetY = startY - rect.top;

          ghostEl = sourceCard.cloneNode(true) as HTMLElement;
          ghostEl.id = 'xm-drag-sort-ghost';
          ghostEl.style.position = 'fixed';
          ghostEl.style.left = `${moveEvt.clientX - grabOffsetX}px`;
          ghostEl.style.top = `${moveEvt.clientY - grabOffsetY}px`;
          ghostEl.style.width = `${rect.width}px`;
          ghostEl.style.height = `${rect.height}px`;
          ghostEl.style.margin = '0';
          ghostEl.style.pointerEvents = 'none';
          ghostEl.style.zIndex = '999999';
          ghostEl.style.opacity = '0.92';
          ghostEl.style.boxShadow = '0 25px 40px -10px rgba(0, 0, 0, 0.28), 0 12px 20px -6px rgba(0, 0, 0, 0.15)';
          ghostEl.style.transform = 'scale(1.02) rotate(1.2deg)';
          ghostEl.style.transition = 'transform 0.06s ease-out, box-shadow 0.2s ease';
          ghostEl.style.willChange = 'transform, left, top';
          ghostEl.style.backgroundColor = '#ffffff';
          ghostEl.style.border = '2px solid var(--brand, #3b82f6)';
          ghostEl.style.borderRadius = window.getComputedStyle(sourceCard).borderRadius || '1.5rem';

          document.body.appendChild(ghostEl);
        }
      }

      if (isPointerDragging) {
        moveEvt.preventDefault();

        // 更新随鼠标移动的浮动镜像坐标
        if (ghostEl) {
          ghostEl.style.left = `${moveEvt.clientX - grabOffsetX}px`;
          ghostEl.style.top = `${moveEvt.clientY - grabOffsetY}px`;
        }

        // 探测鼠标下方的目标卡片并触发平滑挤开
        const elements = document.elementsFromPoint(moveEvt.clientX, moveEvt.clientY);
        let foundTarget: HTMLElement | null = null;
        for (const el of elements) {
          if (el === ghostEl) continue;
          const card = el.closest('[data-drag-id]') as HTMLElement | null;
          if (card && card.getAttribute('data-drag-id') !== id) {
            foundTarget = card;
            break;
          }
        }

        if (foundTarget) {
          const targetId = foundTarget.getAttribute('data-drag-id');
          if (targetId && targetId !== id) {
            ctx.setDropTargetId(targetId);
            attemptLiveDisplacement(id, targetId);
          }
        } else {
          ctx.setDropTargetId(null);
        }
      }
    };

    const onGlobalPointerUp = (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('pointerup', onGlobalPointerUp, true);
      window.removeEventListener('pointercancel', onGlobalPointerUp, true);

      cleanupGlobalDragState();

      if (isPointerDragging) {
        upEvt.preventDefault();
        upEvt.stopPropagation();
        finalizeDrop();
        isPointerDragging = false;
      }
      activeDragId = null;
    };

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
    window.addEventListener('pointerup', onGlobalPointerUp, true);
    window.addEventListener('pointercancel', onGlobalPointerUp, true);
  };

  const getHandleProps = (id: string): DragHandleProps => ({
    draggable: false,
    onDragStart: (e: DragEvent) => {
      e.preventDefault();
    },
    onDragEnd: () => {
      cleanupGlobalDragState();
    },
    onPointerDown: (e: PointerEvent) => {
      startPointerDragSession(id, e);
    },
    isJustDragged: () => justDragged,
    style: {
      cursor: 'grab',
      'user-select': 'none',
      'touch-action': 'none',
    },
  });

  const getItemProps = (id: string): DragItemProps => ({
    'data-drag-id': id,
    draggable: false,
    onDragStart: (e: DragEvent) => {
      e.preventDefault();
    },
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
    },
    onDragEnter: (e: DragEvent) => {
      e.preventDefault();
    },
    onDragLeave: (e: DragEvent) => {
      e.preventDefault();
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
    },
    onDragEnd: (e: DragEvent) => {
      e.preventDefault();
      cleanupGlobalDragState();
    },
    onPointerDown: (e: PointerEvent) => {
      startPointerDragSession(id, e);
    },
  });

  return { getHandleProps, getItemProps, isJustDragged: () => justDragged };
}
