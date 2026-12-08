import { createSignal } from '../../utils/solidCompat';
import { ExportDialogState } from './types';
export const [exportDialogState, setExportDialogState] = createSignal<ExportDialogState>({
  open: false,
  status: 'success',
  percent: 0,
})

export const closeExportDialog = () => {
  setExportDialogState((prev) => ({ ...prev, open: false }))
}

export const showExportDialog = (state: Partial<ExportDialogState>) => {
  setExportDialogState({
    open: true,
    status: state.status || 'success',
    title: state.title,
    stepText: state.stepText,
    percent: state.percent ?? 100,
    filePath: state.filePath,
    filename: state.filename,
    fileSize: state.fileSize,
    count: state.count,
    errorMsg: state.errorMsg,
    fileType: state.fileType,
    downloadUrl: state.downloadUrl,
  })
}

/**
 * 跨端在系统资源管理器中定位并高亮选中文件
 */
export const openPathInFolder = async (path?: string) => {
  if (!path) return
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('open_in_folder', { path })
  } catch (err) {
    console.warn('[ExportResultModal] 调用 open_in_folder 异常:', err)
  }
}

/**
 * 跨端调用系统默认程序直接打开/播放文件
 */
export const openFileWithApp = async (path?: string) => {
  if (!path) return
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('open_file', { path })
  } catch (err) {
    console.warn('[ExportResultModal] 调用 open_file 异常:', err)
  }
}

/**
 * 跨端将 Blob 数据安全写入系统下载目录
 */
export const saveBlobToSystemDownload = async (filename: string, blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = async () => {
      try {
        const base64Data = reader.result as string
        const { invoke } = await import('@tauri-apps/api/core')
        const fullPath = await invoke<string>('save_exported_file', {
          filename,
          base64Data,
        })
        resolve(fullPath)
      } catch (err) {
        // 若非桌面端环境或命令失败，回退到浏览器默认下载
        triggerBrowserDownload(blob, filename)
        resolve(filename)
      }
    }
    reader.onerror = () => {
      triggerBrowserDownload(blob, filename)
      resolve(filename)
    }
    reader.readAsDataURL(blob)
  })
}

/**
 * Web 浏览器原生 Blob 下载触发器
 */
export const triggerBrowserDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
