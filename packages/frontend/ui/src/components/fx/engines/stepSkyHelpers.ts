import type { CosmicStar, StepRipple, StardustParticle, ShootingStar } from './stepSkyTypes'

const STAR_PALETTE = ['#e0f2fe', '#bae6fd', '#7dd3fc', '#fef08a', '#fbcfe8', '#ffffff']

export function createInitialStars(count: number, w: number, h: number): CosmicStar[] {
  const stars: CosmicStar[] = []
  for (let i = 0; i < count; i++) {
    const z = 0.2 + Math.random() * 0.8
    const x = Math.random() * w
    const y = Math.random() * h
    stars.push({
      x, y, originX: x, originY: y, z,
      size: 0.8 + z * 1.8,
      alpha: 0.3 + Math.random() * 0.7,
      baseAlpha: 0.2 + Math.random() * 0.6,
      twinkleSpeed: 0.015 + Math.random() * 0.035,
      color: STAR_PALETTE[Math.floor(Math.random() * STAR_PALETTE.length)],
      flare: Math.random() > 0.82,
    })
  }
  return stars
}

export function buildStepFootprint(x: number, y: number, isHeavy: boolean): { ripple: StepRipple; dust: StardustParticle[] } {
  const color = Math.random() > 0.4 ? '#fef08a' : '#7dd3fc'
  const ripple: StepRipple = {
    x, y, radius: 6, maxRadius: isHeavy ? 160 : 75,
    alpha: isHeavy ? 1.0 : 0.85, color, width: isHeavy ? 3.0 : 1.6,
  }
  const dust: StardustParticle[] = []
  const particleCount = isHeavy ? 36 : 14
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = (isHeavy ? 2.5 : 1.2) * (0.4 + Math.random() * 0.8)
    dust.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.2,
      size: 1.0 + Math.random() * 2.2, alpha: 1.0, life: 0,
      maxLife: 35 + Math.random() * 30, color: Math.random() > 0.3 ? color : '#ffffff',
    })
  }
  return { ripple, dust }
}

export function createShootingStar(w: number): ShootingStar {
  const startX = Math.random() * w * 0.8 + w * 0.1
  const angle = Math.PI * 0.25 + (Math.random() - 0.5) * 0.2
  const speed = 12 + Math.random() * 10
  return {
    x: startX, y: 0, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
    length: 80 + Math.random() * 100, alpha: 1.0, life: 0,
    maxLife: 40 + Math.random() * 30, color: Math.random() > 0.5 ? '#7dd3fc' : '#fef08a',
  }
}
