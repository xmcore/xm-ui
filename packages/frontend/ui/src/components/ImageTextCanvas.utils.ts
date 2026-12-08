/**
 * ImageTextCanvas 类型定义与绘制辅助工具
 */
export interface TextLayer {
  id: string
  text: string
  x: number // 相对底图水平位置 (0~1)
  y: number // 相对底图垂直位置 (0~1)
  fontSize: number
  fontColor: string
  fontFamily?: string
  overlayEnabled: boolean
  overlayOpacity: number // 0~100
  textAlign: 'left' | 'center' | 'right'
  maxWidthPercent: number // 0~1
  rotate?: number
  pathType?: 'linear' | 'arch' | 'wave' | 'bezier' | 'custom'
  pathCurve?: number // 弯曲程度 -100 ~ 100
  customPath?: { x: number, y: number }[]
}
export interface ImageTextCanvasAPI {
  exportAsBlob: (format?: string, quality?: number, customLayers?: TextLayer[]) => Promise<Blob>
  exportAsDataUrl: (format?: string, quality?: number, customLayers?: TextLayer[]) => string
}
export interface ImageTextCanvasProps {
  imageUrl: string
  layers: TextLayer[]
  selectedLayerId?: string | null
  aspectRatio?: 'original' | '1:1' | '16:9' | '9:16'
  imageFit?: 'contain' | 'cover' | 'fill'
  bgScale?: number
  bgX?: number
  bgY?: number
  bgRotate?: number
  onBgTransformChange?: (t: { scale: number, x: number, y: number, rotate: number }) => void
  onLayerChange?: (layer: TextLayer) => void
  onLayerSelect?: (layerId: string | null) => void
  onLayerRemove?: (id: string) => void
  onAspectRatioChange?: (ratio: 'original' | '1:1' | '16:9' | '9:16') => void
  onImageFitChange?: (fit: 'contain' | 'cover' | 'fill') => void
  onContextMenu?: (e: MouseEvent, layerId: string) => void
  onAddLayer?: (layer: TextLayer) => void
  isDrawingPath?: boolean
  onDrawingPathComplete?: (points: { x: number, y: number }[]) => void
  class?: string
  ref?: (api: ImageTextCanvasAPI) => void
}
export const DEFAULT_FONT = '"Microsoft YaHei", "PingFang SC", sans-serif'

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  for (const para of text.split('\n')) {
    if (!para) { lines.push(''); continue }
    let remaining = para
    while (remaining.length > 0) {
      let lo = 1, hi = remaining.length, fit = 1
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2)
        if (ctx.measureText(remaining.slice(0, mid)).width <= maxWidth) { fit = mid; lo = mid + 1 }
        else { hi = mid - 1 }
      }
      lines.push(remaining.slice(0, fit))
      remaining = remaining.slice(fit)
    }
  }
  return lines
}

export function getPathPoint(t: number, W_max: number, curve: number, type: 'arch' | 'wave' | 'bezier'): { x: number, y: number, angle: number } {
  const H = curve * (W_max * 0.005)
  if (type === 'arch') {
    const x = (t - 0.5) * W_max, y = 4 * H * t * (1 - t)
    return { x, y, angle: Math.atan2(4 * H * (1 - 2 * t), W_max) }
  } else if (type === 'wave') {
    const x = (t - 0.5) * W_max, y = H * Math.sin(2 * Math.PI * t)
    return { x, y, angle: Math.atan2(2 * Math.PI * H * Math.cos(2 * Math.PI * t), W_max) }
  } else {
    const p0x = -W_max / 2, p1x = -W_max / 4, p1y = H, p2x = W_max / 4, p2y = -H, p3x = W_max / 2
    const mt = 1 - t, mt2 = mt * mt, t2 = t * t
    const x = mt2 * mt * p0x + 3 * mt2 * t * p1x + 3 * mt * t2 * p2x + t2 * t * p3x
    const y = 3 * mt2 * t * p1y + 3 * mt * t2 * p2y
    const dx = 3 * mt2 * (p1x - p0x) + 6 * mt * t * (p2x - p1x) + 3 * t2 * (p3x - p2x)
    const dy = 3 * mt2 * p1y + 6 * mt * t * (p2y - p1y) + 3 * t2 * (-p2y)
    return { x, y, angle: Math.atan2(dy, dx) }
  }
}

