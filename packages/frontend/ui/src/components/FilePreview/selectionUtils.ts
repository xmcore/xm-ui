/**
 * selectionUtils.ts — 微信级图片文字框选、碰撞检测与几何计算辅助
 * 严格遵循星码行空规范：单文件 ≤ 300 行限额 (铁律 35)
 */
import type { OcrOverlayBox } from './types'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface SelectionRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 两个 2D 矩形 AABB 相交碰撞检测
 */
export function isRectIntersect(
  r1: SelectionRect,
  r2: SelectionRect
): boolean {
  return !(
    r2.x > r1.x + r1.width ||
    r2.x + r2.width < r1.x ||
    r2.y > r1.y + r1.height ||
    r2.y + r2.height < r1.y
  )
}

/**
 * 将任意起止坐标归一化为标准的正向几何矩形
 */
export function normalizeRect(x1: number, y1: number, x2: number, y2: number): SelectionRect {
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1),
  }
}

/**
 * 根据框选矩形筛选命中的 OCR 文字块，并按自然阅读顺序（从上至下、从左至右）排序
 */
export function filterAndSortIntersectedBoxes(
  selection: SelectionRect,
  boxes: OcrOverlayBox[],
  containerWidth: number,
  containerHeight: number,
  naturalWidth: number,
  naturalHeight: number
): OcrOverlayBox[] {
  if (containerWidth <= 0 || containerHeight <= 0 || naturalWidth <= 0 || naturalHeight <= 0) {
    return []
  }

  const scaleX = containerWidth / naturalWidth
  const scaleY = containerHeight / naturalHeight

  const matched = boxes.filter((box) => {
    const boxDomRect: SelectionRect = {
      x: box.x * scaleX,
      y: box.y * scaleY,
      width: box.width * scaleX,
      height: box.height * scaleY,
    }
    return isRectIntersect(selection, boxDomRect)
  })

  // 按阅读顺序排序：行距相差大于半行高度优先按 y 排序，同行按 x 排序
  return matched.sort((a, b) => {
    const lineDiff = a.y - b.y
    const avgHeight = (a.height + b.height) / 2
    if (Math.abs(lineDiff) > avgHeight * 0.5) {
      return lineDiff
    }
    return a.x - b.x
  })
}

/**
 * 跨浏览器安全复制文本至系统剪贴板
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  const trimmed = text.trim()
  if (!trimmed) return false
  
    try {
    await writeSystemClipboardText(trimmed).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      return true
    } catch {}

  if (typeof document !== 'undefined') {
    try {
      const el = document.createElement('textarea')
      el.value = trimmed
      el.style.position = 'fixed'
      el.style.opacity = '0'
      el.style.pointerEvents = 'none'
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
      return true
    } catch {}
  }

  return false
}
