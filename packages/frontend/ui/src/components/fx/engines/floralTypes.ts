/**
 * 花境流光 (Floral Radiance) - 花卉几何结构与主题配色配置
 * 遵循大仓规范：零表情符号、类型安全、单文件 < 300 行
 */

export type FloralTheme = 'crimson_joy' | 'golden_radiance' | 'azure_serenity' | 'pearl_pure'

export interface FlowerPetalColor {
  petalBase: string
  petalTip: string
  center: string
  pistil: string
  shadow: string
  glow: string
}

export const FLORAL_PALETTES: Record<FloralTheme, FlowerPetalColor[]> = {
  // 岁岁绯红 (抖音 18w 赞爆款红花)
  crimson_joy: [
    { petalBase: '#b91c1c', petalTip: '#ef4444', center: '#7f1d1d', pistil: '#fef08a', shadow: 'rgba(30,10,10,0.6)', glow: '#f87171' },
    { petalBase: '#c2410c', petalTip: '#f97316', center: '#9a3412', pistil: '#fef9c3', shadow: 'rgba(30,15,10,0.6)', glow: '#fb923c' },
    { petalBase: '#991b1b', petalTip: '#dc2626', center: '#450a0a', pistil: '#fde047', shadow: 'rgba(25,5,5,0.6)', glow: '#ef4444' },
    { petalBase: '#e11d48', petalTip: '#fb7185', center: '#881337', pistil: '#ffffff', shadow: 'rgba(35,10,20,0.6)', glow: '#fda4af' },
  ],
  // 浮光暖金 (抖音 1w 赞爆款金菊)
  golden_radiance: [
    { petalBase: '#ca8a04', petalTip: '#facc15', center: '#854d0e', pistil: '#fef08a', shadow: 'rgba(30,25,10,0.6)', glow: '#fde047' },
    { petalBase: '#d97706', petalTip: '#fbbf24', center: '#92400e', pistil: '#fffbeb', shadow: 'rgba(30,20,10,0.6)', glow: '#fcd34d' },
    { petalBase: '#a16207', petalTip: '#eab308', center: '#713f12', pistil: '#fef9c3', shadow: 'rgba(25,20,5,0.6)', glow: '#facc15' },
    { petalBase: '#b45309', petalTip: '#f59e0b', center: '#78350f', pistil: '#ffffff', shadow: 'rgba(28,18,8,0.6)', glow: '#fbbf24' },
  ],
  // 琉璃幽蓝 (夜境空灵星蓝)
  azure_serenity: [
    { petalBase: '#1d4ed8', petalTip: '#60a5fa', center: '#1e3a8a', pistil: '#bfdbfe', shadow: 'rgba(10,15,35,0.6)', glow: '#93c5fd' },
    { petalBase: '#0284c7', petalTip: '#38bdf8', center: '#075985', pistil: '#e0f2fe', shadow: 'rgba(10,25,35,0.6)', glow: '#7dd3fc' },
    { petalBase: '#4338ca', petalTip: '#818cf8', center: '#312e81', pistil: '#e0e7ff', shadow: 'rgba(15,10,35,0.6)', glow: '#a5b4fc' },
    { petalBase: '#0f766e', petalTip: '#2dd4bf', center: '#134e4a', pistil: '#ccfbf1', shadow: 'rgba(10,25,25,0.6)', glow: '#5eead4' },
  ],
  // 皎洁玉白 (雪白茉莉素雅)
  pearl_pure: [
    { petalBase: '#cbd5e1', petalTip: '#ffffff', center: '#94a3b8', pistil: '#fef08a', shadow: 'rgba(15,20,25,0.6)', glow: '#f8fafc' },
    { petalBase: '#e2e8f0', petalTip: '#ffffff', center: '#64748b', pistil: '#facc15', shadow: 'rgba(15,20,30,0.6)', glow: '#ffffff' },
    { petalBase: '#f1f5f9', petalTip: '#ffffff', center: '#475569', pistil: '#fde047', shadow: 'rgba(20,20,25,0.6)', glow: '#ffffff' },
    { petalBase: '#d4d4d8', petalTip: '#fafafa', center: '#71717a', pistil: '#fef08a', shadow: 'rgba(20,20,20,0.6)', glow: '#ffffff' },
  ],
}

export interface FlowerInstance {
  x: number
  y: number
  baseX: number
  baseY: number
  scale: number
  layer: number // 0: 远景深色微缩, 1: 中景主花, 2: 近景特写
  rotation: number
  petalCount: number
  palette: FlowerPetalColor
  swayPhase: number
  swaySpeed: number
  currentSway: number
  vx: number
  vy: number
}
