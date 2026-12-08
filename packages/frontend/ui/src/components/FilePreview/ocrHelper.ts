/**
 * ocrHelper.ts — 全局文件预览图片文字图层 OCR 调度辅助器
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import type { OcrOverlayBox } from './types'
import { toast } from '../Toast'

let downloadAnnounced = false

function invokeError(error: unknown): string {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  return '文字识别失败'
}

// 图片 OCR 结果内存缓存 (避免同张图片多次重复触发 OCR)
const ocrMemoryCache = new Map<string, OcrOverlayBox[]>()

/**
 * 将各类图片 URL (blob/http/data) 安全转换为 Base64 DataURL
 */
export async function imageUrlToDataUrl(url: string): Promise<string> {
  if (url.startsWith('data:')) return url
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error('图片被源站拒绝，暂时无法识别')
    const contentType = (res.headers.get('content-type') || '').toLowerCase()
    if (contentType && !contentType.startsWith('image/') && !contentType.includes('octet-stream')) {
      throw new Error('图片被源站拒绝，暂时无法识别')
    }
    const blob = await res.blob()
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onloadend = () => resolve(reader.result as string)
      reader.onerror = reject
      reader.readAsDataURL(blob)
    })
  } catch (err) {
    console.warn('[ocrHelper] 图片转 DataURL 失败:', err)
    if (err instanceof Error && err.message) throw err
    return ''
  }
}

/**
 * 从图片 URL 识别文字行及其空间几何外接边界矩形。
 * 桌面端先确保 PP-OCRv5 就绪，再识别；不把系统 WinRT 结果当作划词结果。
 */
export async function recognizeImageOverlayBoxes(imageUrl: string): Promise<OcrOverlayBox[]> {
  if (!imageUrl) return []
  if (ocrMemoryCache.has(imageUrl)) {
    return ocrMemoryCache.get(imageUrl) || []
  }

  if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
    const dataUrl = await imageUrlToDataUrl(imageUrl)
    if (!dataUrl) throw new Error('读取图片失败')
    const { invoke } = await import('@tauri-apps/api/core')
    const engine = await invoke<string>('ocr_preview_engine').catch(() => 'need_download')
    if (engine === 'need_download' && !downloadAnnounced) {
      downloadAnnounced = true
      toast.info('首次划词正在下载高精度识别模型，请稍候')
    }
    const rawBoxes = await invoke<any[]>('ocr_recognize_data_url', { dataUrl }).catch((error: unknown) => {
      throw new Error(invokeError(error))
    })
    const boxes = mapOverlayBoxes(Array.isArray(rawBoxes) ? rawBoxes : [])
    if (boxes.length > 0) ocrMemoryCache.set(imageUrl, boxes)
    return boxes
  }

  if (typeof window !== 'undefined' && 'TextDetector' in window) {
    try {
      const img = new Image()
      img.src = imageUrl
      await img.decode()
      const detector = new (window as any).TextDetector()
      const detected = await detector.detect(img)
      const boxes = mapOverlayBoxes(Array.isArray(detected) ? detected.map((item: any) => ({
        text: item.rawValue || item.text || '',
        x: item.boundingBox?.x || 0,
        y: item.boundingBox?.y || 0,
        width: item.boundingBox?.width || 0,
        height: item.boundingBox?.height || 0,
      })) : [])
      if (boxes.length > 0) ocrMemoryCache.set(imageUrl, boxes)
      return boxes
    } catch (e) {
      console.warn('[ocrHelper] Web TextDetector 失败:', e)
    }
  }

  return []
}

function mapOverlayBoxes(rawBoxes: any[]): OcrOverlayBox[] {
  return rawBoxes
    .map((b) => {
      let x = 0
      let y = 0
      let width = 0
      let height = 0
      if (b.bounds) {
        const tl = b.bounds.top_left || { x: 0, y: 0 }
        const tr = b.bounds.top_right || { x: 0, y: 0 }
        const bl = b.bounds.bottom_left || { x: 0, y: 0 }
        x = tl.x
        y = tl.y
        width = Math.max(0, tr.x - tl.x)
        height = Math.max(0, bl.y - tl.y)
      } else if (b.bounding_box) {
        x = b.bounding_box.x || 0
        y = b.bounding_box.y || 0
        width = b.bounding_box.width || 0
        height = b.bounding_box.height || 0
      } else {
        x = b.x || 0
        y = b.y || 0
        width = b.w || b.width || 0
        height = b.h || b.height || 0
      }
      return { text: (b.text || b.t || '').trim(), x, y, width, height }
    })
    .filter((b) => b.text && b.width > 0 && b.height > 0)
}
