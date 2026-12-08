/**
 * QrArtStyler/types.ts — 艺术二维码美化器类型定义
 */
export interface QrStylePreset {
  id: string
  name: string
  colorDark: string
  colorLight: string
  badge: string
}

export interface QrArtStylerProps {
  value: string
  initialColor?: string
  initialSize?: number
  showLogo?: boolean
  logoUrl?: string
  onStyleChange?: (style: { colorDark: string; colorLight: string; size: number }) => void
  class?: string
}
