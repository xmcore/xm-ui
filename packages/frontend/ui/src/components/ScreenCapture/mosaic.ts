/**
 * @xmcore/ui 微信级全景截屏马赛克核心引擎
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { ScreenCapturePoint, ScreenCaptureRect } from './types'

/**
 * 高保真平均色马赛克算法（矩形区域）
 */
export function applyMosaic(
  ctx: CanvasRenderingContext2D,
  rect: ScreenCaptureRect,
  blockSize: number = 8
) {
  const rx = Math.max(0, Math.floor(rect.x))
  const ry = Math.max(0, Math.floor(rect.y))
  const rw = Math.min(ctx.canvas.width - rx, Math.floor(rect.width))
  const rh = Math.min(ctx.canvas.height - ry, Math.floor(rect.height))
  if (rw <= 0 || rh <= 0) return

  const imgData = ctx.getImageData(rx, ry, rw, rh)
  const W = imgData.width
  const H = imgData.height
  const data = imgData.data

  for (let by = 0; by < H; by += blockSize) {
    for (let bx = 0; bx < W; bx += blockSize) {
      const bh = Math.min(blockSize, H - by)
      const bw = Math.min(blockSize, W - bx)
      let r = 0, g = 0, b = 0, a = 0, count = 0

      for (let ny = 0; ny < bh; ny++) {
        for (let nx = 0; nx < bw; nx++) {
          const i = ((by + ny) * W + (bx + nx)) * 4
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          a += data[i + 3]
          count++
        }
      }
      if (count === 0) continue
      const ar = Math.round(r / count)
      const ag = Math.round(g / count)
      const ab = Math.round(b / count)
      const aa = Math.round(a / count)

      for (let ny = 0; ny < bh; ny++) {
        for (let nx = 0; nx < bw; nx++) {
          const i = ((by + ny) * W + (bx + nx)) * 4
          data[i] = ar
          data[i + 1] = ag
          data[i + 2] = ab
          data[i + 3] = aa
        }
      }
    }
  }
  ctx.putImageData(imgData, rx, ry)
}

/**
 * 轨迹笔刷马赛克（沿鼠标涂鸦路径打码，深度对标微信截图）
 */
export function applyBrushMosaic(
  ctx: CanvasRenderingContext2D,
  points: ScreenCapturePoint[],
  radius: number = 16,
  blockSize: number = 8
) {
  if (!points || points.length === 0) return
  let minX = points[0].x, maxX = points[0].x
  let minY = points[0].y, maxY = points[0].y
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }

  const rx = Math.max(0, Math.floor(minX - radius))
  const ry = Math.max(0, Math.floor(minY - radius))
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(maxX + radius) - rx)
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(maxY + radius) - ry)
  if (rw <= 0 || rh <= 0) return

  const imgData = ctx.getImageData(rx, ry, rw, rh)
  const W = imgData.width
  const H = imgData.height
  const data = imgData.data
  const r2 = radius * radius

  for (let by = 0; by < H; by += blockSize) {
    for (let bx = 0; bx < W; bx += blockSize) {
      const cx = rx + bx + blockSize / 2
      const cy = ry + by + blockSize / 2

      let hit = false
      for (let i = 0; i < points.length; i++) {
        const dx = points[i].x - cx
        const dy = points[i].y - cy
        if (dx * dx + dy * dy <= r2) {
          hit = true
          break
        }
      }
      if (!hit) continue

      const bh = Math.min(blockSize, H - by)
      const bw = Math.min(blockSize, W - bx)
      let r = 0, g = 0, b = 0, a = 0, count = 0

      for (let ny = 0; ny < bh; ny++) {
        for (let nx = 0; nx < bw; nx++) {
          const i = ((by + ny) * W + (bx + nx)) * 4
          r += data[i]
          g += data[i + 1]
          b += data[i + 2]
          a += data[i + 3]
          count++
        }
      }
      if (count === 0) continue
      const ar = Math.round(r / count)
      const ag = Math.round(g / count)
      const ab = Math.round(b / count)
      const aa = Math.round(a / count)

      for (let ny = 0; ny < bh; ny++) {
        for (let nx = 0; nx < bw; nx++) {
          const i = ((by + ny) * W + (bx + nx)) * 4
          data[i] = ar
          data[i + 1] = ag
          data[i + 2] = ab
          data[i + 3] = aa
        }
      }
    }
  }
  ctx.putImageData(imgData, rx, ry)
}
