/**
 * RemoteGlobe — 浅色主题远控星图地球（声明式 Solid 2.0 零件）
 * WebGL 失败或 forceFlat 时自动降级 2D 星图
 */
import { Show, createEffect, createSignal, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { RemoteGlobeEngine } from './RemoteGlobeEngine'
import { StarMapFlatFallback } from './StarMapFlatFallback'
import type { GlobePowerMode, NerveLinkSpec, StarMapPresenceNode } from './types'

export interface RemoteGlobeProps {
  nodes: StarMapPresenceNode[]
  nerve?: NerveLinkSpec | null
  brandColor?: string
  interactive?: boolean
  autoRotate?: boolean
  paused?: boolean
  /** 采屏并发等场景降粒子 / 像素比 */
  powerMode?: GlobePowerMode
  /** 强制 2D 星图（跳过 WebGL） */
  forceFlat?: boolean
  /** 沉浸铺满：无圆角卡片感 + 自适应入框（滚轮缩放） */
  immersive?: boolean
  class?: string
  style?: JSX.CSSProperties
  onNodeClick?: (id: string) => void
  onReady?: (engine: RemoteGlobeEngine) => void
  onEngineError?: (err: unknown) => void
  /** 当前是否处于扁平降级 */
  onFlatChange?: (flat: boolean) => void
}

/** 用离屏 canvas 探测，避免占用正式画布上下文导致 Three 初始化失败 */
function canCreateWebGL(): boolean {
  try {
    const probe = document.createElement('canvas')
    return !!(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

export function RemoteGlobe(props: RemoteGlobeProps) {
  let wrapRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let engine: RemoteGlobeEngine | null = null
  const [flat, setFlat] = createSignal(!!props.forceFlat)

  const goFlat = (err?: unknown) => {
    if (err) {
      console.warn('[RemoteGlobe] 降级 2D 星图:', err)
      props.onEngineError?.(err)
    }
    setFlat(true)
    props.onFlatChange?.(true)
  }

  onSettled(() => {
    if (props.forceFlat) {
      props.onFlatChange?.(true)
      return
    }
    if (!canvasRef || !wrapRef || typeof window === 'undefined') return
    if (!canCreateWebGL()) {
      goFlat(new Error('WebGL unavailable'))
      return
    }
    try {
      engine = new RemoteGlobeEngine(canvasRef, {
        brandColor: props.brandColor,
        interactive: props.interactive,
        autoRotate: props.autoRotate,
        powerMode: props.powerMode || 'full',
        immersive: !!props.immersive,
      })
      engine.onNodeClick = (id) => props.onNodeClick?.(id)
      engine.setNodes(props.nodes || [])
      engine.setNerve(props.nerve ?? null)
      if (props.paused) engine.setPaused(true)
      const rect = wrapRef.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) engine.resize(rect.width, rect.height)
      props.onReady?.(engine)
      props.onFlatChange?.(false)

      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect
          if (width > 0 && height > 0) engine?.resize(width, height)
        }
      })
      ro.observe(wrapRef)

      return () => {
        ro.disconnect()
        engine?.destroy()
        engine = null
      }
    } catch (err) {
      goFlat(err)
      return undefined
    }
  })

  createEffect(
    () => props.nodes,
    (nodes) => {
      engine?.setNodes(nodes || [])
    },
    { defer: true }
  )

  createEffect(
    () => props.nerve ?? null,
    (nerve) => {
      engine?.setNerve(nerve)
    },
    { defer: true }
  )

  createEffect(
    () => props.brandColor,
    (c) => {
      engine?.setBrandColor(c)
    },
    { defer: true }
  )

  createEffect(
    () => !!props.paused,
    (paused) => {
      engine?.setPaused(paused)
    },
    { defer: true }
  )

  createEffect(
    () => props.powerMode || 'full',
    (mode) => {
      engine?.setPowerMode(mode)
    },
    { defer: true }
  )

  createEffect(
    () => props.onNodeClick,
    (cb) => {
      if (engine) engine.onNodeClick = cb ? (id) => cb(id) : undefined
    },
    { defer: true }
  )

  return (
    <div
      ref={wrapRef}
      class={[
        'relative w-full h-full overflow-hidden',
        props.immersive
          ? 'min-h-0 rounded-none bg-transparent'
          : 'min-h-[180px] rounded-2xl bg-[#f9fafb]',
        props.class,
      ]
        .filter(Boolean)
        .join(' ')}
      style={props.style}
    >
      <Show
        when={!flat()}
        fallback={
          <StarMapFlatFallback
            class="h-full min-h-[180px]"
            nodes={props.nodes || []}
            nerve={props.nerve}
            brandColor={props.brandColor}
            onNodeClick={props.onNodeClick}
          />
        }
      >
        <canvas ref={canvasRef} class="block w-full h-full touch-none" />
      </Show>
    </div>
  )
}
