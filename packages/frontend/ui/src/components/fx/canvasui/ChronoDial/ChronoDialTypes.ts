/**
 * @file ChronoDialTypes.ts
 * @description 时空星盘 (Chrono-Dial) 极坐标精密仪规核心类型与时间换算工具
 * 严格遵循单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

export type ChronoDialMode = 'idle' | 'cutting' | 'completed'

export interface RingFilmstripFrame {
  timestampSec: number
  imageData: string
  width?: number
  height?: number
}

export interface ChronoDialOptions {
  duration?: number
  startSec?: number
  endSec?: number
  currentTime?: number
  keyframes?: number[]
  thumbnails?: RingFilmstripFrame[]
  mode?: ChronoDialMode
  cutProgress?: number
  primaryColor?: string
  accentColor?: string
  startColor?: string
  endColor?: string
  interactive?: boolean
  onRangeChange?: (startSec: number, endSec: number) => void
  onSeek?: (sec: number) => void
  onHoverKeyframe?: (sec: number | null) => void
  onThumbnailClick?: (sec: number) => void
  onThumbnailHover?: (sec: number | null, imageData?: string | null) => void
  onThumbnailSnap?: (sec: number) => void
  onSnapStart?: () => void
  onSnapEnd?: () => void
  onTogglePlay?: () => void
  onDragStateChange?: (isDragging: boolean) => void
}

export interface DialParticle {
  angle: number
  radius: number
  speed: number
  size: number
  alpha: number
  color: string
  tilt: number
  z: number
}

export interface PhotonPulse {
  progress: number
  speed: number
  size: number
  alpha: number
}

export interface CaliperHitInfo {
  type: 'start' | 'end' | 'snapStart' | 'snapEnd'
  angle: number
}

export function formatChronoTime(sec: number): string {
  if (isNaN(sec) || sec < 0) sec = 0
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  const ms = Math.floor((sec % 1) * 10)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`
}

export function timeToDialAngle(sec: number, duration: number): number {
  const dur = Math.max(0.001, duration)
  return -Math.PI / 2 + (Math.max(0, Math.min(sec, dur)) / dur) * (Math.PI * 2)
}

export function dialAngleToTime(angle: number, duration: number): number {
  let norm = (angle + Math.PI / 2) % (Math.PI * 2)
  if (norm < 0) norm += Math.PI * 2
  return (norm / (Math.PI * 2)) * duration
}

/** 星盘基准半径与视口最小边长的黄金同轴比例 (保证两圈扇形与最外层工具栏100%全景收纳不溢出视口) */
export const DIAL_RADIUS_RATIO = 0.27