export function getCustomPathPoint(t: number, pts: { x: number, y: number }[]): { x: number, y: number, angle: number } {
  if (pts.length === 0) return { x: 0, y: 0, angle: 0 }
  if (pts.length === 1) return { x: pts[0].x, y: pts[0].y, angle: 0 }
  const accum: number[] = [0]
  for (let i = 0; i < pts.length - 1; i++) {
    accum.push(accum[accum.length - 1] + Math.hypot(pts[i+1].x - pts[i].x, pts[i+1].y - pts[i].y))
  }
  const total = accum[accum.length - 1], s = Math.max(0, Math.min(1, t)) * total
  if (total === 0) return { x: pts[0].x, y: pts[0].y, angle: 0 }
  let idx = 0
  for (let i = 0; i < accum.length - 1; i++) {
    if (s <= accum[i+1]) { idx = i; break }
  }
  const pA = pts[idx], pB = pts[idx+1], segLen = accum[idx+1] - accum[idx], ratio = segLen === 0 ? 0 : (s - accum[idx]) / segLen
  return { x: pA.x + (pB.x - pA.x) * ratio, y: pA.y + (pB.y - pA.y) * ratio, angle: Math.atan2(pB.y - pA.y, pB.x - pA.x) }
}

export function hitTestLayer(ctx: CanvasRenderingContext2D, layer: TextLayer, imgW: number, imgH: number, clickX: number, clickY: number): boolean {
  const lx = layer.x * imgW, ly = layer.y * imgH, fs = layer.fontSize
  ctx.font = `bold ${fs}px ${layer.fontFamily || DEFAULT_FONT}`
  const maxW = layer.maxWidthPercent * imgW
  const dx = clickX - lx, dy = clickY - ly, rad = ((layer.rotate || 0) * Math.PI) / 180
  const rx = dx * Math.cos(-rad) - dy * Math.sin(-rad), ry = dx * Math.sin(-rad) + dy * Math.cos(-rad)

  if (layer.pathType === 'custom' && layer.customPath) {
    const pts = layer.customPath.map(p => ({ x: p.x * imgW, y: p.y * imgH }))
    const chars = [...layer.text.replace(/\n/g, ' ')]
    const charWidths = chars.map(c => ctx.measureText(c).width), W_total = charWidths.reduce((a, b) => a + b, 0)
    let accum = 0
    for (let i = 0; i < pts.length - 1; i++) accum += Math.hypot(pts[i+1].x - pts[i].x, pts[i+1].y - pts[i].y)
    let startT = 0.5 - W_total / (2 * accum)
    if (layer.textAlign === 'left') startT = 0
    else if (layer.textAlign === 'right') startT = 1 - W_total / accum
    let currentS = 0
    for (let i = 0; i < chars.length; i++) {
      const cw = charWidths[i], pos = currentS + cw / 2; currentS += cw
      const { x, y } = getCustomPathPoint(startT + pos / accum, pts)
      if (Math.hypot(rx - x, ry - y) <= fs * 0.8 + 8) return true
    }
    return false
  } else if (layer.pathType && layer.pathType !== 'linear' && layer.pathType !== 'custom') {
    const chars = [...layer.text.replace(/\n/g, ' ')]
    const charWidths = chars.map(c => ctx.measureText(c).width), W_total = charWidths.reduce((a, b) => a + b, 0)
    let startT = 0.5 - W_total / (2 * maxW)
    if (layer.textAlign === 'left') startT = 0
    else if (layer.textAlign === 'right') startT = 1 - W_total / maxW
    let currentS = 0
    for (let i = 0; i < chars.length; i++) {
      const cw = charWidths[i], pos = currentS + cw / 2; currentS += cw
      const { x, y } = getPathPoint(startT + pos / maxW, maxW, layer.pathCurve || 0, layer.pathType)
      if (Math.hypot(rx - x, ry - y) <= fs * 0.8 + 8) return true
    }
    return false
  } else {
    const lines = wrapText(ctx, layer.text, maxW), blockH = lines.length * fs * 1.4
    let maxLineW = 0
    for (const line of lines) maxLineW = Math.max(maxLineW, ctx.measureText(line).width)
    const pad = 12
    let boxLeft = -pad
    if (layer.textAlign === 'center') boxLeft = -maxLineW / 2 - pad
    else if (layer.textAlign === 'right') boxLeft = -maxLineW - pad
    return rx >= boxLeft && rx <= boxLeft + maxLineW + pad * 2 && ry >= -fs - pad / 2 && ry <= -fs - pad / 2 + blockH + pad
  }
}

