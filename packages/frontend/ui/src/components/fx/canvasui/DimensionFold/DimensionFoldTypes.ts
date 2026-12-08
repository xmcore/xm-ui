/**
 * @file DimensionFoldTypes.ts
 * @description 3D 粒子大气压强向心挤压场与星轨天体能量核心类型定义
 * 严格遵从单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

export type DimensionFoldMode = 'idle' | 'folding' | 'burst'
export type CompressOptionMode = 'wechat' | 'balanced' | 'extreme'

export interface CompressionNodeItem {
  id: 'wechat' | 'balanced' | 'extreme' | 'source' | 'folder' | 'launch' | 'play'
  angle: number
  label: string
  subLabel: string
  active?: boolean
  color: string
  x: number
  y: number
  radius: number
  hitW: number
  hitH: number
}

export interface DimensionFoldOptions {
  mode?: DimensionFoldMode
  progress?: number
  outerRadiusRatio?: number
  innerRadiusRatio?: number
  primaryColor?: string
  accentColor?: string
  interactive?: boolean
  compressMode?: CompressOptionMode
  mediaInfo?: { fileName?: string; fileSizeBytes?: number; width?: number; height?: number } | null
  outputPath?: string
  estBytes?: number
  savedPercent?: number
  hasVideo?: boolean
  isPlaying?: boolean
  onModeChange?: (mode: CompressOptionMode) => void
  onPickFile?: () => void
  onSelectExportDir?: () => void
  onStartCompress?: () => void
  onCancelCompress?: () => void
  onTogglePlay?: () => void
  onTick?: (smoothProgress: number, shakeX: number, shakeY: number) => void
}

export interface VortexParticle {
  angle: number
  distance: number
  speed: number
  radialSpeed: number
  size: number
  alpha: number
  color: string
  z: number
  phase: number
}

export interface StarDust {
  x: number
  y: number
  size: number
  alpha: number
  twinkleSpeed: number
}

export interface PressureJet {
  id: number
  progress: number
  speed: number
  angle: number
  spread: number
  color: string
  size: number
}

export interface CollisionSpark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface ClickRipple {
  x: number
  y: number
  radius: number
  maxRadius: number
  color: string
  alpha: number
}
