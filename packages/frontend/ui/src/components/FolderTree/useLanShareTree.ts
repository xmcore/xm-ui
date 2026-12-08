import { createSignal } from '../../utils/solidCompat'
import { invoke } from '@tauri-apps/api/core'
import { isTauri } from '@xmcore/utils'
import { toast } from '../Toast'
import { LAN_ROOT_PATH, type LanShareHost, type TreeNode } from './types'

const MANUAL_HOSTS_PREFIX = 'xm_lan_manual_hosts_'

function readManualHosts(persistKey?: string): string[] {
  if (typeof localStorage === 'undefined') return []
  try {
    const raw = localStorage.getItem(`${MANUAL_HOSTS_PREFIX}${persistKey || 'default'}`)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveManualHosts(hosts: string[], persistKey?: string) {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(`${MANUAL_HOSTS_PREFIX}${persistKey || 'default'}`, JSON.stringify(hosts))
  } catch {
    /* ignore */
  }
}

export function formatHostNodePath(host: LanShareHost): string {
  const firstShare = host.shares[0]?.uncPath || ''
  if (firstShare.startsWith('smb://')) return `smb://${host.host}`
  if (firstShare.startsWith('xm-lan://')) {
    const rest = firstShare.slice('xm-lan://'.length).split('/')[0]
    return `xm-lan://${rest}`
  }
  return `\\\\${host.host}`
}

export function useLanShareTree(options: {
  enabled: () => boolean
  persistKey?: string
  onHostsUpdated: (hosts: LanShareHost[]) => void
}) {
  const [hosts, setHosts] = createSignal<LanShareHost[]>([])
  const [scanning, setScanning] = createSignal(false)
  const [scannedOnce, setScannedOnce] = createSignal(false)
  const [authTarget, setAuthTarget] = createSignal<string | null>(null)
  const [authLoading, setAuthLoading] = createSignal(false)
  const [authError, setAuthError] = createSignal('')
  const [addHostOpen, setAddHostOpen] = createSignal(false)
  const [addHostLoading, setAddHostLoading] = createSignal(false)
  const [addHostError, setAddHostError] = createSignal('')

  let scanInFlight: Promise<LanShareHost[]> | null = null

  function mergeAndPublish(nextList: LanShareHost[]) {
    const map = new Map<string, LanShareHost>()
    for (const h of nextList) {
      map.set(h.host.toLowerCase(), h)
    }
    const sorted = Array.from(map.values()).sort((a, b) =>
      a.displayName.toLowerCase().localeCompare(b.displayName.toLowerCase(), 'zh-CN'),
    )
    setHosts(sorted)
    options.onHostsUpdated(sorted)
    return sorted
  }

  async function scanLanShares(force = false): Promise<LanShareHost[]> {
    if (!options.enabled() || !isTauri()) return []
    if (scanInFlight && !force) return scanInFlight

    setScanning(true)
    const run = (async () => {
      try {
        const scanned = await invoke<LanShareHost[]>('scan_lan_shares')
        const list = [...(scanned || [])]
        const existingKeys = new Set(list.map((h) => h.host.toLowerCase()))
        const manualHosts = readManualHosts(options.persistKey)
        for (const mh of manualHosts) {
          const clean = mh.trim().replace(/^[\\/]+/, '').split(/[\\/]/)[0]
          if (clean && !existingKeys.has(clean.toLowerCase())) {
            try {
              const info = await invoke<LanShareHost>('list_host_shares', { host: clean })
              if (info && (info.shares.length > 0 || info.requiresAuth)) {
                list.push(info)
                existingKeys.add(info.host.toLowerCase())
              }
            } catch {
              /* 忽略离线手动主机 */
            }
          }
        }
        setScannedOnce(true)
        return mergeAndPublish(list)
      } catch (e) {
        console.warn('[FolderTree] 局域网扫描失败:', e)
        setScannedOnce(true)
        return hosts()
      } finally {
        setScanning(false)
        scanInFlight = null
      }
    })()

    scanInFlight = run
    return run
  }

  async function ensureHostShares(hostPath: string): Promise<TreeNode[]> {
    const cleanHost = hostPath.replace(/^smb:\/\//, '').replace(/^xm-lan:\/\//, '').replace(/^[\\/]+/, '').split(/[\\/]/)[0]
    let target = hosts().find((h) => h.host.toLowerCase() === cleanHost.toLowerCase())
    if (!target || (target.shares.length === 0 && !target.requiresAuth)) {
      try {
        const info = await invoke<LanShareHost>('list_host_shares', { host: cleanHost })
        if (info) {
          mergeAndPublish([...hosts().filter((h) => h.host.toLowerCase() !== cleanHost.toLowerCase()), info])
          target = info
        }
      } catch {
        /* ignore */
      }
    }
    if (!target) return []
    return target.shares.map((s) => ({
      name: s.name,
      path: s.uncPath,
      icon: '',
      depth: 0,
      kind: 'lan-share' as const,
      remark: s.remark,
    }))
  }

  function hostsToTreeNodes(): TreeNode[] {
    return hosts().map((h) => ({
      name: h.displayName || h.host,
      path: formatHostNodePath(h),
      icon: '',
      depth: 0,
      kind: 'lan-host' as const,
      requiresAuth: h.requiresAuth && h.shares.length === 0,
    }))
  }

  function openAuthFor(targetPath: string) {
    setAuthError('')
    setAuthTarget(targetPath)
  }

  async function submitAuth(username: string, password: string): Promise<LanShareHost | null> {
    const target = authTarget()
    if (!target) return null
    setAuthLoading(true)
    setAuthError('')
    try {
      const info = await invoke<LanShareHost>('connect_lan_share', {
        uncOrHost: target,
        username,
        password,
      })
      mergeAndPublish([...hosts().filter((h) => h.host.toLowerCase() !== info.host.toLowerCase()), info])
      setAuthTarget(null)
      toast.success(`已连接 ${info.displayName || info.host}`)
      return info
    } catch (e) {
      const msg = typeof e === 'string' ? e : (e instanceof Error ? e.message : '认证失败，请检查凭据')
      setAuthError(msg)
      return null
    } finally {
      setAuthLoading(false)
    }
  }

  async function submitAddHost(rawTarget: string, username: string, password: string): Promise<LanShareHost | null> {
    setAddHostLoading(true)
    setAddHostError('')
    try {
      const cleanHost = rawTarget.trim().replace(/^smb:\/\//, '').replace(/^[\\/]+/, '').split(/[\\/]/)[0]
      if (!cleanHost) {
        setAddHostError('请输入有效的 IP 或主机名')
        return null
      }
      const info = username
        ? await invoke<LanShareHost>('connect_lan_share', { uncOrHost: rawTarget.trim(), username, password })
        : await invoke<LanShareHost>('list_host_shares', { host: cleanHost })

      if (!info || (info.shares.length === 0 && !info.requiresAuth)) {
        setAddHostError('未检测到可用共享目录，请确认对方已开启文件共享或填写凭据')
        return null
      }

      const prevManual = readManualHosts(options.persistKey)
      if (!prevManual.some((m) => m.toLowerCase() === cleanHost.toLowerCase())) {
        saveManualHosts([...prevManual, cleanHost], options.persistKey)
      }
      mergeAndPublish([...hosts().filter((h) => h.host.toLowerCase() !== info.host.toLowerCase()), info])
      setAddHostOpen(false)
      toast.success(`已添加 ${info.displayName || info.host}`)
      return info
    } catch (e) {
      const msg = typeof e === 'string' ? e : (e instanceof Error ? e.message : '连接主机失败')
      setAddHostError(msg)
      return null
    } finally {
      setAddHostLoading(false)
    }
  }

  async function disconnectHost(hostPath: string) {
    try {
      await invoke('disconnect_lan_share', { uncOrHost: hostPath })
      toast.success('已断开共享会话')
    } catch (e) {
      toast.error(typeof e === 'string' ? e : '断开会话失败')
    }
  }

  return {
    LAN_ROOT_PATH,
    hosts,
    scanning,
    scannedOnce,
    scanLanShares,
    ensureHostShares,
    hostsToTreeNodes,
    authTarget,
    setAuthTarget,
    authLoading,
    authError,
    openAuthFor,
    submitAuth,
    addHostOpen,
    setAddHostOpen,
    addHostLoading,
    addHostError,
    openAddHost: () => { setAddHostError(''); setAddHostOpen(true) },
    submitAddHost,
    disconnectHost,
  }
}