export function getExportDimensions(image: HTMLImageElement, fit: 'contain' | 'cover' | 'fill' = 'cover', ratio: 'original' | '1:1' | '16:9' | '9:16' = 'original') {
  if (ratio === 'original') return { w: image.width, h: image.height }
  const r = ratio === '1:1' ? 1 : ratio === '16:9' ? 16 / 9 : 9 / 16, imgAspect = image.width / image.height
  let tw = image.width, th = image.height
  if (fit === 'cover') {
    if (r > imgAspect) th = tw / r; else { th = image.height; tw = th * r }
  } else if (fit === 'contain') {
    if (r > imgAspect) { th = image.height; tw = th * r } else th = tw / r
  } else { tw = image.width; th = tw / r }
  return { w: Math.round(tw), h: Math.round(th) }
}

export function hitTestRotateHandle(ctx: CanvasRenderingContext2D, layer: TextLayer, canvasW: number, canvasH: number, clickX: number, clickY: number): boolean {
  const fs = layer.fontSize
  ctx.font = `bold ${fs}px ${layer.fontFamily || DEFAULT_FONT}`
  const isCurve = layer.pathType && layer.pathType !== 'linear'
  let maxLineW = 0
  if (layer.pathType === 'custom' && layer.customPath) {
    const chars = [...layer.text.replace(/\n/g, ' ')]
    maxLineW = chars.map(c => ctx.measureText(c).width).reduce((a, b) => a + b, 0)
  } else if (isCurve) {
    const chars = [...layer.text.replace(/\n/g, ' ')]
    maxLineW = chars.map(c => ctx.measureText(c).width).reduce((a, b) => a + b, 0)
  } else {
    const lines = wrapText(ctx, layer.text, layer.maxWidthPercent * canvasW)
    for (const line of lines) maxLineW = Math.max(maxLineW, ctx.measureText(line).width)
  }
  const pad = 6
  let boxLeftRelative = -pad
  if (layer.textAlign === 'center') boxLeftRelative = -maxLineW / 2 - pad
  else if (layer.textAlign === 'right') boxLeftRelative = -maxLineW - pad
  const handleX = boxLeftRelative + (maxLineW + pad * 2) / 2
  const maxW = layer.maxWidthPercent * canvasW
  
  let finalBoxTop = -fs - pad / 2
  if (layer.pathType === 'custom' && layer.customPath) {
    const pts = layer.customPath.map(p => ({ x: p.x * maxW, y: p.y * canvasH }))
    const ys = pts.map(p => p.y), minY = Math.min(...ys)
    finalBoxTop = minY - fs - pad / 2
  } else if (isCurve) {
    const H_curve = (layer.pathCurve || 0) * (maxW * 0.005)
    finalBoxTop = H_curve >= 0 ? -fs - pad / 2 : -fs - pad / 2 + H_curve
  }
  const handleY = finalBoxTop - 20

  const lx = layer.x * canvasW, ly = layer.y * canvasH, rad = ((layer.rotate || 0) * Math.PI) / 180
  const hx = lx + handleX * Math.cos(rad) - handleY * Math.sin(rad)
  const hy = ly + handleX * Math.sin(rad) + handleY * Math.cos(rad)
  return Math.hypot(clickX - hx, clickY - hy) <= 12
}

export function hitTestScaleHandle(ctx: CanvasRenderingContext2D, layer: TextLayer, canvasW: number, canvasH: number, clickX: number, clickY: number): number {
  const fs = layer.fontSize
  ctx.font = `bold ${fs}px ${layer.fontFamily || DEFAULT_FONT}`
  const isCurve = layer.pathType && layer.pathType !== 'linear'
  let maxLineW = 0, blockH = fs * 1.4
  if (layer.pathType === 'custom' && layer.customPath) {
    const chars = [...layer.text.replace(/\n/g, ' ')]
    maxLineW = chars.map(c => ctx.measureText(c).width).reduce((a, b) => a + b, 0)
  } else if (isCurve) {
    const chars = [...layer.text.replace(/\n/g, ' ')]
    maxLineW = chars.map(c => ctx.measureText(c).width).reduce((a, b) => a + b, 0)
  } else {
    const lines = wrapText(ctx, layer.text, layer.maxWidthPercent * canvasW)
    for (const line of lines) maxLineW = Math.max(maxLineW, ctx.measureText(line).width)
    blockH = lines.length * fs * 1.4
  }
  const pad = 6
  const boxLeft = layer.textAlign === 'center' ? -maxLineW / 2 - pad : layer.textAlign === 'right' ? -maxLineW - pad : -pad
  const boxW = maxLineW + pad * 2, boxTop = -fs - pad / 2
  let finalBoxTop = boxTop, finalBoxH = blockH + pad
  if (layer.pathType === 'custom' && layer.customPath) {
    const pts = layer.customPath.map(p => ({ x: p.x * layer.maxWidthPercent * canvasW, y: p.y * canvasH }))
    const ys = pts.map(p => p.y), minY = Math.min(...ys), maxY = Math.max(...ys)
    finalBoxTop = minY - fs - pad / 2
    finalBoxH = (maxY - minY) + fs * 1.4 + pad
  } else if (isCurve) {
    const H_curve = (layer.pathCurve || 0) * (layer.maxWidthPercent * canvasW * 0.005)
    finalBoxTop = H_curve >= 0 ? boxTop : boxTop + H_curve
    finalBoxH = Math.abs(H_curve) + blockH + pad
  }

  const lx = layer.x * canvasW, ly = layer.y * canvasH, rad = ((layer.rotate || 0) * Math.PI) / 180
  const corners = [
    [boxLeft, finalBoxTop],
    [boxLeft + boxW, finalBoxTop],
    [boxLeft, finalBoxTop + finalBoxH],
    [boxLeft + boxW, finalBoxTop + finalBoxH]
  ]
  for (let i = 0; i < 4; i++) {
    const [cx, cy] = corners[i]
    const hx = lx + cx * Math.cos(rad) - cy * Math.sin(rad)
    const hy = ly + cx * Math.sin(rad) + cy * Math.cos(rad)
    if (Math.hypot(clickX - hx, clickY - hy) <= 12) return i
  }
  return -1
}

