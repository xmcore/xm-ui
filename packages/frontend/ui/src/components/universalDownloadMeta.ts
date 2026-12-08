/**
 * universalDownloadMeta.ts — 全能下载弹窗元数据推导与格式化
 */

export interface DownloadQualityOption {
  id: string
  label: string
  format?: string
  sizeBytes?: number
}

export interface MediaFileEntry {
  name: string
  sizeBytes?: number
  path?: string
}

export interface UniversalMediaMeta {
  url: string
  platform: string
  title: string
  uploader?: string
  coverUrl?: string
  durationSeconds?: number
  qualities: DownloadQualityOption[]
  infoHash?: string
  trackerCount?: number
  totalSizeBytes?: number
  files?: MediaFileEntry[]
}

export const formatBytes = (bytes?: number | null): string => {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return ''
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  let n = bytes
  let i = 0
  while (n >= 1024 && i < u.length - 1) {
    n /= 1024
    i += 1
  }
  return `${i === 0 ? Math.round(n) : n.toFixed(2)} ${u[i]}`
}

export const isMagnetMeta = (meta: UniversalMediaMeta) => {
  const p = (meta.platform || '').toLowerCase()
  return p.includes('magnet') || p.includes('torrent') || p.includes('bt')
}

/** 按扩展名给文件行图标（迅雷文件表同款语义） */
export const fileExtIcon = (name: string) => {
  const n = name.toLowerCase()
  if (/\.(mp4|mkv|avi|mov|flv|wmv|ts|webm|m2ts)$/.test(n)) return 'i-carbon-video'
  if (/\.(mp3|flac|aac|wav|m4a|ogg)$/.test(n)) return 'i-carbon-music'
  if (/\.(jpg|jpeg|png|gif|webp|bmp)$/.test(n)) return 'i-carbon-image'
  if (/\.(zip|rar|7z|tar|gz)$/.test(n)) return 'i-carbon-archive'
  if (/\.(pdf|doc|docx|txt|epub)$/.test(n)) return 'i-carbon-document'
  if (/\.(exe|msi|apk|dmg)$/.test(n)) return 'i-carbon-application'
  return 'i-carbon-document-blank'
}

export const getFileTypeMeta = (filename: string, platform?: string) => {
  const name = filename.toLowerCase()
  const plat = (platform || '').toLowerCase()
  if (plat.includes('magnet') || plat.includes('bt') || plat.includes('torrent')) {
    return {
      icon: 'i-carbon-network-4',
      color: 'text-[var(--brand)] bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.25)]',
      label: 'Magnet 磁力',
      tagType: 'brand' as const,
    }
  }
  if (/\.(zip|rar|7z|tar|gz|bz2|iso|dmg)$/i.test(name)) {
    return { icon: 'i-carbon-archive', color: 'text-amber-700 bg-amber-50 border-amber-200', label: '压缩文件', tagType: 'warning' as const }
  }
  if (/\.(exe|msi|pkg|deb|rpm|apk|appimage)$/i.test(name)) {
    return {
      icon: 'i-carbon-application',
      color: 'text-[var(--brand)] bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.25)]',
      label: '安装程序',
      tagType: 'brand' as const,
    }
  }
  if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|md)$/i.test(name)) {
    return { icon: 'i-carbon-document', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', label: '文档资料', tagType: 'success' as const }
  }
  if (/\.(mp3|wav|flac|aac|ogg|m4a)$/i.test(name)) {
    return {
      icon: 'i-carbon-music',
      color: 'text-[var(--brand)] bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.25)]',
      label: '音频媒体',
      tagType: 'brand' as const,
    }
  }
  if (/\.(mp4|mkv|mov|avi|flv|webm)$/i.test(name) || plat === 'bilibili' || plat === 'youtube') {
    return {
      icon: 'i-carbon-video',
      color: 'text-[var(--brand)] bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.25)]',
      label: '视频媒体',
      tagType: 'brand' as const,
    }
  }
  if (/\.(png|jpg|jpeg|gif|webp|svg)$/i.test(name)) {
    return {
      icon: 'i-carbon-image',
      color: 'text-[var(--brand)] bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.25)]',
      label: '图像素材',
      tagType: 'brand' as const,
    }
  }
  return {
    icon: 'i-carbon-document-blank',
    color: 'text-[var(--text-secondary)] bg-[var(--bg-muted,#f3f4f6)] border-[var(--border)]',
    label: '通用资源',
    tagType: 'brand' as const,
  }
}

export const getDisplayPlatform = (platform: string, filename: string) => {
  const plat = (platform || '').toLowerCase()
  if (!plat) return filename.split('.').pop()?.toUpperCase() || '未知平台'
  if (plat === 'magnet' || plat.includes('torrent')) return 'Magnet 磁力'
  if (plat === 'generic_http' || plat === 'http 直链') {
    const ext = filename.split('.').pop()?.toUpperCase()
    return ext && ext.length <= 5 ? `${ext} 资源` : 'HTTP 直链'
  }
  if (plat === 'bilibili') return '哔哩哔哩'
  if (plat === 'youtube') return 'YouTube'
  return platform
}

/** 无后端时从 magnet URL 本地推导（与 Rust MagnetExtractor 对齐） */
export const parseMagnetFallback = (url: string): UniversalMediaMeta => {
  let title = 'Magnet 磁力资源'
  let infoHash: string | undefined
  let totalSizeBytes: number | undefined
  let trackerCount = 0
  const q = url.includes('?') ? url.slice(url.indexOf('?') + 1) : ''
  for (const part of q.split('&')) {
    if (!part) continue
    if (part.startsWith('dn=')) {
      try {
        title = decodeURIComponent(part.slice(3).replace(/\+/g, ' '))
      } catch {
        title = part.slice(3)
      }
    } else if (part.startsWith('xt=')) {
      const xt = part.slice(3)
      const m = xt.match(/urn:btih:([a-zA-Z0-9]+)/i)
      if (m) infoHash = m[1].length === 40 ? m[1].toLowerCase() : m[1].toLowerCase()
    } else if (part.startsWith('xl=')) {
      const n = Number(part.slice(3))
      if (Number.isFinite(n) && n > 0) totalSizeBytes = n
    } else if (part.startsWith('tr=')) {
      trackerCount += 1
    }
  }
  const sizeLabel = totalSizeBytes != null ? `P2P 原始数据流 (${formatBytes(totalSizeBytes)})` : 'P2P 原始数据流 (DHT 寻址)'
  return {
    url,
    platform: 'magnet',
    title,
    uploader:
      trackerCount > 0
        ? `BitTorrent P2P (${trackerCount} 个 Tracker 节点加速)`
        : 'BitTorrent P2P (DHT 去中心化加速)',
    infoHash,
    trackerCount,
    totalSizeBytes,
    files: [{ name: title, sizeBytes: totalSizeBytes }],
    qualities: [{ id: 'magnet_original', label: sizeLabel, sizeBytes: totalSizeBytes, format: 'p2p' }],
  }
}
