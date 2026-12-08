import { cardDragService } from './cardDragService';
import type { CardDragPayload, CardDragReturn, CardDragItemProps, CardDragHandleProps } from './types';

export function useCardDrag(): CardDragReturn {
  const getItemProps = (card: CardDragPayload, index?: number): CardDragItemProps => ({
    'data-card-id': card.id,
    draggable: false,
    onPointerDown: (e: PointerEvent) => {
      cardDragService.startCardDrag(card, e);
    },
    onDragStart: (e: DragEvent) => {
      e.preventDefault();
    },
  });

  const getHandleProps = (card: CardDragPayload, index?: number): CardDragHandleProps => ({
    draggable: false,
    onPointerDown: (e: PointerEvent) => {
      cardDragService.startCardDrag(card, e);
    },
    onDragStart: (e: DragEvent) => {
      e.preventDefault();
    },
    isJustDragged: () => cardDragService.isJustDragged(card.id),
    style: {
      cursor: 'grab',
      'user-select': 'none',
      'touch-action': 'none',
    },
  });

  return {
    getItemProps,
    getHandleProps,
    isDragging: (id: string) => cardDragService.isDragging(id),
    isJustDragged: (id?: string) => cardDragService.isJustDragged(id),
    activeCard: cardDragService.activeCardDrag,
  };
}

export default useCardDrag;
