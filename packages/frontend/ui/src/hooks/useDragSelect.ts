import { createSignal, onSettled, Accessor, Setter, createEffect } from '../utils/solidCompat';
export interface DragSelectResult<T> {
  /** 当前选中的元素列表信号 */
  selected: Accessor<T[]>;
  /** 外部设置选中的 Setter */
  setSelected: Setter<T[]>;
  /** 是否正在处于拖拽选择状态中 */
  isDragging: Accessor<boolean>;
  /** 注册在每个选择子项 PointerDown 事件上的处理器 */
  getItemPointerDownHandler: (id: T) => (e: PointerEvent) => void;
  /** 注册在每个选择子项 PointerEnter 事件上的处理器 */
  getItemPointerEnterHandler: (id: T) => (e: PointerEvent) => void;
  /** 辅助方法：一键全选 */
  selectAll: (allIds: T[]) => void;
  /** 辅助方法：一键清空 */
  clearSelection: () => void;
  /** 辅助方法：一键反选 */
  invertSelection: (allIds: T[]) => void;
}

export function createDragSelect<T = string>(initialSelected: T[] = []): DragSelectResult<T> {
  const [selected, setSelected] = createSignal<T[]>(initialSelected);
  const [isDragging, setIsDragging] = createSignal(false);
  const [dragMode, setDragMode] = createSignal<'select' | 'deselect'>('select');

  // 全局指针抬起重置状态
  const handleGlobalPointerUp = () => {
    setIsDragging(false);
  };

  onSettled(() => {
    window.addEventListener('pointerup', handleGlobalPointerUp);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerUp);
    };
  });

  const getItemPointerDownHandler = (id: T) => (e: PointerEvent) => {
    // 仅响应鼠标主键/触控按下
    if (e.button !== 0) return;
    setIsDragging(true);

    const isCurrentSelected = selected().includes(id);
    const mode = isCurrentSelected ? 'deselect' : 'select';
    setDragMode(mode);

    if (mode === 'select') {
      if (!selected().includes(id)) {
        setSelected([...selected(), id]);
      }
    } else {
      setSelected(selected().filter((x) => x !== id));
    }
  };

  const getItemPointerEnterHandler = (id: T) => (e: PointerEvent) => {
    if (!isDragging()) return;

    if (dragMode() === 'select') {
      if (!selected().includes(id)) {
        setSelected([...selected(), id]);
      }
    } else {
      setSelected(selected().filter((x) => x !== id));
    }
  };

  const selectAll = (allIds: T[]) => setSelected(allIds);
  const clearSelection = () => setSelected([]);
  const invertSelection = (allIds: T[]) => {
    const current = selected();
    setSelected(allIds.filter((id) => !current.includes(id)));
  };

  return {
    selected,
    setSelected,
    isDragging,
    getItemPointerDownHandler,
    getItemPointerEnterHandler,
    selectAll,
    clearSelection,
    invertSelection,
  };
}

export {
  createDragBoxSelect,
  type DragBoxSelectOptions,
  type SelectionRect,
} from './useDragBoxSelect';
