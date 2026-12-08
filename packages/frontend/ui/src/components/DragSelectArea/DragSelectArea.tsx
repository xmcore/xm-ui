/// DragSelectArea — 全平台（Win / Mac / Android / Web）通用矩形框选容器组件
import { Show, type JSX } from '../../utils/solidCompat';
import { createDragBoxSelect } from '../../hooks/useDragBoxSelect';

export interface DragSelectAreaProps<T = string> {
  /** 当前已选中的 key 列表 */
  selectedKeys: T[];
  /** 选中列表变更回调 */
  onSelectionChange: (keys: T[]) => void;
  /** 是否禁用框选 */
  disabled?: boolean;
  /** 可选子项选择器，默认匹配 [data-select-key] 与 [data-grid-item-id] */
  itemSelector?: string;
  /** 键值解析方式，默认 'string' 保留原始字符串 */
  keyMode?: 'string' | 'auto';
  /** 是否允许从子项内部起框（默认 false，防止抢占子项点击） */
  allowStartOnItem?: boolean;
  /** 是否启用触控长按框选（默认 true，不阻塞移动端滑动） */
  touchLongPress?: boolean;
  /** 触控长按触发时长（ms，默认 260） */
  touchHoldMs?: number;
  /** 边缘自动滚动触发距离（px，默认 36，设为 0 关闭） */
  autoScrollEdge?: number;
  /** 透传容器 DOM 引用 */
  ref?: (el: HTMLDivElement | undefined) => void;
  /** 滚动事件透传 */
  onScroll?: (e: Event) => void;
  /** 容器自定义类名 */
  class?: string;
  /** 内部列表/网格内容（子项需标记 data-select-key 或 data-grid-item-id） */
  children: JSX.Element;
}

export function DragSelectArea<T = string>(props: DragSelectAreaProps<T>) {
  let containerRef: HTMLDivElement | undefined;

  const boxSelect = createDragBoxSelect<T>({
    container: () => containerRef,
    selectedKeys: () => props.selectedKeys || [],
    onSelectionChange: (keys) => props.onSelectionChange(keys),
    disabled: () => Boolean(props.disabled),
    itemSelector: props.itemSelector,
    keyMode: props.keyMode ?? 'string',
    allowStartOnItem: props.allowStartOnItem,
    touchLongPress: props.touchLongPress,
    touchHoldMs: props.touchHoldMs,
    autoScrollEdge: props.autoScrollEdge,
  });

  return (
    <div
      ref={(el) => {
        containerRef = el;
        props.ref?.(el);
      }}
      onPointerDown={boxSelect.handlePointerDown}
      onScroll={(e) => props.onScroll?.(e)}
      class={['relative select-none', props.class || ''].filter(Boolean).join(' ')}
    >
      {props.children}
      <Show when={boxSelect.selectionRect()}>
        {(rect) => (
          <div
            aria-hidden="true"
            class="absolute rounded pointer-events-none z-40 border border-[var(--brand,#07c160)] bg-[rgba(var(--brand-rgb,7,193,96),0.12)] shadow-xs"
            style={{
              left: `${rect().left}px`,
              top: `${rect().top}px`,
              width: `${rect().width}px`,
              height: `${rect().height}px`,
            }}
          />
        )}
      </Show>
    </div>
  );
}

export default DragSelectArea;
