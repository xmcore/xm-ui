export const LAN_ROOT_PATH = '__xm_lan_root__'

export type TreeNodeKind = 'folder' | 'lan-root' | 'lan-host' | 'lan-share'

export interface DriveInfo {
    letter: string
    label: string
    path: string
    kind?: TreeNodeKind
}

export interface FileEntry {
    name: string
    path: string
    is_dir: boolean
    size_bytes: number
    size_display: string
    extension: string
    is_video: boolean
    modified?: number
}

export interface TreeNode {
    name: string
    path: string
    icon: string
    depth: number
    kind?: TreeNodeKind
    requiresAuth?: boolean
    remark?: string
}

export interface LanShareDir {
    name: string
    uncPath: string
    remark?: string
}

export interface LanShareHost {
    host: string
    ip: string
    displayName: string
    requiresAuth: boolean
    shares: LanShareDir[]
}

export interface FolderTreeProps {
  onSelect: (path: string) => void
  onRemove?: (path: string) => void
  onChange?: (oldPath: string, newPath: string) => void
  persistKey?: string
  productKey?: string
  showProductLogo?: boolean
  /** Tauri 环境下是否启用自动扫描局域网共享节点，默认 true */
  enableLanShare?: boolean
  enableLanShares?: boolean
  class?: string
}
