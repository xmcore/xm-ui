/**
 * 幻境灵壁 / 全局公共组件 - 星云深空 (Cosmic Nebula) 视效引擎类型与零件规范
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */

export interface Point3D {
  x: number
  y: number
  z: number
}

export interface ProjectedPoint {
  screenX: number
  screenY: number
  scale: number
  depthAlpha: number
}

export interface RgbColor {
  r: number
  g: number
  b: number
}

/** 底图深度分析生成的动态星云调色板 */
export interface NebulaChromaPalette {
  primary: RgbColor    // 核心主色调 (Dominant Tone)
  secondary: RgbColor  // 辅助环境色 (Ambient Secondary)
  highlight: RgbColor  // 高光耀斑色 (Stellar Luminescence)
  deepSpace: RgbColor  // 暗空沉浸基底 (Deep Space Abyss)
  accent: RgbColor     // 活跃电浆补色 (Plasma Accent)
}

/** 底图光斑与纹理热区 */
export interface LuminanceHotspot {
  normX: number        // 归一化 X (0 ~ 1)
  normY: number        // 归一化 Y (0 ~ 1)
  luminance: number    // 亮度强弱 (0 ~ 1)
}

/** 零件 1: 依附于底图纹理梯度的微光星尘 */
export interface TextureDustParticle {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  r: number
  g: number
  b: number
  alpha: number
  baseAlpha: number
  size: number
  life: number
  maxLife: number
}

/** 零件 2: 体积等离子星云气旋 */
export interface VolumetricGasNode {
  normX: number
  normY: number
  radius: number
  colorRgb: RgbColor
  pulsePhase: number
  pulseSpeed: number
  driftAngle: number
}

/** 零件 3: 3D 空间星辰天体 */
export interface SpatialStar {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  size: number
  baseBrightness: number
  twinkleSpeed: number
  twinklePhase: number
  hasDiffraction: boolean
  spikeAngle: number
  spectralR: number
  spectralG: number
  spectralB: number
}

/** 零件 4: 划空色谱彗星 */
export interface CosmicComet {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  len: number
  life: number
  maxLife: number
  colorRgb: RgbColor
}

/** 星云深空整装总成配置 */
export interface CosmicNebulaConfig {
  starCount: number
  dustCount: number
  fov: number
  mouseSensitivity: number
  nebulaIntensity: number
  stardustDriftSpeed: number
  cometFrequency: number
  vignetteDepth: number
}

export const DEFAULT_COSMIC_NEBULA_CONFIG: CosmicNebulaConfig = {
  starCount: 520,
  dustCount: 380,
  fov: 750,
  mouseSensitivity: 0.85,
  nebulaIntensity: 0.88,
  stardustDriftSpeed: 0.65,
  cometFrequency: 0.025,
  vignetteDepth: 0.42,
}
