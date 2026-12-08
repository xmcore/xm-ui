import { toast } from '../Toast';
/**
 * Table 列级装配：媒体预览与辅助功能列（复制、外部链接）
 */
import type { TableColumn } from '../Table';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface MediaPreviewColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  getContentType: (row: T) => string | null | undefined
  getFileName: (row: T) => string | null | undefined
  getFileUrl: (row: T) => string | null | undefined
  /** Triggered when the user clicks the file preview to open it (e.g. set previewNode state) */
  onPreview?: (row: T) => void
}

/** 统一的表格内图片/媒体预览列 */
export function mediaPreviewColumn<T>(cfg: MediaPreviewColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'preview',
    title: cfg.title,
    width: cfg.width ?? '70px',
    align: cfg.align ?? 'center',
    cellPreset: {
      type: 'mediaPreview',
      getContentType: cfg.getContentType,
      getFileName: cfg.getFileName,
      getFileUrl: cfg.getFileUrl,
      onPreview: cfg.onPreview,
    },
  }
}

export interface FileTitleColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  getContentType: (row: T) => string | null | undefined
  getFileName: (row: T) => string
  getFileUrl: (row: T) => string | null | undefined
  subTitle?: (row: T) => string
  onPreview?: (row: T) => void
}

/** 组合列：文件图标/缩略图 + 文件名（支持省略号与预览触发） */
export function fileTitleColumn<T>(cfg: FileTitleColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'file',
    title: cfg.title,
    width: cfg.width,
    align: cfg.align ?? 'left',
    cellPreset: {
      type: 'fileTitle',
      getContentType: cfg.getContentType,
      getFileName: cfg.getFileName,
      getFileUrl: cfg.getFileUrl,
      subTitle: cfg.subTitle,
      onPreview: cfg.onPreview,
    },
  }
}

export interface CopyableColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  /** 获取待复制的文本内容 */
  getValue: (row: T) => string | null | undefined
  /** 显示的文案，默认同 getValue */
  getLabel?: (row: T) => string
  /** 是否使用等宽字体（适用于 ID、密钥） */
  code?: boolean
}

/** 带有「点击复制」功能的列，自动集成 toast 提示 */
export function copyableColumn<T>(cfg: CopyableColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'copy',
    title: cfg.title,
    width: cfg.width,
    align: cfg.align,
    render: (row) => {
      const val = cfg.getValue(row)
      if (!val) return <span class="text-[var(--text-muted)]">-</span>
      const label = cfg.getLabel?.(row) ?? val
      
      const handleCopy = async (e: MouseEvent) => {
        e.stopPropagation()
        try {
        await writeSystemClipboardText(val).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
          toast.success('已复制到剪切板')
        } catch {
          toast.error('复制失败')
        }
      }

      return (
        <div 
          class="group flex items-center gap-1.5 cursor-pointer hover:text-[var(--brand)] transition-colors"
          onClick={handleCopy}
          title="点击复制"
        >
          <span class={`${cfg.code ? 'font-mono' : ''} truncate`}>{label}</span>
          <span class="i-carbon-copy text-[10px] opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      )
    },
  }
}

export interface ExternalLinkColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  getHref: (row: T) => string | null | undefined
  getLabel: (row: T) => string
  /** 是否在新窗口打开，默认为 true */
  targetBlank?: boolean
}

/** 统一样式的外部链接列，带跳转图标 */
export function externalLinkColumn<T>(cfg: ExternalLinkColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'link',
    title: cfg.title,
    width: cfg.width,
    align: cfg.align,
    render: (row) => {
      const href = cfg.getHref(row)
      if (!href) return <span class="text-[var(--text-muted)]">-</span>
      const label = cfg.getLabel(row)
      
      return (
        <a 
          href={href} 
          target={cfg.targetBlank !== false ? '_blank' : undefined}
          rel={cfg.targetBlank !== false ? 'noopener noreferrer' : undefined}
          class="group inline-flex items-center gap-1 text-[var(--brand)] hover:underline decoration-[rgba(var(--brand-rgb),0.3)] underline-offset-4"
          onClick={(e) => e.stopPropagation()}
        >
          <span class="truncate">{label}</span>
          <span class="i-carbon-launch text-[10px] opacity-60 group-hover:opacity-100 transition-opacity" />
        </a>
      )
    },
  }
}
