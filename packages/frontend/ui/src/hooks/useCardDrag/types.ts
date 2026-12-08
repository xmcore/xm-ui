export type CardVipTier = 'basic' | 'pro' | 'flagship' | 'addon';

export interface CardDragPayload {
  id: string;
  name: string;
  path?: string;
  icon?: string;
  vipTier?: CardVipTier | string;
  category?: string;
  desc?: string;
  extra?: any;
}

export interface CardDragItemProps {
  'data-card-id': string;
  draggable?: boolean;
  onPointerDown?: (e: PointerEvent) => void;
  onDragStart?: (e: DragEvent) => void;
  class?: string;
  style?: Record<string, string>;
}

export interface CardDragHandleProps {
  draggable: boolean;
  onPointerDown: (e: PointerEvent) => void;
  onDragStart: (e: DragEvent) => void;
  isJustDragged?: () => boolean;
  style: Record<string, string>;
}

export interface CardDragReturn {
  getItemProps: (card: CardDragPayload, index?: number) => CardDragItemProps;
  getHandleProps: (card: CardDragPayload, index?: number) => CardDragHandleProps;
  isDragging: (id: string) => boolean;
  isJustDragged: (id?: string) => boolean;
  activeCard: () => CardDragPayload | null;
}

export interface UseCardSortListOptions<T = any> {
  items: () => T[] | undefined;
  storageKey?: string;
  getId?: (item: T) => string;
  getTier?: (item: T) => CardVipTier | string | undefined;
  onOrderChange?: (newOrder: T[]) => void;
  allowSidebarDrop?: boolean;
}

export interface UseCardSortListReturn<T = any> {
  sortedItems: () => T[];
  order: () => T[];
  setOrder: (newOrder: T[]) => void;
  moveItem: (fromIndex: number, toIndex: number) => void;
  resetOrder: () => void;
  getItemProps: (item: T, index?: number) => CardDragItemProps;
  getHandleProps: (item: T, index?: number) => CardDragHandleProps;
  isDragging: (id: string) => boolean;
  isJustDragged: (id?: string) => boolean;
}
