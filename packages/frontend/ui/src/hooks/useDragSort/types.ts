import { Accessor, Setter } from '../../utils/solidCompat';

export type DropPosition = 'before' | 'after';

export interface DragSortOptions<T = string> {
  /** 当前待排序的项目 ID 列表信号或数组 */
  items: Accessor<T[]> | T[];
  /** 可选的本地持久化存储键名（如 'xm_bot4_instance_sort'） */
  storageKey?: string;
  /** 外部顺序变化回调 */
  onOrderChange?: (newOrder: T[], fromIndex: number, toIndex: number) => void;
  /** 自定义获取 item 唯一 ID 的函数，默认假定 item 本身即为 ID */
  getId?: (item: T) => string;
  /** 是否启用实时推挤位移动画（默认为 true） */
  liveDisplacement?: boolean;
  /** 动画过渡持续时间（毫秒，默认 260ms） */
  animationDuration?: number;
}

export interface DragItemProps {
  'data-drag-id': string;
  draggable?: boolean;
  onDragStart?: (e: DragEvent) => void;
  onDragOver: (e: DragEvent) => void;
  onDragEnter: (e: DragEvent) => void;
  onDragLeave: (e: DragEvent) => void;
  onDrop: (e: DragEvent) => void;
  onDragEnd: (e: DragEvent) => void;
  onPointerDown?: (e: PointerEvent) => void;
}

export interface DragHandleProps {
  draggable: boolean;
  onDragStart: (e: DragEvent) => void;
  onDragEnd: (e: DragEvent) => void;
  onPointerDown?: (e: PointerEvent) => void;
  onPointerMove?: (e: PointerEvent) => void;
  onPointerUp?: (e: PointerEvent) => void;
  onPointerCancel?: (e: PointerEvent) => void;
  isJustDragged?: () => boolean;
  style: Record<string, string>;
}

export interface DragSortReturn<T = string> {
  /** 当前排序后的项目列表信号 */
  order: Accessor<T[]>;
  /** 手动设置排序列表 */
  setOrder: Setter<T[]>;
  /** 当前正在拖动的项 ID */
  draggingId: Accessor<string | null>;
  /** 当前悬停的目标项 ID */
  dropTargetId: Accessor<string | null>;
  /** 当前悬停目标的放置前后方位 ('before' | 'after') */
  dropPosition: Accessor<DropPosition>;
  /** 获取应用在卡片容器上的拖拽放置属性 */
  getItemProps: (id: string, index?: number) => DragItemProps;
  /** 获取应用在拖拽手柄上的属性 */
  getHandleProps: (id: string, index?: number) => DragHandleProps;
  /** 将某一项移动到目标序号（1-based，如移动到第 1 位即置顶） */
  moveToPosition: (id: string, targetPosition: number) => void;
  /** 置顶某一项 */
  moveToTop: (id: string) => void;
  /** 置底某一项 */
  moveToBottom: (id: string) => void;
  /** 向前移动一位 */
  moveUp: (id: string) => void;
  /** 向后移动一位 */
  moveDown: (id: string) => void;
  /** 内部重排方法（0-based 索引，可传 isPersist 控制是否立即触发持久化与回调） */
  moveItem: (fromIndex: number, toIndex: number, isPersist?: boolean) => void;
  /** 重置排序（清空持久化缓存并恢复传入的原始列表） */
  resetOrder: () => void;
  /** 辅助判断某一项当前是否处于被拖拽状态 */
  isDragging: (id: string) => boolean;
  /** 辅助判断某一项当前是否处于放置高亮状态 */
  isDropTarget: (id: string) => boolean;
  /** 辅助判断是否刚刚完成拖拽，用于防误触 Click 事件 */
  isJustDragged?: () => boolean;
}
