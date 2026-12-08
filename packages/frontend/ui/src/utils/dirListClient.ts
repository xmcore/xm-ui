import { invoke } from '@tauri-apps/api/core'

const IN_FLIGHT_MAP = new Map<string, Promise<unknown[]>>()
const SHORT_CACHE_MAP = new Map<string, { data: unknown[]; expiresAt: number }>()
const SHORT_CACHE_TTL_MS = 3000

/**
 * 全局前端目录列举单飞协调器（并发去重 + 3s 短时缓存）
 * 解决点击目录树节点时左侧树展开与右侧文件列表同时发起重复 list_directory IPC 导致的 SMB 卡顿。
 */
export function listDirectorySingleFlight<T = unknown>(
  path: string,
  options?: { force?: boolean },
): Promise<T[]> {
  const key = path.trim()
  if (!key) return Promise.resolve([])

  if (!options?.force) {
    const cached = SHORT_CACHE_MAP.get(key)
    if (cached && cached.expiresAt > Date.now()) {
      return Promise.resolve(cached.data as T[])
    }
    const existing = IN_FLIGHT_MAP.get(key)
    if (existing) {
      return existing as Promise<T[]>
    }
  } else {
    SHORT_CACHE_MAP.delete(key)
  }

  const promise = invoke<T[]>('list_directory', { path: key })
    .then((items) => {
      const list = Array.isArray(items) ? items : []
      if (list.length > 0) {
        SHORT_CACHE_MAP.set(key, { data: list, expiresAt: Date.now() + SHORT_CACHE_TTL_MS })
      }
      return list
    })
    .finally(() => {
      if (IN_FLIGHT_MAP.get(key) === promise) {
        IN_FLIGHT_MAP.delete(key)
      }
    })

  IN_FLIGHT_MAP.set(key, promise)
  return promise
}

export function invalidateDirListCache(path?: string) {
  if (!path) {
    SHORT_CACHE_MAP.clear()
    return
  }
  const norm = path.trim().replace(/[\\/]+$/, '').toLowerCase()
  for (const k of SHORT_CACHE_MAP.keys()) {
    const kn = k.replace(/[\\/]+$/, '').toLowerCase()
    if (kn === norm || norm.startsWith(`${kn}\\`) || norm.startsWith(`${kn}/`)) {
      SHORT_CACHE_MAP.delete(k)
    }
  }
}
