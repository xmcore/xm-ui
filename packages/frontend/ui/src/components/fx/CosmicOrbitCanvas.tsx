/**
 * 宇宙轨道星环画布组件 (CosmicOrbitCanvas)
 * 遵循规范：单文件 <= 300 行、SolidJS 2.0、@xmcore/ui 零件化、零斜杠透明度
 */
import { createSignal, createEffect, onSettled, Show } from 'solid-js'
import { IconButton } from '../IconButton'
import { CosmicOrbitEngine } from './engines/cosmicOrbitEngine'
import { CosmicOrbitConfig } from './engines/cosmicOrbitTypes'
import type { CosmicThemeMode } from './parts/cosmicOrbit/orbitChromaFieldPart'
import type { CelestialBodyScreenPos, OrbitNodeInput } from './parts/cosmicOrbit/starSparklePart'

export interface CosmicOrbitCanvasProps {
  /** 自定义引擎配置 */
  config?: Partial<CosmicOrbitConfig>
  /** 主题模式：light（纯净星昼浅色，默认）或 cosmos（深邃星夜） */
  theme?: CosmicThemeMode
  /** 传入的超清底图 URL */
  imageUrl?: string
  /** 传入的照片列表 (优先取第一张) */
  photos?: string[]
  /** 轨道业务节点列表（支持悬停预览与点击交互） */
  nodes?: OrbitNodeInput[]
  /** 是否显示右上角悬浮控制条（默认 true） */
  showControls?: boolean
  /** 容器自定义 CSS 类名 */
  class?: string
  /** 交互回调：点击画布激发能量涟漪 */
  onShockwave?: () => void
  /** 交互回调：点击轨道节点 */
  onNodeClick?: (node: { id: string; label: string; subtitle?: string }) => void
}

