import { isTauri } from '@xmcore/utils'

const _resolvedUrlCache = new Map<string, string>()

export async function resolveImageDataUrl(imageUrl: string): Promise<string> {
  if (!imageUrl) return ''
  if (
    imageUrl.startsWith('data:image/') ||
    imageUrl.startsWith('blob:') ||
    imageUrl.startsWith('asset:') ||
    imageUrl.startsWith('http://asset') ||
    imageUrl.startsWith('https://asset')
  ) {
    return imageUrl
  }

  if (imageUrl.startsWith('file://')) {
    if (isTauri()) {
      try {
        const { convertFileSrc } = await import('@tauri-apps/api/core')
        const cleanPath = imageUrl.replace(/^file:\/\/\//, '').replace(/^file:\/\//, '')
        const fileSrc = convertFileSrc(cleanPath)
        if (fileSrc) return fileSrc
      } catch {}
    }
    return imageUrl
  }

  // 清洗 www.bing.com 为国内稳定官方主站 cn.bing.com
  let safeImageUrl = imageUrl
  if (safeImageUrl.includes('www.bing.com')) {
    safeImageUrl = safeImageUrl.replace('www.bing.com', 'cn.bing.com')
  }

  // 1. 内存极速命中 (0ms 返回，过滤潜在连接受阻的本地虚拟 asset 协议脏缓存)
  const cached = _resolvedUrlCache.get(safeImageUrl)
  if (cached && !cached.startsWith('http://asset') && !cached.startsWith('https://asset')) {
    return cached
  }

  // 2. Tauri 原生带磁盘缓存高速通道 (绕开 CORS 限制，享受本地磁盘高速读取与 convertFileSrc 零拷贝)
  if (isTauri()) {
    try {
      const { invoke, convertFileSrc } = await import('@tauri-apps/api/core')
      const res = await invoke<string>('get_image_data_url', { imageUrl: safeImageUrl })
      if (res) {
        let finalUrl = res
        if (
          !res.startsWith('data:image/') &&
          !res.startsWith('blob:') &&
          !res.startsWith('http://') &&
          !res.startsWith('https://')
        ) {
          finalUrl = convertFileSrc(res) || res
        }
        _resolvedUrlCache.set(imageUrl, finalUrl)
        _resolvedUrlCache.set(safeImageUrl, finalUrl)
        return finalUrl
      }
    } catch {}
  }

  // 3. 非 Tauri 纯 Web 环境：仅同源/代理路径尝试转 Blob，跨域外链直接返回避免浏览器控制台 CORS 报错
  const isSameOriginOrRelative =
    safeImageUrl.startsWith('/') ||
    (typeof window !== 'undefined' && safeImageUrl.includes(window.location.host))

  if (isSameOriginOrRelative) {
    try {
      const resp = await fetch(safeImageUrl, {
        signal: AbortSignal.timeout(1200),
      })
      if (resp.ok) {
        const blob = await resp.blob()
        const blobUrl = URL.createObjectURL(blob)
        _resolvedUrlCache.set(imageUrl, blobUrl)
        _resolvedUrlCache.set(safeImageUrl, blobUrl)
        return blobUrl
      }
    } catch {}
  }

  _resolvedUrlCache.set(imageUrl, safeImageUrl)
  return safeImageUrl
}

/**
 * 健壮安全的 HTMLImageElement 加载原语
 * 绝不因 CORS 或协议头失败，支持优雅自动重试降级与兜底 URL
 */
export function loadImageSafe(url: string, fallbackUrl?: string): Promise<HTMLImageElement | null> {
  if (!url && !fallbackUrl) return Promise.resolve(null)
  return new Promise((resolve) => {
    let settled = false
    const finish = (el: HTMLImageElement | null) => {
      if (!settled) {
        settled = true
        resolve(el)
      }
    }

    const trySrc = (src: string, isFallback: boolean) => {
      const img = new Image()
      img.onload = () => finish(img)
      img.onerror = () => {
        if (!isFallback && fallbackUrl && fallbackUrl !== src) {
          trySrc(fallbackUrl, true)
        } else {
          finish(null)
        }
      }

      const isExternalHttp = src.startsWith('http://') || src.startsWith('https://')
      const isTauriAsset = src.startsWith('http://asset') || src.startsWith('https://asset') || src.startsWith('asset:')
      if (isExternalHttp && !isTauriAsset) {
        img.crossOrigin = 'anonymous'
      }
      img.src = src
    }

    trySrc(url, false)
  })
}

/** 预热预加载图片至浏览器缓存与内存 */
export function preloadImage(url: string) {
  if (!url) return
  if (_resolvedUrlCache.has(url)) return
  if (typeof window === 'undefined') return
  try {
    const img = new Image()
    img.src = url
  } catch {}
}

/** 批量静默预热 */
export function preloadImages(urls: string[]) {
  for (const u of urls.slice(0, 16)) {
    preloadImage(u)
  }
}
