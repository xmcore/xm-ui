export type ExportStatus = 'exporting' | 'success' | 'error'
export type ExportFileType = 'excel' | 'video' | 'audio' | 'image' | 'archive' | 'file'

export interface ExportDialogState {
  open: boolean
  status: ExportStatus
  title?: string
  stepText?: string
  percent?: number
  filePath?: string
  filename?: string
  fileSize?: string
  count?: number
  errorMsg?: string
  fileType?: ExportFileType
  downloadUrl?: string
}

export interface ExportResultModalProps {
  open: boolean
  status?: ExportStatus
  title?: string
  stepText?: string
  percent?: number
  filePath?: string
  filename?: string
  fileSize?: string
  count?: number
  errorMsg?: string
  fileType?: ExportFileType
  downloadUrl?: string
  onClose: () => void
  onOpenFolder?: () => void
  onOpenFile?: () => void
}
