export type AvatarTheme =
  | 'koi'        // 曜金锦鲤 · 暴富上岸
  | 'zen'        // 禅意木鱼 · 虚空解压
  | 'cyber'      // 极客破界 · 赛博反卷
  | 'healing'    // 治愈猫猫 · 恒温陪伴
  | 'cosmic'     // 心流星海 · 专注共鸣
  | 'blackhole'  // 情绪粉碎 · 烦恼归零
  | 'quantum'    // 经典量子
  | 'nebula'     // 经典星云
  | 'aurora'     // 经典极光
  | 'prism'      // 经典光棱
  | 'matrix';    // 经典矩阵

export type ParticleShape =
  | 'circle'     // 经典光球
  | 'star'       // 四角星芒
  | 'diamond'    // 晶核菱形
  | 'ring'       // 拓扑微环
  | 'triangle'   // 等离子三角
  | 'bubble'     // 晶莹微泡
  | 'meteor'     // 拖尾流星
  | 'pixel'      // 赛博方块
  | 'leaf';      // 禅意飞叶/锦鳞

export type MotionPattern =
  | 'orbit'      // 同心圆周公转
  | 'spiral'     // 双螺旋向心回旋
  | 'lissajous'  // 李萨如莫比乌斯跃迁
  | 'wave'       // 正弦波潮汐涌动
  | 'chaos'      // 量子涨落布朗微颤
  | 'fountain'   // 超新星脉冲喷流
  | 'rose'       // 极坐标多叶玫瑰花环
  | 'vortex';    // 极速黑洞涡旋引力

export type TotemStyle =
  | 'crosshair'  // 十字光标准心
  | 'yin_yang'   // 太极太虚印
  | 'gem'        // 八面体晶核之眼
  | 'star'       // 六芒/八角圣星
  | 'singularity'// 黑洞事件视界光环
  | 'lotus'      // 禅意宝莲花
  | 'none';      // 虚空无极

export interface AvatarConfig {
  id: string
  name: string
  theme: AvatarTheme
  seed: string
  particleCount: number
  speed: number
  primaryColor: string
  secondaryColor: string
  glowIntensity: number
  interactive: boolean
  isVip?: boolean
  description?: string
  moodQuote?: string
  imageSrc?: string
  palette?: {
    dominant: string
    highlight: string
    accent: string
    deep: string
  }
  haloScale?: number

  // 🌟 多维物理动力学定制参数
  particleShape?: ParticleShape
  motionPattern?: MotionPattern
  particleSize?: number
  tiltAngle?: number
  totemStyle?: TotemStyle
  showOrbit?: boolean
  orbitText?: string

  // 🚀 次世代 WebGPU / WebGL Shader 管线参数
  shaderPreset?: ShaderPreset
  shaderEngine?: ShaderEngine
  shaderIntensity?: number
  shaderDistortion?: number

  // 🎵 Phase 2: 音画共鸣与动力学力场参数
  audioReactive?: boolean
  beatSensitivity?: number
  pulseMode?: 'bass_kick' | 'wave_ripple' | 'chromatic_flash' | 'none'

  // 🧬 Phase 3: 基因融合与谱系追溯
  generation?: number
  parents?: [string, string]
  mutationFactor?: number
}

export type ShaderEngine = 'auto' | 'webgpu' | 'webgl' | 'canvas2d';

export type ShaderPreset =
  | 'liquid_chrome'              // 液态水银 · 融球张力
  | 'gravitational_singularity'   // 引力奇点 · 旋转黑洞
  | 'navier_stokes_fluid'        // 量子涡流 · 湍流扩散
  | 'holographic_dispersion'     // 全息衍射 · 晶体色散
  | 'none';                      // 经典粒子生命体模式

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  baseX: number
  baseY: number
  size: number
  color: string
  alpha: number
  angle: number
  orbitRadius: number
  speed: number
  pulseOffset: number
  shape?: ParticleShape
  rot?: number
  rotSpeed?: number
  trail?: Array<{ x: number; y: number; alpha: number }>
}

export interface RippleEffect {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  color: string
}

export interface MouseState {
  x: number
  y: number
  active: boolean
  down: boolean
  lastX: number
  lastY: number
  speed: number
}
