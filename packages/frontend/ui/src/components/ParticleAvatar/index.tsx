import { Show, onSettled, onCleanup, createEffect } from 'solid-js'
import type { AvatarConfig, Particle, MouseState, RippleEffect } from './types'
import { DEFAULT_AVATAR_PRESETS } from './presets'
import { initParticles, renderFrame } from './renderers'
import { WebGpuCanvas } from './shaders/WebGpuCanvas'
import { WebGlPipeline } from './shaders/webglPipeline'
import { parseHexColor } from './shaders/commonGlsl'

export * from './types'
export * from './presets'
export * from './renderers'
export * from './OrbitRing'
export * from './imageSampler'
export * from './ImageParticleAvatar'
export * from './shaders'
export * from './avatarRecorder'
export * from './geneticFusion'

export interface ParticleAvatarProps {
  config?: AvatarConfig
  size?: number
  class?: string
  onClick?: () => void
  interactive?: boolean
}

export function ParticleAvatar(props: ParticleAvatarProps) {
  let canvasRef!: HTMLCanvasElement
  let animationId = 0
  let particles: Particle[] = []
  const ripples: RippleEffect[] = []
  let cachedImage: HTMLImageElement | null = null

  const mouse: MouseState = {
    x: 0,
    y: 0,
    active: false,
    down: false,
    lastX: 0,
    lastY: 0,
    speed: 0,
  }

  const size = () => props.size || 160
  const cfg = () => props.config || DEFAULT_AVATAR_PRESETS[0]

  const setup = () => {
    if (!canvasRef) return
    const s = size()
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    canvasRef.width = s * dpr
    canvasRef.height = s * dpr
    const ctx = canvasRef.getContext('2d')
    if (ctx) {
      ctx.scale(dpr, dpr)
    }
    particles = initParticles(cfg(), s, s)
  }

  const loop = (time: number) => {
    if (canvasRef) {
      const ctx = canvasRef.getContext('2d')
      if (ctx) {
        const s = size()
        renderFrame(ctx, particles, cfg(), s, s, mouse, ripples, time, cachedImage)
      }
    }
    animationId = requestAnimationFrame(loop)
  }

  onSettled(() => {
    setup()
    animationId = requestAnimationFrame(loop)
  })

  createEffect(
    () => cfg().imageSrc,
    (src) => {
      if (src) {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          cachedImage = img
          setup()
        }
        img.src = src
      } else {
        cachedImage = null
      }
    }
  )

  createEffect(
    () => [
      cfg().seed,
      cfg().particleCount,
      cfg().theme,
      cfg().primaryColor,
      cfg().secondaryColor,
      cfg().imageSrc,
      cfg().haloScale,
    ],
    () => {
      setup()
    }
  )

  onCleanup(() => {
    cancelAnimationFrame(animationId)
  })

  const addRipple = (x: number, y: number) => {
    const s = size()
    ripples.push({
      x,
      y,
      radius: 6,
      maxRadius: s * 0.48,
      alpha: 0.85,
      color: cfg().primaryColor,
    })
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (props.interactive === false) return
    const rect = canvasRef.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const dx = x - mouse.lastX
    const dy = y - mouse.lastY
    mouse.speed = Math.sqrt(dx * dx + dy * dy)
    mouse.x = x
    mouse.y = y
    mouse.lastX = x
    mouse.lastY = y
    mouse.active = true
  }

  const handlePointerLeave = () => {
    mouse.active = false
    mouse.down = false
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (props.interactive === false) return
    mouse.down = true
    const rect = canvasRef.getBoundingClientRect()
    addRipple(e.clientX - rect.left, e.clientY - rect.top)
  }

  const handlePointerUp = () => {
    mouse.down = false
  }

  return (
    <Show
      when={!cfg().shaderPreset || cfg().shaderPreset === 'none'}
      fallback={
        <WebGpuCanvas
          config={cfg()}
          size={props.size}
          class={props.class}
          onClick={props.onClick}
          interactive={props.interactive}
        />
      }
    >
      <div
        class={`relative inline-flex items-center justify-center select-none ${props.class || ''}`}
        style={{
          width: `${size()}px`,
          height: `${size()}px`,
        }}
        onClick={() => props.onClick?.()}
      >
        <canvas
          ref={canvasRef}
          class="w-full h-full rounded-full transition-transform duration-200"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        />
      </div>
    </Show>
  )
}

/**
 * 离线生成高清粒子流体生命体静态快照 DataURL (支持 WebGL Shader 与 2D 粒子)
 */
export function renderParticleAvatarSnapshot(config: AvatarConfig, size = 120): string {
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size

  if (config.shaderPreset && config.shaderPreset !== 'none') {
    try {
      const pipe = new WebGlPipeline()
      pipe.init(canvas, config.shaderPreset).then((ok) => {
        if (ok) {
          const primary = parseHexColor(config.primaryColor || '#1296DB')
          const secondary = parseHexColor(config.secondaryColor || '#8b5cf6')
          pipe.render({
            time: 1.0,
            resolution: [size, size],
            mouse: [size * 0.5, size * 0.5, 0],
            primaryColor: primary,
            secondaryColor: secondary,
            speed: config.speed ?? 1.0,
            intensity: config.shaderIntensity ?? (config.glowIntensity ? config.glowIntensity / 10 : 1.0),
            distortion: config.shaderDistortion ?? 1.0,
            tilt: config.tiltAngle ?? 0,
          })
          pipe.dispose()
        }
      })
      return canvas.toDataURL('image/png')
    } catch {
      // 降级使用 2D 粒子快照
    }
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const particles = initParticles(config, size, size)
  const dummyMouse: MouseState = { x: 0, y: 0, active: false, down: false, lastX: 0, lastY: 0, speed: 0 }
  renderFrame(ctx, particles, config, size, size, dummyMouse, [], 1000)

  return canvas.toDataURL('image/png')
}