export function getBgImageDimensions(image: HTMLImageElement, w: number, h: number, fit: 'contain' | 'cover' | 'fill') {
  const imgAspect = image.width / image.height, canvasAspect = w / h
  if (fit === 'fill') return { drawW: w, drawH: h }
  const useWidth = (fit === 'cover' && canvasAspect > imgAspect) || (fit === 'contain' && canvasAspect <= imgAspect)
  return useWidth ? { drawW: w, drawH: w / imgAspect } : { drawW: h * imgAspect, drawH: h }
}

export function hitTestBgRotateHandle(image: HTMLImageElement, w: number, h: number, bgX: number, bgY: number, bgScale: number, bgRotate: number, fit: 'contain' | 'cover' | 'fill', clickX: number, clickY: number, dpr: number): boolean {
  const { drawH } = getBgImageDimensions(image, w, h, fit)
  const cx = (w / 2 + bgX * w) * dpr, cy = (h / 2 + bgY * h) * dpr, rad = (bgRotate * Math.PI) / 180
  const pad = 4 * dpr
  const ly = (-(drawH * dpr) / 2 - pad) * bgScale - 20 * dpr
  const hx = cx - ly * Math.sin(rad), hy = cy + ly * Math.cos(rad)
  return Math.hypot(clickX - hx, clickY - hy) <= 12 * dpr
}

export function hitTestBgScaleHandles(image: HTMLImageElement, w: number, h: number, bgX: number, bgY: number, bgScale: number, bgRotate: number, fit: 'contain' | 'cover' | 'fill', clickX: number, clickY: number, dpr: number): number {
  const { drawW, drawH } = getBgImageDimensions(image, w, h, fit)
  const cx = (w / 2 + bgX * w) * dpr, cy = (h / 2 + bgY * h) * dpr, rad = (bgRotate * Math.PI) / 180
  const pad = 4 * dpr
  const halfW = ((drawW * dpr) / 2 + pad) * bgScale, halfH = ((drawH * dpr) / 2 + pad) * bgScale
  const localCorners = [[-halfW, -halfH], [halfW, -halfH], [-halfW, halfH], [halfW, halfH]]
  for (let i = 0; i < 4; i++) {
    const [lx, ly] = localCorners[i]
    const hx = cx + lx * Math.cos(rad) - ly * Math.sin(rad)
    const hy = cy + lx * Math.sin(rad) + ly * Math.cos(rad)
    if (Math.hypot(clickX - hx, clickY - hy) <= 12 * dpr) return i
  }
  return -1
}

export const CANVAS_CHECKERBOARD_STYLE = {
  'background-color': '#ffffff',
  'background-image': 'linear-gradient(45deg,#f3f3f3 25%,transparent 25%,transparent 75%,#f3f3f3 75%),linear-gradient(45deg,#f3f3f3 25%,#ffffff 25%,#ffffff 75%,#f3f3f3 75%)',
  'background-size': '16px 16px',
  'background-position': '0 0, 8px 8px',
} as const;

export function createDefaultTextLayer(): TextLayer {
  return {
    id: `manual-${Date.now()}`, text: '自定义文字', x: 0.5, y: 0.5, fontSize: 36, fontColor: '#FFFFFF',
    fontFamily: '"Microsoft YaHei", "PingFang SC", sans-serif', overlayEnabled: true, overlayOpacity: 50, textAlign: 'center', maxWidthPercent: 0.85,
  };
}
