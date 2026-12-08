/**
 * UniversalThumbnailView.tsx — 全生态统一多媒体一览缩略图与高质感微拟物卡片组件
 * 严格遵循单文件 ≤ 300 行死锁红线与超感工业视觉规范 (Rule 9, 35)
 * 提供 DOM 渲染模式 (<UniversalThumbnailView />) 与 Canvas 2D 绘制函数 (renderTaskThumbnailPreview)
 */

import { Component, createSignal, Show, createTrackedEffect } from 'solid-js'
import { isTauri, extractVideoThumbnail, getCachedVideoThumbnail } from '@xmcore/utils'

export type TaskFileType = 'video' | 'image' | 'audio' | 'archive' | 'app' | 'doc' | 'other'

export interface TaskFileTypeMeta {
  type: TaskFileType
  ext: string
  label: string
  accentColor: string
}

/** 片名伪后缀 / 清晰度标记（如 .2160p、.1080p）也按视频处理，对齐迅雷边下边播体验 */
function looksLikeVideoName(name: string, url?: string): boolean {
  const n = (name || '').toLowerCase()
  const u = (url || '').toLowerCase()
  if (/\.(mp4|mkv|mov|avi|flv|webm|wmv|rmvb|m4v|ts|m2ts|mpg|mpeg|3gp|f4v)$/i.test(n)) return true
  if (
    /(?:^|[.\-_\s(]|\[)(?:2160p|1440p|1080p|720p|480p|360p|4k|8k|uhd|hdr10?|dv|hevc|x265|x264|h\.?265|h\.?264|bluray|blu-ray|web-?dl|webrip|bdrip|remux|hdtv)(?:[.\-_\s)]|\]|$)/i.test(
      n,
    )
  ) {
    return true
  }
  if (u.includes('bilibili') || u.includes('youtube') || u.includes('youtu.be')) return true
  // 集数片名：走马上任01-08 / S01E08 / 第8集
  if (/(?:^|[^\d])\d{1,3}[-_]\d{1,3}(?:$|[^\d])/.test(n) || /s\d{1,2}e\d{1,3}/i.test(n) || /第\d+[集期话]/.test(n)) {
    return true
  }
  // 磁力 dn 常无真实后缀，但带国语/中字/电影等影视标记时仍按视频
  if (u.startsWith('magnet:') && /(国语|中字|粤语|电影|剧集|蓝光|高清|无水印)/i.test(n)) return true
  return false
}

export function detectTaskFileType(filename: string, url?: string): TaskFileTypeMeta {
  const name = (filename || '').toLowerCase()
  const u = (url || '').toLowerCase()
  const ext = name.includes('.') ? name.split('.').pop() || '' : ''

  if (looksLikeVideoName(name, u)) {
    return { type: 'video', ext: ext.toUpperCase() || 'VIDEO', label: '视频影像', accentColor: '#2563eb' }
  }
  if (/\.(png|jpg|jpeg|gif|webp|svg|bmp|ico)$/i.test(name)) {
    return { type: 'image', ext: ext.toUpperCase() || 'IMG', label: '图像画卷', accentColor: '#0ea5e9' }
  }
  if (/\.(mp3|wav|flac|aac|ogg|m4a|wma|ape)$/i.test(name)) {
    return { type: 'audio', ext: ext.toUpperCase() || 'AUDIO', label: '无损音频', accentColor: '#8b5cf6' }
  }
  if (/\.(zip|rar|7z|tar|gz|bz2|iso|dmg)$/i.test(name)) {
    return { type: 'archive', ext: ext.toUpperCase() || 'ZIP', label: '压缩档案', accentColor: '#f59e0b' }
  }
  if (/\.(exe|msi|pkg|apk|appimage|deb|rpm)$/i.test(name)) {
    return { type: 'app', ext: ext.toUpperCase() || 'APP', label: '系统应用', accentColor: '#3b82f6' }
  }
  if (/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt|md|csv)$/i.test(name)) {
    return { type: 'doc', ext: ext.toUpperCase() || 'DOC', label: '文档资料', accentColor: '#10b981' }
  }
  // 磁力默认按视频边下边播（dn 常无后缀，如「走马上任01-08」）；明确非视频后缀已在上方拦截
  if (u.startsWith('magnet:') || u.startsWith('ed2k://')) {
    return { type: 'video', ext: ext.toUpperCase() || 'VIDEO', label: '视频影像', accentColor: '#2563eb' }
  }
  return { type: 'other', ext: ext.toUpperCase() || 'FILE', label: '多维文件', accentColor: '#64748b' }
}

const memoryThumbCache = new Map<string, string>()
const imageElementCache = new Map<string, HTMLImageElement>()
const pendingExtracts = new Set<string>()

export async function resolveTaskThumbnailUrl(
  taskId: string,
  filename: string,
  savePath?: string,
  url?: string,
  coverUrl?: string | null
): Promise<string | null> {
  if (coverUrl) return coverUrl
  const cached = memoryThumbCache.get(taskId)
  if (cached) return cached

  const meta = detectTaskFileType(filename, url)
  if (meta.type === 'image' && url && (url.startsWith('http') || url.startsWith('data:'))) {
    memoryThumbCache.set(taskId, url)
    return url
  }

  const fullPath = savePath ? (savePath.includes('\\') || savePath.includes('/') ? `${savePath}/${filename}`.replace(/\\/g, '/') : savePath) : ''

  if (meta.type === 'video' && fullPath && isTauri()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core')
      const b64 = await invoke<string>('extract_video_thumbnail', { filePath: fullPath, timestampSec: 1.0, width: 240, height: 135 })
      if (b64) {
        memoryThumbCache.set(taskId, b64)
        return b64
      }
    } catch {}
  }

  if (meta.type === 'video' && savePath) {
    const localCached = getCachedVideoThumbnail(savePath)
    if (localCached) {
      memoryThumbCache.set(taskId, localCached)
      return localCached
    }
    if (!pendingExtracts.has(taskId)) {
      pendingExtracts.add(taskId)
      extractVideoThumbnail(savePath, savePath, { time: 1.0, width: 160, height: 160, timeoutMs: 1500 })
        .then((dataUrl) => {
          if (dataUrl) memoryThumbCache.set(taskId, dataUrl)
        })
        .catch(() => {})
    }
  }

  return null
}

