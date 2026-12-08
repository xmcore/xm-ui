import { createEffect, createSignal, Show, For, type JSX, onSettled } from '../utils/solidCompat';
import { TreeRow } from './TreeRow';

/**
 * TreeView -- 公共树形视图零件 (与 FolderTree 共享 TreeRow 原子层)
 *
 * 1. 零原生 button，使用 TreeRow 统一无障碍与品牌高亮交互；
 * 2. 透传 data-tree-key 锚点，便于连线/星图系统精准测量节点坐标；
 * 3. 支持 selectable / disabled / onlySelectLeaf 精细控制可选层级。
 */

export interface TreeNode {
  /** 唯一标识 */
  key: string;
  /** 显示文本 */
  label: string;
  /** UnoCSS 图标类名或自定义 Logo JSX 零件 */
  icon?: string | JSX.Element;
  /** 右侧辅助徽标（数值或自定义节点） */
  badge?: number | string | JSX.Element;
  /** 子节点 */
  children?: TreeNode[];
  /** 是否默认展开 */
  defaultExpanded?: boolean;
  /** 是否允许选中（默认 true） */
  selectable?: boolean;
  /** 是否禁用点击 */
  disabled?: boolean;
  /** 覆盖层级的品牌高亮色彩常量 */
  color?: string;
  /** 透传底层载荷原始数据对象 */
  raw?: unknown;
}

export interface TreeViewProps {
  /** 树节点数据 */
  nodes: TreeNode[];
  /** 当前选中的 key */
  selectedKey?: string;
  /** 节点点击回调 */
  onSelect?: (key: string, node: TreeNode) => void;
  /** 展开/折叠回调 */
  onExpand?: (key: string, expanded: boolean) => void;
  /** 容器扩展类名 */
  class?: string;
  /** 单层缩进标准像素 */
  indent?: number;
  /** 是否只允许选择叶子节点（非叶子节点点击行时会自动折叠/展开，不触发选中） */
  onlySelectLeaf?: boolean;
  /** 当拖拽文件悬停于该节点之上时触发 */
  onNodeDragOver?: (node: TreeNode, e: DragEvent) => void;
  /** 当拖拽文件离开该节点区域时触发 */
  onNodeDragLeave?: (node: TreeNode, e: DragEvent) => void;
  /** 当拖拽文件释放在该节点区域时进行引流 */
  onNodeDrop?: (node: TreeNode, e: DragEvent) => void;
  /** 是否开启顶级项居中对称排版 */
  centered?: boolean;
  /** 右侧动态附加操作群组插槽 */
  actionRender?: (node: TreeNode) => JSX.Element;
}

export function TreeView(props: TreeViewProps) {
  return (
    <div class={`xm-tree-view flex flex-col gap-0.5 text-sm select-none ${props.class ?? ''}`}>
      <For keyed={false} each={props.nodes}>
        {(node) => (
          <TreeNodeItem
            node={node()}
            depth={0}
            selectedKey={props.selectedKey}
            indent={props.indent ?? 14}
            centered={props.centered}
            onlySelectLeaf={props.onlySelectLeaf}
            onSelect={props.onSelect}
            onExpand={props.onExpand}
            onNodeDragOver={props.onNodeDragOver}
            onNodeDragLeave={props.onNodeDragLeave}
            onNodeDrop={props.onNodeDrop}
            actionRender={props.actionRender}
          />
        )}
      </For>
    </div>
  );
}

function treeContainsKey(node: TreeNode, key: string): boolean {
  if (node.key === key) return true;
  if (!node.children?.length) return false;
  return node.children.some((child) => treeContainsKey(child, key));
}

