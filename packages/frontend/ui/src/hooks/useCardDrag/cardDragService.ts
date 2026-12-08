import { createSignal } from '../../utils/solidCompat';
import { DETACH_DRAG_START_EVENT, DETACH_REVEALED_EVENT } from '../../components/NowPlaying/vinylDetach';
import type { CardDragPayload } from './types';
import { createCardDragGhost, type CardDragGhostController } from './cardDragGhost';

function createSyncedSignal<T>(initial: T) {
  let val = initial;
  const [signal, setSignal] = createSignal<T>(initial, { ownedWrite: true });
  return [
    () => { try { signal(); } catch {} return val; },
    (next: T) => { val = next; try { setSignal(next as any); } catch {} },
  ] as const;
}

// 全局响应式信号与内存缓存状态
const [activeCardDrag, setActiveCardDrag] = createSyncedSignal<CardDragPayload | null>(null);
const [sidebarDropIndex, setSidebarDropIndex] = createSyncedSignal<number | null>(null);
const [isHoveringSidebar, setIsHoveringSidebar] = createSyncedSignal<boolean>(false);
const [justDraggedId, setJustDraggedId] = createSyncedSignal<string | null>(null);

let activeDragCleanup: (() => void) | null = null;

type SidebarDropListener = (card: CardDragPayload, index: number) => void;
const sidebarDropListeners = new Set<SidebarDropListener>();

