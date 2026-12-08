import { JSX } from '../utils/solidCompat';

export interface OssFileInfo {
  id?: string;
  url: string;
  /** 预签名直链（MinIO 签发，有时效，约 24h），供后端优先下载用 */
  presigned_url?: string;
  size: number;
  name: string;
  mime_type?: string;
}

export interface UploadProps {
  name?: string;
  accept?: string;
  maxSizeMB?: number;
  product?: string;
  scene?: string;
  multiple?: boolean;
  onUploaded?: (info: OssFileInfo) => void;
  onFilesUploaded?: (infos: OssFileInfo[]) => void;
  onUploadError?: (err: Error) => void;
  placeholder?: JSX.Element;
  class?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  value?: string;
  onChange?: (val: string) => void;
  loading?: boolean;
  loadingText?: string;
  loadingTitle?: string;
  stage?: 'scanning' | 'uploading' | 'parsing' | 'done';
  progressCurrent?: number;
  progressTotal?: number;
  progressPercent?: number;
  completedCount?: number;
  skippedCount?: number;
  failedCount?: number;
  recentMessage?: string;
  onCancel?: () => void;
  /** 扩展拖放感应区：'modal'|'dialog'|选择器|节点引用|true */
  dropTarget?: boolean | string | HTMLElement | (() => HTMLElement | undefined | null);
  showDragOverlay?: boolean;
  dragOverlayTitle?: string;
  dragOverlaySubtitle?: string;
  onDropAction?: () => void;
}