export function CosmicOrbitCanvas(props: CosmicOrbitCanvasProps) {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: CosmicOrbitEngine | null = null

  const [paused, setPaused] = createSignal(false)
  const [speedMode, setSpeedMode] = createSignal<1 | 2>(1)
  const [themeMode, setThemeMode] = createSignal<CosmicThemeMode>(props.theme ?? 'light')
  const [hoveredBody, setHoveredBody] = createSignal<CelestialBodyScreenPos | null>(null)

  onSettled(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

    const rect = containerRef.getBoundingClientRect()
    engine = new CosmicOrbitEngine(canvasRef, props.config)
    engine.resize(Math.max(rect.width, 300), Math.max(rect.height, 220))
    engine.setTheme(themeMode())
    if (props.nodes) engine.setNodes(props.nodes)

    const initImg = props.imageUrl || props.photos?.[0]
    if (initImg) {
      engine.loadImage(initImg).catch(() => {})
    }

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 20 && height > 20 && engine) {
          engine.resize(width, height)
        }
      }
    })
    ro.observe(containerRef)

    return () => {
      ro.disconnect()
      if (engine) {
        engine.destroy()
        engine = null
      }
    }
  })

  createEffect(
    () => props.config,
    (cfg) => {
      if (cfg && engine) engine.updateConfig(cfg)
    }
  )

  createEffect(
    () => props.theme,
    (t) => {
      if (t) {
        setThemeMode(t)
        engine?.setTheme(t)
      }
    }
  )

  createEffect(
    () => props.nodes,
    (nodes) => {
      engine?.setNodes(nodes)
    }
  )

  createEffect(
    () => props.imageUrl || props.photos?.[0],
    (nextImg) => {
      if (nextImg && engine) {
        engine.loadImage(nextImg).catch(() => {})
      }
    }
  )

  const handleMouseMove = (e: MouseEvent) => {
    if (!engine || !canvasRef) return
    const rect = canvasRef.getBoundingClientRect()
    const hit = engine.hitTestBody(e.clientX - rect.left, e.clientY - rect.top)
    setHoveredBody(hit)
  }

  const handleClick = (e: MouseEvent) => {
    if (!engine || !canvasRef) return
    const rect = canvasRef.getBoundingClientRect()
    const hit = engine.hitTestBody(e.clientX - rect.left, e.clientY - rect.top)
    engine.triggerShockwave()
    if (hit) {
      props.onNodeClick?.({ id: hit.id, label: hit.name, subtitle: hit.subtitle })
    }
    props.onShockwave?.()
  }

  const togglePause = (e: MouseEvent) => {
    e.stopPropagation()
    const next = !paused()
    setPaused(next)
    engine?.setPaused(next)
  }

  const toggleSpeed = (e: MouseEvent) => {
    e.stopPropagation()
    const next: 1 | 2 = speedMode() === 1 ? 2 : 1
    setSpeedMode(next)
    engine?.setSpeed(next === 2 ? 2.2 : 1)
  }

  const toggleTheme = (e: MouseEvent) => {
    e.stopPropagation()
    const next: CosmicThemeMode = themeMode() === 'light' ? 'cosmos' : 'light'
    setThemeMode(next)
    engine?.setTheme(next)
  }

  const isLight = () => themeMode() === 'light'

  return (
    <div
      ref={(el) => (containerRef = el)}
      class={`relative w-full h-full overflow-hidden select-none cursor-pointer ${
        isLight() ? 'bg-[#f8fafc]' : 'bg-[#0b1120]'
      } ${props.class || ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredBody(null)}
      onClick={handleClick}
    >
      <canvas
        ref={(el) => (canvasRef = el)}
        class="block w-full h-full absolute inset-0 pointer-events-auto"
      />

      {/* 左上角极简徽标 */}
      <div class="absolute top-2.5 left-3 pointer-events-none flex items-center gap-1.5">
        <span
          class={`inline-block w-1.5 h-1.5 rounded-full ${
            paused() ? 'bg-slate-400' : 'bg-[var(--brand,#2563eb)] animate-pulse'
          }`}
        />
        <span
          class={`text-[10px] font-600 tracking-wide ${
            isLight() ? 'text-slate-500' : 'text-slate-300'
          }`}
        >
          ORBITAL SYSTEM
        </span>
      </div>

      {/* 右上角实用悬浮控制栏 */}
      <Show when={props.showControls !== false}>
        <div
          class={`absolute top-2 right-2.5 flex items-center gap-1 px-1.5 py-1 rounded-lg border shadow-xs ${
            isLight()
              ? 'bg-white border-slate-200 text-slate-600'
              : 'bg-[rgba(15,23,42,0.85)] border-[rgba(148,163,184,0.25)] text-slate-200'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <IconButton
            size="xs"
            variant="ghost"
            icon={paused() ? 'i-carbon-play-filled-alt' : 'i-carbon-pause-filled'}
            title={paused() ? '继续运转' : '暂停运转'}
            onClick={togglePause}
          />
          <IconButton
            size="xs"
            variant="ghost"
            icon="i-carbon-meter-alt"
            active={speedMode() === 2}
            title={speedMode() === 2 ? '切换常速 (1x)' : '加速运转 (2x)'}
            onClick={toggleSpeed}
          />
          <IconButton
            size="xs"
            variant="ghost"
            icon={isLight() ? 'i-carbon-moon' : 'i-carbon-sun'}
            title={isLight() ? '切换深空夜色' : '切换星昼浅色'}
            onClick={toggleTheme}
          />
        </div>
      </Show>

      {/* 悬停天体/业务节点胶囊提示 */}
      <Show when={hoveredBody()} keyed>
        {(body) => (
          <div
            class="absolute pointer-events-none z-20 -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-lg bg-white border border-slate-200 shadow-md whitespace-nowrap"
            style={{
              left: `${body.x}px`,
              top: `${Math.max(36, body.y - body.radius - 8)}px`,
            }}
          >
            <div class="text-[11px] font-600 text-slate-800 leading-tight">{body.name}</div>
            <Show when={body.subtitle}>
              <div class="text-[10px] text-slate-500 leading-tight">{body.subtitle}</div>
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}
