/**
 * 星际轨道与全息星环特效引擎 - 类型与原子零件接口定义
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */

export interface Point3D {
  x: number
  y: number
  z: number
}

export interface ProjectedPoint {
  x: number
  y: number
  scale: number
  alpha: number
}

export interface RgbColor {
  r: number
  g: number
  b: number
}

/** 底图深度提取的星轨共振色谱 */
export interface OrbitChromaPalette {
  primary: RgbColor    // 壁纸基准主调
  highlight: RgbColor  // 高光耀斑能量色
  accent: RgbColor     // 离子发光电离色
  ambient: RgbColor    // 空间环境过渡色
  deepSpace: RgbColor  // 深空暗夜底色
}

/** 底图自然高光能量锚点 */
export interface LuminanceAnchor {
  normX: number
  normY: number
  luminance: number
}

/** 开普勒轨道公转天体卫星定义 */
export interface OrbitMoon {
  id: string
  name: string
  radius: number       // 轨道半长轴
  angle: number        // 当前公转角度
  speed: number        // 公转角速度
  size: number         // 卫星直径
  color: string        // 卫星星球颜色
  glowColor: string    // 大气发光色
  trail: Array<{ x: number; y: number; alpha: number }>
}

/** 零件 1: 开普勒全息光子微粒编织星环配置 */
export interface OrbitRingConfig {
  ringCount: number
  baseRadius: number
  speedMultiplier: number
  lineColor: string
  dashPattern: number[]
  particleDensity: number
  streamParticlesPerRing: number
}

/** 零件 2: 引力奇点脉冲全息天球核心配置 */
export interface CelestialCoreConfig {
  coreRadius: number
  pulseSpeed: number
  glowLayers: number
  colorInner: string
  colorOuter: string
  transparentHologram: boolean // 开启全息通透引力透镜模式，彻底杜绝实心死白遮盖底图
}

/** 零件 3: 极地相对论引力喷流配置 */
export interface PolarJetConfig {
  enabled: boolean
  tiltAngle: number
  beamLength: number
  beamWidth: number
  color: string
  particleCount: number
}

/** 零件 4: 四角星芒与深空尘埃微粒配置 */
export interface StarSparkleConfig {
  sparkleCount: number
  dustCount: number
  twinkleSpeed: number
  color: string
}

/** 零件 5: 极客着色器代码浮层投影配置 (已默认禁用) */
export interface CodeOverlayConfig {
  enabled: boolean
  opacity: number
  scrollSpeed: number
  fontSize: number
  color: string
}

/** 零件 6: 地脉引力微尘流配置 (Wallpaper Updraft Particles) */
export interface UpdraftParticleConfig {
  enabled: boolean
  count: number
  upwardSpeed: number
  swirlPower: number
}

/** 星际轨道整装配置总成 */
export interface CosmicOrbitConfig {
  orbitRing: OrbitRingConfig
  core: CelestialCoreConfig
  polarJet: PolarJetConfig
  sparkle: StarSparkleConfig
  codeOverlay: CodeOverlayConfig
  updraft: UpdraftParticleConfig
  // 交互响应参数
  mouseSensitivity: number
  clickShockwavePower: number
  autoAnchorToHotspot: boolean // 自动吸附于底图视觉高光焦点
}

export const DEFAULT_COSMIC_ORBIT_CONFIG: CosmicOrbitConfig = {
  orbitRing: {
    ringCount: 4,
    baseRadius: 220,
    speedMultiplier: 1.0,
    lineColor: '#38bdf8',
    dashPattern: [8, 8],
    particleDensity: 48,
    streamParticlesPerRing: 90,
  },
  core: {
    coreRadius: 36,
    pulseSpeed: 1.2,
    glowLayers: 4,
    colorInner: '#ffffff',
    colorOuter: '#38bdf8',
    transparentHologram: true,
  },
  polarJet: {
    enabled: true,
    tiltAngle: -0.65,
    beamLength: 520,
    beamWidth: 12,
    color: 'rgba(56, 189, 248, 0.45)',
    particleCount: 60,
  },
  sparkle: {
    sparkleCount: 42,
    dustCount: 160,
    twinkleSpeed: 1.4,
    color: '#e0f2fe',
  },
  codeOverlay: {
    enabled: false,
    opacity: 0,
    scrollSpeed: 0,
    fontSize: 11,
    color: '#7dd3fc',
  },
  updraft: {
    enabled: true,
    count: 240,
    upwardSpeed: 38,
    swirlPower: 1.1,
  },
  mouseSensitivity: 0.85,
  clickShockwavePower: 1.8,
  autoAnchorToHotspot: true,
}