interface TreeNodeItemProps {
  node: TreeNode;
  depth: number;
  selectedKey?: string;
  indent: number;
  centered?: boolean;
  onlySelectLeaf?: boolean;
  onSelect?: (key: string, node: TreeNode) => void;
  onExpand?: (key: string, expanded: boolean) => void;
  onNodeDragOver?: (node: TreeNode, e: DragEvent) => void;
  onNodeDragLeave?: (node: TreeNode, e: DragEvent) => void;
  onNodeDrop?: (node: TreeNode, e: DragEvent) => void;
  actionRender?: (node: TreeNode) => JSX.Element;
}

function TreeNodeItem(props: TreeNodeItemProps) {
  const hasChildren = () => (props.node.children?.length ?? 0) > 0;
  const shouldExpandForSelection = () => {
    const sk = props.selectedKey;
    if (!sk || !hasChildren()) return false;
    return props.node.children!.some((child) => treeContainsKey(child, sk));
  };
  const [expanded, setExpanded] = createSignal(
    shouldExpandForSelection() || (props.node.defaultExpanded ?? true),
  );
  const isSelected = () =>
    props.selectedKey === props.node.key &&
    props.node.selectable !== false &&
    (!props.onlySelectLeaf || !hasChildren());
  const isCentered = () => Boolean(props.centered && props.depth === 0 && !hasChildren());

  onSettled(() => {
    if (shouldExpandForSelection()) {
      setExpanded(true);
    }
  });

  createEffect(
    () => shouldExpandForSelection(),
    (should) => {
      if (should) setExpanded(true);
    },
  );

  const toggleExpand = () => {
    const next = !expanded();
    setExpanded(next);
    props.onExpand?.(props.node.key, next);
  };

  const handleClick = () => {
    if (props.node.disabled) return;
    if (hasChildren()) {
      toggleExpand();
      if (props.onlySelectLeaf || props.node.selectable === false) {
        return;
      }
    }
    if (props.node.selectable === false) return;
    props.onSelect?.(props.node.key, props.node);
  };

  const handleDragOver = (e: DragEvent) => {
    if (!props.onNodeDrop) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).style.boxShadow = 'inset 0 0 0 1px var(--brand, #1296DB)';
    props.onNodeDragOver?.(props.node, e);
  };

  const handleDragLeave = (e: DragEvent) => {
    if (!props.onNodeDrop) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).style.boxShadow = 'none';
    props.onNodeDragLeave?.(props.node, e);
  };

  const handleDrop = (e: DragEvent) => {
    if (!props.onNodeDrop) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).style.boxShadow = 'none';
    props.onNodeDrop(props.node, e);
  };

  return (
    <div class="xm-tree-node flex flex-col gap-0.5 relative">
      <TreeRow
        nodeKey={props.node.key}
        label={props.node.label}
        depth={props.depth}
        indent={props.indent}
        hasChildren={hasChildren()}
        expanded={expanded()}
        selected={isSelected()}
        disabled={props.node.disabled}
        centered={isCentered()}
        icon={props.node.icon}
        iconColor={props.node.color}
        badge={props.node.badge}
        hasActionSlot={Boolean(props.actionRender)}
        actionSlot={props.actionRender ? props.actionRender(props.node) : undefined}
        onClick={handleClick}
        onToggleExpand={toggleExpand}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      />

      <Show when={hasChildren() && expanded()}>
        <div class="xm-tree-children flex flex-col gap-0.5 relative">
          <div
            class="absolute top-0 bottom-0 w-[1px] bg-[var(--border,#e5e7eb)] pointer-events-none z-1"
            style={{ left: `${15 + props.depth * props.indent}px` }}
          />
          <For keyed={false} each={props.node.children!}>
            {(child) => (
              <TreeNodeItem
                node={child()}
                depth={props.depth + 1}
                selectedKey={props.selectedKey}
                indent={props.indent}
                onlySelectLeaf={props.onlySelectLeaf}
                onSelect={props.onSelect}
                onExpand={props.onExpand}
                onNodeDragOver={props.onNodeDragOver}
                onNodeDragLeave={props.onNodeDragLeave}
                onNodeDrop={props.onNodeDrop}
                actionRender={props.actionRender}
              />
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}
