/**
 * 幻境灵壁 - 物理粒子着色器类型与初始配置
 */

export type EffectMode = 'gravity_particles' | 'grid_mesh' | 'fluid_ink' | 'audio_wave' | 'cyber_glitch'

export interface ParticleConfig {
  effectMode: EffectMode
  particleCount: number
  particleSize: number
  forceRadius: number
  friction: number
  springFactor: number
  enableAudioSync: boolean
  colorShift: boolean
  speedMultiplier: number
}

export const DEFAULT_PARTICLE_CONFIG: ParticleConfig = {
  effectMode: 'gravity_particles',
  particleCount: 24000,
  particleSize: 2.6,
  forceRadius: 160,
  friction: 0.90,
  springFactor: 0.08,
  enableAudioSync: false,
  colorShift: false,
  speedMultiplier: 1.0,
}

export interface ParticleItem {
  x: number
  y: number
  originX: number
  originY: number
  vx: number
  vy: number
  r: number
  g: number
  b: number
  a: number
  size: number
  angle: number
}

export interface MouseState {
  x: number
  y: number
  down: boolean
  radius: number
}
