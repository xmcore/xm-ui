/**
 * 幻境灵壁 - 步履星穹 (Step into the Cosmos / 漫步星穹) 类型与常数定义
 * 视觉对齐：浩瀚星穹漫步、深空星轨流光、踏星涟漪光环、动态星座织网与超新星星尘
 * 遵循规范：零 Emoji、单文件 < 300 行死锁红线
 */

export interface Point2D {
  x: number
  y: number
}

/** 宇宙星辰定义 */
export interface CosmicStar {
  x: number
  y: number
  originX: number
  originY: number
  z: number            // 深度 0.1 ~ 1.0 (产生视差与大小层次)
  size: number
  alpha: number
  baseAlpha: number
  twinkleSpeed: number
  color: string        // 冰蓝、暖金、淡紫或纯白
  flare: boolean       // 是否具备 4 芒星闪烁
}

/** 步履足迹星环涟漪 */
export interface StepRipple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
  width: number
}

/** 踏星迸发的星尘微粒 */
export interface StardustParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  life: number
  maxLife: number
  color: string
}

/** 深空流星 */
export interface ShootingStar {
  x: number
  y: number
  vx: number
  vy: number
  length: number
  alpha: number
  life: number
  maxLife: number
  color: string
}

/** 步履星穹配置 */
export interface StepSkyConfig {
  starCount?: number
  interactive?: boolean
  photos?: string[]
  showShoes?: boolean  // 兼容老 props
}
