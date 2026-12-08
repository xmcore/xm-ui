import { QrCodeEngine } from './qrcodegen';
import type { QrCodeOptions } from './types';
export async function toCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options?: QrCodeOptions
): Promise<void> {
  if (!canvas || typeof text !== 'string') return

  const eccStr = options?.errorCorrectionLevel || 'M'
  let ecl: QrCodeEngine.Ecc
  switch (eccStr) {
    case 'L': ecl = QrCodeEngine.Ecc.LOW; break
    case 'Q': ecl = QrCodeEngine.Ecc.QUARTILE; break
    case 'H': ecl = QrCodeEngine.Ecc.HIGH; break
    case 'M':
    default:
      ecl = QrCodeEngine.Ecc.MEDIUM
      break
  }

  let qr: QrCodeEngine
  try {
    qr = QrCodeEngine.encodeText(text, ecl)
  } catch (e) {
    console.error('[QRCode] Encoding failed:', e)
    return
  }

  const moduleCount = qr.size
  const margin = options?.margin !== undefined ? options.margin : 2
  const targetWidth = options?.width || 200
  const darkColor = options?.color?.dark || '#000000'
  const lightColor = options?.color?.light || '#ffffff'

  const totalModules = moduleCount + margin * 2
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
  canvas.width = targetWidth * dpr
  canvas.height = targetWidth * dpr
  canvas.style.width = `${targetWidth}px`
  canvas.style.height = `${targetWidth}px`

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.scale(dpr, dpr)

  // 背景
  ctx.fillStyle = lightColor
  ctx.fillRect(0, 0, targetWidth, targetWidth)

  // 前景点阵
  ctx.fillStyle = darkColor
  const cellSize = targetWidth / totalModules

  for (let r = 0; r < moduleCount; r++) {
    for (let c = 0; c < moduleCount; c++) {
      if (qr.getModule(c, r)) {
        const x = (c + margin) * cellSize
        const y = (r + margin) * cellSize
        ctx.fillRect(x, y, cellSize + 0.05, cellSize + 0.05)
      }
    }
  }
}

export async function toDataURL(
  text: string,
  options?: QrCodeOptions
): Promise<string> {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  await toCanvas(canvas, text, options)
  return canvas.toDataURL('image/png')
}
