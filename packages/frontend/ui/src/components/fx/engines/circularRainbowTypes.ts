/**
 * 天堑飞霓与3D圆形彩虹特效引擎 - 类型与原子零件接口定义
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji
 */
import { StarSparkleConfig } from './cosmicOrbitTypes'

/** 零件 1: 双重3D环形光谱色散环配置 (主虹+副霓) */
export interface HaloPrismRingConfig {
  primaryRadius: number
  secondaryRadius: number
  bandWidth: number
  primaryBrightness: number
  secondaryBrightness: number
  pitch: number
  yaw: number
  roll: number
}

/** 零件 2: 峡谷瀑布升腾水汽云雾配置 */
export interface WaterfallMistConfig {
  mistDensity: number
  riseSpeed: number
  opacity: number
  color: string
}

/** 零件 3: 天堑大桥与车流景深配置 */
export interface GrandBridgeConfig {
  enabled: boolean
  bridgeY: number
  trafficCount: number
  trafficSpeed: number
}

/** 零件 4: 鼠标拨雾扰动与光谱涟漪配置 */
export interface SpectralRippleConfig {
  ripplePower: number
  dampingSpeed: number
  interactionRadius: number
}

/** 3D 圆形彩虹整装配置总成 (协同复用已有 StarSparkle 零件) */
export interface CircularRainbowConfig {
  rainbow: HaloPrismRingConfig
  mist: WaterfallMistConfig
  bridge: GrandBridgeConfig
  ripple: SpectralRippleConfig
  sunflare: StarSparkleConfig // 100% 复用已有 StarSparklePart 太阳高光
  mouseTrackingSensitivity: number
}

export const DEFAULT_CIRCULAR_RAINBOW_CONFIG: CircularRainbowConfig = {
  rainbow: {
    primaryRadius: 210,
    secondaryRadius: 290,
    bandWidth: 32,
    primaryBrightness: 0.95,
    secondaryBrightness: 0.55,
    pitch: 0.85,
    yaw: -0.25,
    roll: 0.15,
  },
  mist: {
    mistDensity: 120,
    riseSpeed: 28,
    opacity: 0.45,
    color: '#e2e8f0',
  },
  bridge: {
    enabled: true,
    bridgeY: 0.48, // 屏幕垂直比例 48%
    trafficCount: 8,
    trafficSpeed: 45,
  },
  ripple: {
    ripplePower: 1.2,
    dampingSpeed: 2.2,
    interactionRadius: 180,
  },
  sunflare: {
    sparkleCount: 16,
    dustCount: 90,
    twinkleSpeed: 1.2,
    color: '#fef08a', // 太阳暖金色高光衍射
  },
  mouseTrackingSensitivity: 0.75,
}
