/**
 * 幻境灵壁 - 物理力场动力学与着色器渲染计算
 */
import { ParticleItem, MouseState, ParticleConfig, EffectMode } from './particleTypes';
/**
 * 计算单个粒子在物理力场中的受力、回弹与阻尼运动
 */
export function updateParticlePhysics(
  p: ParticleItem,
  mouse: MouseState,
  config: ParticleConfig,
  audioBoost: number
) {
  const mouseRadius = config.forceRadius * (mouse.down ? 1.8 : 1.0)
  const mouseRadiusSq = mouseRadius * mouseRadius
  const mode = config.effectMode

  const dx = mouse.x - p.x
  const dy = mouse.y - p.y
  const distSq = dx * dx + dy * dy

  if (distSq < mouseRadiusSq && distSq > 0) {
    const dist = Math.sqrt(distSq)
    const force = 1 - dist / mouseRadius

    if (mode === 'gravity_particles') {
      if (mouse.down) {
        // 长按引力漩涡
        p.vx += (dx / dist) * force * 3.5 - (dy / dist) * force * 2.0
        p.vy += (dy / dist) * force * 3.5 + (dx / dist) * force * 2.0
      } else {
        // 悬浮排斥
        p.vx -= (dx / dist) * force * 4.0
        p.vy -= (dy / dist) * force * 4.0
      }
    } else if (mode === 'fluid_ink') {
      p.vx += (Math.cos(p.angle) * force + dx / dist) * 2.0
      p.vy += (Math.sin(p.angle) * force + dy / dist) * 2.0
    } else if (mode === 'grid_mesh') {
      p.vx -= (dx / dist) * force * 5.0
      p.vy -= (dy / dist) * force * 5.0
    } else if (mode === 'cyber_glitch') {
      p.vx += (Math.random() - 0.5) * 12 * force
      p.vy += (Math.random() - 0.5) * 6 * force
    }
  }

  // 弹簧回弹力 (归位到图像原始采样点)
  const homeDx = p.originX - p.x
  const homeDy = p.originY - p.y
  p.vx += homeDx * config.springFactor * audioBoost
  p.vy += homeDy * config.springFactor * audioBoost

  // 阻尼摩擦
  p.vx *= config.friction
  p.vy *= config.friction

  // 速度位移更新
  p.x += p.vx * config.speedMultiplier
  p.y += p.vy * config.speedMultiplier
}

/**
 * 绘制单个粒子至 Canvas
 */
export function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: ParticleItem,
  mode: EffectMode,
  audioBoost: number
) {
  const renderSize = p.size * audioBoost
  ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.a})`

  if (mode === 'grid_mesh') {
    ctx.fillRect(
      p.x - renderSize / 2,
      p.y - renderSize / 2,
      renderSize * 1.5,
      renderSize * 1.5
    )
  } else {
    ctx.beginPath()
    ctx.arc(p.x, p.y, renderSize, 0, Math.PI * 2)
    ctx.fill()
  }
}