export const cardDragService = {
  activeCardDrag,
  sidebarDropIndex,
  isHoveringSidebar,
  justDraggedId,
  isDragging: (id: string) => activeCardDrag()?.id === id,
  isJustDragged: (id?: string) => {
    const jd = justDraggedId();
    if (!jd) return false;
    return id ? jd === id : true;
  },

  registerSidebarDropTarget(callback: SidebarDropListener) {
    sidebarDropListeners.add(callback);
    return () => sidebarDropListeners.delete(callback);
  },

  notifySidebarDrop(card: CardDragPayload, index: number) {
    sidebarDropListeners.forEach((cb) => {
      try {
        cb(card, index);
      } catch (err) {
        console.error('[cardDragService] 侧边栏拖拽放置回调异常:', err);
      }
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('xm-card-drop-sidebar', {
          detail: { card, index },
        })
      );
    }
  },

  startCardDrag(
    card: CardDragPayload,
    e: PointerEvent,
    options?: {
      sourceElement?: HTMLElement | null;
      allowSidebarDrop?: boolean;
      onReorderHover?: (targetId: string) => void;
      onDropLocal?: () => void;
      ignoreInteractiveCheck?: boolean;
      immediateActive?: boolean;
    }
  ) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (!options?.ignoreInteractiveCheck && target && target.closest('button, input, textarea, select, a, [role="button"], .interactive-action')) {
      return;
    }

    if (activeDragCleanup) {
      activeDragCleanup();
      activeDragCleanup = null;
    }

    const allowSidebar = options?.allowSidebarDrop === true;
    const startX = e.clientX;
    const startY = e.clientY;
    let isDraggingActive = false;
    let handedToDesktop = false;
    let ghostController: CardDragGhostController | null = null;

    const activateDrag = (currentX: number, currentY: number) => {
      if (isDraggingActive) return;
      isDraggingActive = true;

      const sourceCard =
        options?.sourceElement ||
        (document.querySelector(`[data-card-id="${card.id}"]`) as HTMLElement | null);

      ghostController = createCardDragGhost(card, startX, startY, sourceCard);
      setActiveCardDrag(card);

      try {
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      } catch {}
      ghostController.updatePosition(currentX, currentY);

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('xm-card-drag-start', { detail: { card } })
        );
      }
    };

    if (options?.immediateActive) {
      activateDrag(startX, startY);
    }

    const onGlobalPointerMove = (moveEvt: PointerEvent) => {
      const dist = Math.hypot(moveEvt.clientX - startX, moveEvt.clientY - startY);

      if (!isDraggingActive && dist > 4) {
        activateDrag(moveEvt.clientX, moveEvt.clientY);
      }

      if (isDraggingActive) {
        moveEvt.preventDefault();

        if (ghostController) {
          ghostController.updatePosition(moveEvt.clientX, moveEvt.clientY);
        }
        if (handedToDesktop) return;

        const ghostDom = document.getElementById('xm-card-drag-ghost');
        const elements =
          typeof document.elementsFromPoint === 'function'
            ? document.elementsFromPoint(moveEvt.clientX, moveEvt.clientY)
            : [];

        let sidebarZone: HTMLElement | null = null;
        if (allowSidebar) {
          for (const el of elements) {
            if (el === ghostDom || ghostDom?.contains(el)) continue;
            const zone = el.closest('[data-sidebar-drop-zone="true"], aside, nav') as HTMLElement | null;
            if (zone) {
              sidebarZone = zone;
              break;
            }
          }
        }

        if (sidebarZone) {
          setIsHoveringSidebar(true);
          ghostController?.setMode('menu');

          const menuItems = Array.from(
            sidebarZone.querySelectorAll<HTMLElement>('[data-sidebar-item-index], .sidebar-item-target')
          );

          if (menuItems.length > 0) {
            let targetSlot = menuItems.length;
            const pointerY = moveEvt.clientY;

            for (let i = 0; i < menuItems.length; i++) {
              const itemRect = menuItems[i].getBoundingClientRect();
              const itemMidY = itemRect.top + itemRect.height / 2;

              if (pointerY < itemMidY) {
                targetSlot = i;
                break;
              }
            }

            setSidebarDropIndex(targetSlot);
          } else {
            setSidebarDropIndex(0);
          }
        } else {
          setIsHoveringSidebar(false);
          setSidebarDropIndex(null);
          ghostController?.setMode('card');

          if (options?.onReorderHover) {
            for (const el of elements) {
              if (el === ghostDom || ghostDom?.contains(el)) continue;
              const cardHost = el.closest('[data-card-id]') as HTMLElement | null;
              if (cardHost) {
                const targetId = cardHost.getAttribute('data-card-id');
                if (targetId && targetId !== card.id) {
                  options.onReorderHover(targetId);
                  break;
                }
              }
            }
          }
        }
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onGlobalPointerMove);
      window.removeEventListener('pointerup', onGlobalPointerUp);
      window.removeEventListener('pointerup', onGlobalPointerUp, true);
      window.removeEventListener('pointercancel', onGlobalPointerUp);
      window.removeEventListener('pointercancel', onGlobalPointerUp, true);
      window.removeEventListener('mouseup', onGlobalPointerUp as any);
      window.removeEventListener('mouseup', onGlobalPointerUp as any, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(DETACH_DRAG_START_EVENT, onDetachTakesOver);
      window.removeEventListener(DETACH_REVEALED_EVENT, onDetachRevealed);

      if (ghostController) {
        ghostController.destroy();
        ghostController = null;
      }
      const leftoverGhost = document.getElementById('xm-card-drag-ghost');
      if (leftoverGhost) {
        leftoverGhost.remove();
      }

      try {
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      } catch {}

      setActiveCardDrag(null);
      setSidebarDropIndex(null);
      setIsHoveringSidebar(false);
      activeDragCleanup = null;
    };
    activeDragCleanup = cleanup;
    const onKeyDown = (ke: KeyboardEvent) => {
      if (ke.key === 'Escape' && isDraggingActive) {
        ke.preventDefault();
        options?.onCancel?.();
        cleanup();
      }
    };

    const onGlobalPointerUp = (upEvt: PointerEvent | MouseEvent) => {
      if (handedToDesktop) {
        upEvt.preventDefault();
        setJustDraggedId(card.id);
        setTimeout(() => setJustDraggedId(null), 240);
        window.removeEventListener('pointermove', onGlobalPointerMove);
        window.removeEventListener('pointerup', onGlobalPointerUp, true);
        window.removeEventListener('pointercancel', onGlobalPointerUp, true);
        window.removeEventListener('mouseup', onGlobalPointerUp as any, true);
        return;
      }
      if (isDraggingActive) {
        upEvt.preventDefault();
        upEvt.stopPropagation();

        const dropSlot = allowSidebar ? sidebarDropIndex() : null;
        if (dropSlot !== null) {
          cardDragService.notifySidebarDrop(card, dropSlot);
          options?.onDropToSidebar?.();
        } else {
          options?.onDropLocal?.();
        }

        setJustDraggedId(card.id);
        setTimeout(() => setJustDraggedId(null), 240);

        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('xm-card-drag-end', {
              detail: { card, sidebarDropSlot: dropSlot },
            })
          );
        }
      }

      cleanup();
    };
    window.addEventListener('keydown', onKeyDown);
    const onDetachTakesOver = () => { handedToDesktop = true; };
    const onDetachRevealed = () => { if (handedToDesktop) cleanup(); };
    window.addEventListener(DETACH_DRAG_START_EVENT, onDetachTakesOver);
    window.addEventListener(DETACH_REVEALED_EVENT, onDetachRevealed);
    window.addEventListener('pointermove', onGlobalPointerMove, { passive: false });
    window.addEventListener('pointerup', onGlobalPointerUp);
    window.addEventListener('pointerup', onGlobalPointerUp, true);
    window.addEventListener('pointercancel', onGlobalPointerUp);
    window.addEventListener('pointercancel', onGlobalPointerUp, true);
    window.addEventListener('mouseup', onGlobalPointerUp as any);
    window.addEventListener('mouseup', onGlobalPointerUp as any, true);
  },
};
