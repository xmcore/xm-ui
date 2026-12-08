/**
 * types.ts — OfficeFormatDropzone 智能格式拖拽与识别器类型
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

export type OfficeFileCategory =
  | 'word'
  | 'excel'
  | 'pdf'
  | 'image'
  | 'audio'
  | 'video'
  | 'archive'
  | 'other';

export interface OfficeFileResolvedMeta {
  category: OfficeFileCategory;
  ext: string;
  name: string;
  size: number;
  icon: string;
  label: string;
  colorClass: string;
}

export interface OfficeFormatDropzoneProps {
  /** 拖拽或选择文件后的回调 */
  onFileSelect: (file: File, meta: OfficeFileResolvedMeta) => void;
  /** 外部容器类名 */
  class?: string;
  /** 主提示标题（默认：拖拽任意文件至此处，即刻极速开启） */
  title?: string;
  /** 副标题（默认：支持 Word / Excel / PDF / 图片 / 音频 / 视频 / 压缩包） */
  subtitle?: string;
  /** 是否禁用拖拽与点击选择 */
  disabled?: boolean;
}
