/**
 * @xmcore/ui 微信级全景截屏核心类型契约
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */

export type ScreenCaptureToolType =
  | 'none'
  | 'rect'
  | 'ellipse'
  | 'emoji'
  | 'arrow'
  | 'brush'
  | 'mosaic'
  | 'text'
  | 'translate'
  | 'ocr'
  | 'scroll'

export interface ScreenCapturePoint {
  x: number
  y: number
}

export interface ScreenCaptureRect {
  x: number
  y: number
  width: number
  height: number
}

export type ScreenCaptureHandleType = 'tl' | 'tc' | 'tr' | 'mr' | 'br' | 'bc' | 'bl' | 'ml'

export interface ScreenCaptureDrawItem {
  id: string
  tool: ScreenCaptureToolType
  color: string
  lineWidth: number
  fontSize?: number
  points?: ScreenCapturePoint[]
  rect?: ScreenCaptureRect
  text?: string
  fill?: boolean
}

export interface ScreenCapturePinItem {
  id: string
  dataUrl: string
  x: number
  y: number
  width: number
  height: number
  scale: number
  opacity: number
  zIndex: number
}

export interface ScreenCaptureResult {
  dataUrl: string
  width: number
  height: number
  rect: ScreenCaptureRect
}

export interface ScreenCaptureOverlayProps {
  open: boolean
  desktopImage?: string | null
  detectedWindows?: Array<{ x: number; y: number; w: number; h: number }>
  screenBounds?: { left: number; top: number; width: number; height: number }
  playAudio?: boolean
  onClose: () => void
  onSuccess?: (result: ScreenCaptureResult) => void
  onPin?: (pin: ScreenCapturePinItem) => void
  onOcr?: (dataUrl: string) => void
  onTranslate?: (dataUrl: string) => void
}

export interface ScrollCaptureSidebarProps {
  visible: boolean
  rect?: ScreenCaptureRect | null
  thumbnailUrl?: string | null
  totalHeight: number
  loading?: boolean
  isDuplicate?: boolean
  onStepDown?: () => void
  onConfirm: () => void
  onCancel: () => void
}
