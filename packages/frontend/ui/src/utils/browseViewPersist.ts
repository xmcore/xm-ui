/** 文件浏览 / 目录树跨会话记忆（localStorage，供 FolderTree + FileBrowser 复用） */

const PREFIX = 'xm_browse_view_'

export interface BrowseViewGlobalState {
  lastDirPath?: string
  lastActiveFilePath?: string
  treeSelectedPath?: string
  treeExpandedPaths?: string[]
  treeScrollTop?: number
}

export interface BrowsePathViewState {
  scrollTop: number
  loadedCount: number
}

function storageKey(namespace: string, suffix: string) {
  return `${PREFIX}${encodeURIComponent(namespace)}_${suffix}`
}

function readJson<T>(key: string): T | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* 配额或隐私模式 */
  }
}

export function loadBrowseGlobal(namespace: string): BrowseViewGlobalState | null {
  return readJson<BrowseViewGlobalState>(storageKey(namespace, 'global'))
}

let globalSaveTimer: ReturnType<typeof setTimeout> | undefined

export function saveBrowseGlobal(namespace: string, patch: Partial<BrowseViewGlobalState>, immediate = false) {
  const key = storageKey(namespace, 'global')
  const run = () => {
    const prev = loadBrowseGlobal(namespace) || {}
    writeJson(key, { ...prev, ...patch, updatedAt: Date.now() })
  }
  if (immediate) {
    if (globalSaveTimer) clearTimeout(globalSaveTimer)
    run()
    return
  }
  if (globalSaveTimer) clearTimeout(globalSaveTimer)
  globalSaveTimer = setTimeout(run, 120)
}

export function loadBrowsePathState(namespace: string, dirPath: string): BrowsePathViewState | null {
  if (!dirPath) return null
  return readJson<BrowsePathViewState>(storageKey(namespace, `path_${dirPath}`))
}

export function saveBrowsePathState(namespace: string, dirPath: string, state: BrowsePathViewState) {
  if (!dirPath) return
  writeJson(storageKey(namespace, `path_${dirPath}`), state)
}