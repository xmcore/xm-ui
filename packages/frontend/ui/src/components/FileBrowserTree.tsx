import { Show, type JSX } from '../utils/solidCompat';
import { TreeView, type TreeNode } from './TreeView';
import { Popconfirm } from './Popconfirm';

export interface FileBrowserTreeNode {
  key: string;
  label: string;
  icon?: string | JSX.Element;
  color?: string;
  /** 文件数量 */
  fileCount?: number;
  /** 字节总大小 */
  totalBytes?: number;
  /** 自定义徽标内容（优先于内置 fileCount/totalBytes 计算） */
  badge?: number | string | JSX.Element;
  children?: FileBrowserTreeNode[];
  defaultExpanded?: boolean;
  /** 是否允许新建子文件夹 */
  allowAddFolder?: boolean;
  /** 是否允许上传文件 */
  allowUpload?: boolean;
  /** 是否允许删除该目录 */
  allowDelete?: boolean;
  /** 节点附加业务载荷 */
  raw?: any;
}

export interface FileBrowserTreeProps {
  /** 树节点数据列表 */
  nodes: FileBrowserTreeNode[];
  /** 当前选中的 key */
  selectedKey?: string;
  /** 节点选中回调 */
  onSelect?: (key: string, node: FileBrowserTreeNode) => void;
  /** 新建文件夹回调 */
  onAddFolder?: (node: FileBrowserTreeNode) => void;
  /** 上传文件触发回调 */
  onUpload?: (node: FileBrowserTreeNode) => void;
  /** 删除目录回调（内置 Popconfirm 二次安全确认后触发） */
  onDelete?: (node: FileBrowserTreeNode) => void;
  /** 外部原生文件拖拽到节点上的上传回调 */
  onDropFiles?: (files: FileList, node: FileBrowserTreeNode) => void;
  /** 删除确认标题定制函数 */
  deleteConfirmTitle?: (node: FileBrowserTreeNode) => string;
  /** 删除确认描述定制函数 */
  deleteConfirmDescription?: (node: FileBrowserTreeNode) => string;
  /** 空状态提示文案 */
  emptyText?: string;
  class?: string;
}

/** 智能格式化字节容量 */
function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null || isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/**
 * FileBrowserTree — 全局高阶通用文件目录树组件
 *
 * 统一承载星码生态中各端（OSS、素材库、附件管理器、知识库等）的虚拟文件/场景目录体系。
 * 内置悬浮操作矩阵（新建、上传、删除二次确认 Popconfirm）、原生文件拖放释放、以及容量徽标格式化。
 * 遵循 SolidJS 2.0 规范与单文件 ≤ 300 行死锁红线。
 */
export function FileBrowserTree(props: FileBrowserTreeProps) {
  // 转换节点格式为底层 TreeView 节点规范
  const mapNode = (item: FileBrowserTreeNode): TreeNode => {
    let badgeContent = item.badge;
    if (badgeContent === undefined && item.fileCount !== undefined) {
      const sizeStr = item.totalBytes !== undefined ? formatBytes(item.totalBytes) : '';
      badgeContent = sizeStr ? `${item.fileCount} / ${sizeStr}` : item.fileCount;
    }

    return {
      key: item.key,
      label: item.label,
      icon: item.icon || (item.children?.length ? 'i-carbon-folder' : 'i-carbon-document'),
      color: item.color,
      badge: badgeContent,
      defaultExpanded: item.defaultExpanded ?? true,
      raw: item,
      children: item.children ? item.children.map(mapNode) : undefined,
    };
  };

  const treeNodes = () => props.nodes.map(mapNode);

  const handleSelect = (key: string, node: TreeNode) => {
    const originNode = node.raw as FileBrowserTreeNode;
    props.onSelect?.(key, originNode);
  };

  const handleDrop = (node: TreeNode, e: DragEvent) => {
    if (!e.dataTransfer?.files?.length) return;
    const originNode = node.raw as FileBrowserTreeNode;
    props.onDropFiles?.(e.dataTransfer.files, originNode);
  };

  const actionRender = (node: TreeNode) => {
    const origin = (node.raw || {}) as FileBrowserTreeNode;
    const canAdd = origin.allowAddFolder !== false && !!props.onAddFolder;
    const canUpload = origin.allowUpload !== false && !!props.onUpload;
    const canDelete = origin.allowDelete !== false && !!props.onDelete;

    if (!canAdd && !canUpload && !canDelete) return null;

    const delTitle = props.deleteConfirmTitle
      ? props.deleteConfirmTitle(origin)
      : `确定要彻底删除目录 [${origin.label}] 吗？`;
    const delDesc = props.deleteConfirmDescription
      ? props.deleteConfirmDescription(origin)
      : '此操作不可撤销，该目录下的关联文件快照将被彻底移除！';

    return (
      <div class="flex items-center gap-0.5 bg-[rgba(255,255,255,0.95)] rounded px-1 shadow-xs border border-[rgba(0,0,0,0.08)]">
        {/* 新建子文件夹 */}
        <Show when={canAdd}>
          <span
            class="flex items-center justify-center w-5 h-5 rounded flex-shrink-0 text-[var(--text-muted)] transition-all hover:bg-[rgba(128,128,128,0.15)] hover:text-[var(--brand)] cursor-pointer"
            title="新建子文件夹"
            onClick={(e) => {
              e.stopPropagation();
              props.onAddFolder?.(origin);
            }}
          >
            <span class="i-carbon-folder-add text-xs" />
          </span>
        </Show>

        {/* 上传文件 */}
        <Show when={canUpload}>
          <span
            class="flex items-center justify-center w-5 h-5 rounded flex-shrink-0 text-[var(--text-muted)] transition-all hover:bg-[rgba(128,128,128,0.15)] hover:text-[var(--brand)] cursor-pointer"
            title="上传文件到此目录"
            onClick={(e) => {
              e.stopPropagation();
              props.onUpload?.(origin);
            }}
          >
            <span class="i-carbon-cloud-upload text-xs" />
          </span>
        </Show>

        {/* 删除目录 */}
        <Show when={canDelete}>
          <div onClick={(e) => e.stopPropagation()} class="flex items-center h-full">
            <Popconfirm
              title={delTitle}
              description={delDesc}
              okVariant="danger"
              onConfirm={() => props.onDelete?.(origin)}
            >
              <span
                class="flex items-center justify-center w-5 h-5 rounded flex-shrink-0 text-[var(--text-muted)] transition-all hover:bg-[rgba(128,128,128,0.15)] hover:text-red-500 cursor-pointer"
                title="删除目录"
              >
                <span class="i-carbon-trash-can text-xs" />
              </span>
            </Popconfirm>
          </div>
        </Show>
      </div>
    );
  };

  return (
    <div class={`file-browser-tree flex flex-col ${props.class || ''}`}>
      <TreeView
        nodes={treeNodes()}
        selectedKey={props.selectedKey}
        onSelect={handleSelect}
        onNodeDrop={handleDrop}
        actionRender={actionRender}
      />
      <Show when={props.nodes.length === 0}>
        <div class="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
          {props.emptyText || '大千仓库，空无一物'}
        </div>
      </Show>
    </div>
  );
}
