/**
 * 幻境灵壁 - 梵高之树 (Van Gogh Swirl Tree / 生命之树) 类型与常数定义
 * 遵循规范：零 Emoji、单文件 < 300 行死锁红线
 */

export interface VanGoghSpiralNode {
  x: number
  y: number
  baseX: number
  baseY: number
  radius: number
  rotation: number
  spinSpeed: number
  arms: number
  swirlDensity: number
  primaryColor: string
  secondaryColor: string
  accentColor: string
  strokeWidth: number
  pulsePhase: number
}

export interface TreeBranch {
  startX: number
  startY: number
  cp1X: number
  cp1Y: number
  cp2X: number
  cp2Y: number
  endX: number
  endY: number
  thickness: number
  color: string
}

export interface SwirlLeafParticle {
  nodeIndex: number
  angle: number
  dist: number
  speed: number
  size: number
  color: string
  opacity: number
  wobblePhase: number
}

export interface AmbientFloatingLeaf {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotSpeed: number
  size: number
  color: string
  opacity: number
}

export interface VanGoghTreeConfig {
  spiralCount?: number
  ambientLeafCount?: number
  windIntensity?: number
  sunlightIntensity?: number
}

export const VAN_GOGH_CANOPY_PALETTE = [
  { primary: '#84cc16', secondary: '#4d7c0f', accent: '#bef264' }, // 鲜亮柠绿
  { primary: '#22c55e', secondary: '#15803d', accent: '#86efac' }, // 翡翠春绿
  { primary: '#16a34a', secondary: '#14532d', accent: '#fef08a' }, // 苍翠叶影与金色高光
  { primary: '#65a30d', secondary: '#365314', accent: '#d9f99d' }, // 橄榄流翠
  { primary: '#10b981', secondary: '#064e3b', accent: '#6ee7b7' }, // 碧空映绿
  { primary: '#eab308', secondary: '#854d0e', accent: '#fef9c3' }, // 阳光透射嫩黄
]
