/**
 * ProFilter 常用产品与最近用户缓存管理器（localStorage 驱动）
 */

const PRODUCT_FREQ_STORAGE_KEY = 'xm_filter_freq_products'
const USER_RECENT_STORAGE_KEY = 'xm_filter_recent_users'

export interface ProductUsageRecord {
  count: number
  lastTime: number
}

export function getProductUsageMap(): Record<string, ProductUsageRecord> {
  if (typeof window === 'undefined' || !window.localStorage) return {}
  try {
    const raw = localStorage.getItem(PRODUCT_FREQ_STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function recordProductUsage(slug: string): void {
  if (!slug || typeof window === 'undefined' || !window.localStorage) return
  try {
    const map = getProductUsageMap()
    const current = map[slug] || { count: 0, lastTime: 0 }
    map[slug] = { count: current.count + 1, lastTime: Date.now() }
    localStorage.setItem(PRODUCT_FREQ_STORAGE_KEY, JSON.stringify(map))
  } catch {}
}

export interface CachedRecentUser {
  id: string
  name?: string
  phone?: string
  avatar?: string
}

export function getRecentUsersList(): CachedRecentUser[] {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const raw = localStorage.getItem(USER_RECENT_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function recordUserUsage(user: CachedRecentUser): void {
  if (!user?.id || typeof window === 'undefined' || !window.localStorage) return
  try {
    const list = getRecentUsersList().filter((u) => u.id !== user.id)
    list.unshift(user)
    localStorage.setItem(USER_RECENT_STORAGE_KEY, JSON.stringify(list.slice(0, 8)))
  } catch {}
}