export function getTaskThumbnailImage(task: { id: string; filename: string; save_path?: string; url?: string; cover_url?: string | null }): HTMLImageElement | null {
  const thumbUrl = memoryThumbCache.get(task.id) || task.cover_url || null
  if (!thumbUrl) {
    resolveTaskThumbnailUrl(task.id, task.filename, task.save_path, task.url, task.cover_url).then((url) => {
      if (url) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.src = url
        img.onload = () => imageElementCache.set(url, img)
      }
    })
    return null
  }

  const cachedImg = imageElementCache.get(thumbUrl)
  if (cachedImg) return cachedImg.complete && cachedImg.naturalWidth > 0 ? cachedImg : null

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = thumbUrl
  img.onload = () => imageElementCache.set(thumbUrl, img)
  img.onerror = () => imageElementCache.set(thumbUrl, img)
  imageElementCache.set(thumbUrl, img)
  return null
}

export function renderTaskThumbnailPreview(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, size: number,
  task: { id: string; filename: string; save_path?: string; url?: string; cover_url?: string | null },
  brandColor: string = '#2961eb'
) {
  const meta = detectTaskFileType(task.filename, task.url)
  const radius = 8

  ctx.save()
  ctx.beginPath()
  ctx.roundRect(x, y, size, size, radius)
  ctx.clip()

  const loadedImg = getTaskThumbnailImage(task)

  if (loadedImg) {
    const iw = loadedImg.naturalWidth, ih = loadedImg.naturalHeight
    const scale = Math.max(size / iw, size / ih)
    const sw = iw * scale, sh = ih * scale
    const sx = x + (size - sw) / 2, sy = y + (size - sh) / 2
    ctx.drawImage(loadedImg, sx, sy, sw, sh)

    if (meta.type === 'video') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)'
      ctx.fillRect(x, y, size, size)
      const cx = x + size / 2, cy = y + size / 2, pr = 14
      ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'; ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0
      ctx.beginPath(); ctx.moveTo(cx - 3, cy - 5); ctx.lineTo(cx + 6, cy); ctx.lineTo(cx - 3, cy + 5); ctx.closePath()
      ctx.fillStyle = brandColor; ctx.fill()
    }
  } else {
    const bgGrad = ctx.createLinearGradient(x, y, x + size, y + size)
    bgGrad.addColorStop(0, meta.accentColor)
    bgGrad.addColorStop(1, '#0f172a')
    ctx.fillStyle = bgGrad
    ctx.fillRect(x, y, size, size)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.font = 'bold 12px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(meta.ext, x + size / 2, y + size / 2 - 4)

    ctx.font = '9px system-ui, sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
    ctx.fillText(meta.label, x + size / 2, y + size / 2 + 12)
  }

  ctx.restore()
  ctx.beginPath()
  ctx.roundRect(x, y, size, size, radius)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  ctx.lineWidth = 1
  ctx.stroke()
}

export interface UniversalThumbnailViewProps {
  filename: string
  url?: string
  savePath?: string
  coverUrl?: string | null
  size?: number
  class?: string
  onClick?: () => void
}

export const UniversalThumbnailView: Component<UniversalThumbnailViewProps> = (props) => {
  const [thumbUrl, setThumbUrl] = createSignal<string | null>(props.coverUrl || null)
  const meta = () => detectTaskFileType(props.filename, props.url)
  const sizePx = () => props.size || 56

  createTrackedEffect(() => {
    resolveTaskThumbnailUrl(
      props.filename,
      props.filename,
      props.savePath,
      props.url,
      props.coverUrl
    ).then((url) => {
      if (url) setThumbUrl(url)
    })
  })

  return (
    <div
      class={`relative rounded-lg overflow-hidden shrink-0 flex items-center justify-center select-none shadow-sm cursor-pointer transition-transform hover:scale-[1.02] ${props.class || ''}`}
      style={{ width: `${sizePx()}px`, height: `${sizePx()}px`, background: meta().accentColor }}
      onClick={() => props.onClick?.()}
    >
      <Show
        when={thumbUrl()}
        fallback={
          <div class="flex flex-col items-center justify-center p-1 text-center text-white">
            <span class="text-[11px] font-bold tracking-wider">{meta().ext}</span>
            <span class="text-[9px] opacity-75">{meta().label}</span>
          </div>
        }
      >
        {(src) => (
          <>
            <img src={src()} alt={props.filename} class="w-full h-full object-cover" />
            <Show when={meta().type === 'video'}>
              <div class="absolute inset-0 bg-[rgba(0,0,0,0.2)] flex items-center justify-center">
                <div class="w-6 h-6 rounded-full bg-[rgba(255,255,255,0.9)] shadow-md flex items-center justify-center">
                  <span class="i-carbon-play-filled-alt text-blue-600 text-xs ml-0.5" />
                </div>
              </div>
            </Show>
          </>
        )}
      </Show>
    </div>
  )
}

export default UniversalThumbnailView
