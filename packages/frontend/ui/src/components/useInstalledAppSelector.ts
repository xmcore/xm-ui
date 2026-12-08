import { onCleanup, createSignal, onSettled } from '../utils/solidCompat';
import { isTauri } from '@xmcore/utils';
import { toast } from './Toast';
export interface InstalledApp {
  name: string
  path: string
  icon: string
}

export function useInstalledAppSelector(onAppSelect: (app: InstalledApp) => void) {
  const [apps, setApps] = createSignal<InstalledApp[]>([])
  const [searchQuery, setSearchQuery] = createSignal('')
  const [loading, setLoading] = createSignal(false)
  const [isDragging, setIsDragging] = createSignal(false)
  const [draggedApp, setDraggedApp] = createSignal<InstalledApp | null>(null)
  let unlistenDragDrop: (() => void) | null = null

  const fetchApps = async () => {
    if (!isTauri()) return
    setLoading(true)
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const list = await invoke<InstalledApp[]>('get_installed_apps')
      setApps(list || [])
    } catch (e) {
      console.error('获取已安装程序失败:', e)
      setApps([])
    } finally {
      setLoading(false)
    }
  }

  const handleDropPaths = async (paths: string[]) => {
    if (paths.length === 0) return
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const app = await invoke<InstalledApp>('parse_shortcut_or_exe', { filePath: paths[0] })
      setDraggedApp(app)
      onAppSelect(app)
      toast.success(`成功导入程序: ${app.name}`)
    } catch (e) {
      console.error('解析拖入程序失败:', e)
      toast.error(`解析拖入文件失败: ${e}`)
    }
  }

  onSettled(() => {
    void (async () => {
      fetchApps()

      if (isTauri()) {
        try {
          const { getCurrentWindow } = await import('@tauri-apps/api/window')
          const unlisten = await getCurrentWindow().onDragDropEvent((ev) => {
            if (ev.payload.type === 'enter' || ev.payload.type === 'over') setIsDragging(true)
            else if (ev.payload.type === 'leave') setIsDragging(false)
            else if (ev.payload.type === 'drop') {
              setIsDragging(false)
              handleDropPaths(ev.payload.paths)
            }
          })
          unlistenDragDrop = unlisten
        } catch (e) {
          console.error('注册拖放事件失败:', e)
        }
      }
    })()
  })

  onCleanup(() => {
    if (unlistenDragDrop) unlistenDragDrop()
  })

  const filteredApps = () => {
    const list = apps() || [], q = searchQuery().toLowerCase().trim()
    if (!q) return list
    return list.filter(a => a && (a.name?.toLowerCase().includes(q) || a.path?.toLowerCase().includes(q)))
  }

  return {
    apps: filteredApps,
    searchQuery,
    setSearchQuery,
    loading,
    isDragging,
    draggedApp,
    refreshApps: fetchApps,
    handleDropPaths
  }
}
