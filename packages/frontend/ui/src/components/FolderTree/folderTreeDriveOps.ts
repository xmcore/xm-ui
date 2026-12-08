import { isTauri } from '@xmcore/utils'
import { toast } from '../Toast'
import { chooseWebDirectory } from './webFileSystem'
import type { DriveInfo } from './types'

export async function pickAndAddDrive(
  setDrives: (fn: (prev: DriveInfo[]) => DriveInfo[]) => void,
  onAfterPick?: (path: string) => void,
): Promise<void> {
  if (isTauri()) {
    try {
      const { open } = await import('@tauri-apps/plugin-dialog')
      const selectedDir = await open({
        directory: true,
        multiple: false,
        title: '选择本地文件夹',
      })
      if (typeof selectedDir === 'string') {
        const label = selectedDir.split(/[\\/]/).pop() || selectedDir
        setDrives((prev) => [...prev, { letter: '', label, path: selectedDir }])
        onAfterPick?.(selectedDir)
      }
    } catch (e) {
      console.error('打开选择对话框失败:', e)
    }
    return
  }
  try {
    const newDrive = await chooseWebDirectory()
    if (newDrive) {
      setDrives((prev) => [...prev, newDrive])
      onAfterPick?.(newDrive.path)
    }
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : '打开选择对话框失败'
    console.error('打开选择对话框失败:', e)
    toast.error(msg)
  }
}

export async function pickReplacementDrive(): Promise<DriveInfo | null> {
  if (isTauri()) {
    try {
      const { open } = await import('@tauri-apps/plugin-dialog')
      const selectedDir = await open({
        directory: true,
        multiple: false,
        title: '重新选择本地文件夹',
      })
      if (typeof selectedDir === 'string') {
        const label = selectedDir.split(/[\\/]/).pop() || selectedDir
        return { letter: '', label, path: selectedDir }
      }
    } catch (e) {
      console.error('打开选择对话框失败:', e)
    }
    return null
  }
  try {
    return await chooseWebDirectory()
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : '打开选择对话框失败'
    console.error('打开选择对话框失败:', e)
    toast.error(msg)
    return null
  }
}

export async function attachTauriFolderDragDrop(
  getDrives: () => DriveInfo[],
  setDrives: (next: DriveInfo[]) => void,
  onSelect: (path: string) => void,
): Promise<(() => void) | null> {
  try {
    const { getCurrentWebview } = await import('@tauri-apps/api/webview')
    if (typeof getCurrentWebview !== 'function') return null
    return await getCurrentWebview().onDragDropEvent((event) => {
      const payload = event.payload
      if (payload.type !== 'drop') return
      const folderPath = payload.paths[0]
      if (!folderPath) return
      const label = folderPath.split(/[\\/]/).pop() || folderPath
      const cur = getDrives()
      if (!cur.some((d) => d.path === folderPath)) {
        setDrives([...cur, { letter: '', label, path: folderPath }])
      }
      onSelect(folderPath)
    })
  } catch (e) {
    console.error('注册拖放事件失败:', e)
    return null
  }
}