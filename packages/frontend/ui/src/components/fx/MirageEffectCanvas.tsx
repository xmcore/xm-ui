/**
 * MirageEffectCanvas.tsx — 全局生态通用灵动粒子与全阶视效画布组件
 * 支持 22 款 P0/P1/P2 全阶动态粒子与力场着色器引擎，具备自动响应式与自适应生命周期。
 * 遵循星码行空全局规范：单文件 ≤ 300 行死锁红线、零 Emoji、零斜杠透明度。
 */
import { onSettled, onCleanup, createEffect, on, omit, merge, type JSX } from '../../utils/solidCompat'
import { IEffectEngine, EffectType, EffectTier, EFFECT_CARDS, EffectCard, hasEffectSettings } from './engines/effectTypes'
import { createEffectEngine } from './engines/engineFactory'
export * from './engines/cosmicPlanet'
import { MatrixRainEngine, DEFAULT_MATRIX_RAIN_CONFIG, type MatrixRainConfig } from './engines/matrixRainEngine'

export {
  type EffectType,
  type EffectTier,
  type IEffectEngine,
  EFFECT_CARDS,
  type EffectCard,
  hasEffectSettings,
  createEffectEngine,
  MatrixRainEngine,
  DEFAULT_MATRIX_RAIN_CONFIG,
  type MatrixRainConfig,
}

export interface MirageEffectCanvasProps {
  /** 特效类型 (22 款全阶引擎) */
  type: EffectType
  /** 可选底图图片地址 (若无则使用暗夜默认纯净流光) */
  imageUrl?: string
  /** 特效高级物理力场配置 */
  config?: any
  /** 是否启用交互 (鼠标引力/斥力/触控) */
  interactive?: boolean
  /** 是否暂停渲染 (用于节能休眠或离屏优化) */
  paused?: boolean
  /** 容器自定义类名 */
  class?: string
  /** 容器自定义样式 */
  style?: JSX.CSSProperties
  /** 引擎初始化就绪回调 */
  onReady?: (engine: IEffectEngine) => void
}

export function MirageEffectCanvas(rawProps: MirageEffectCanvasProps) {
  const props = merge({ interactive: true, paused: false }, rawProps)
  const others = omit(props, 'type', 'imageUrl', 'config', 'interactive', 'paused', 'class', 'style', 'onReady')

  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: IEffectEngine | null = null
  let resizeObserver: ResizeObserver | null = null
  let isDestroyed = false

  const buildAndStartEngine = async () => {
    if (!containerRef || isDestroyed) return

    // 销毁上一个引擎
    if (engine) {
      engine.stop()
      engine.destroy()
      engine = null
    }

    // 关键修复：HTML5 规范中单个 <canvas> 元素一旦被初始化为 WebGL/2D 某一类上下文，便无法转换为另一类上下文 (返回 null)。
    // 在不同特效（如 WebGL 跃迁星空 vs 2D 黑洞时空/矩阵雨）之间切换时，直接复用同一个 canvas 节点会导致 getContext('2d' | 'webgl') 返回 null！
    // 因此每次构建新引擎时，创建全新的干净 Canvas DOM 节点并替换旧节点。
    const rect = containerRef.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const newCanvas = document.createElement('canvas')
    newCanvas.className = 'w-full h-full block touch-none'
    newCanvas.width = Math.max(rect.width * dpr, 300)
    newCanvas.height = Math.max(rect.height * dpr, 200)

    if (canvasRef && canvasRef.parentNode === containerRef) {
      containerRef.replaceChild(newCanvas, canvasRef)
    } else {
      containerRef.innerHTML = ''
      containerRef.appendChild(newCanvas)
    }
    canvasRef = newCanvas

    try {
      const newEngine = createEffectEngine(props.type, canvasRef, props.config)
      engine = newEngine

      // 若提供了图片则加载图片，否则直接启动原生流光
      if (props.imageUrl) {
        await engine.loadImage(props.imageUrl)
      } else {
        engine.start()
      }

      if (props.paused) {
        engine.stop()
      }

      props.onReady?.(newEngine)
    } catch (err) {
      console.warn('MirageEffectCanvas 引擎初始化异常:', err)
    }
  }

  onSettled(() => {
    // 确保 canvas 尺寸与容器严格同步
    if (containerRef) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      resizeObserver = new ResizeObserver((entries) => {
        if (isDestroyed || !engine || !canvasRef) return
        for (const entry of entries) {
          const { width, height } = entry.contentRect
          if (width > 0 && height > 0) {
            canvasRef.width = width * dpr
            canvasRef.height = height * dpr
            engine.resize(width * dpr, height * dpr)
          }
        }
      })
      resizeObserver.observe(containerRef)
    }

    buildAndStartEngine()
  })

  // 监听特效类型变更，无缝重建引擎
  createEffect(
  () => props.type,
  () => {
        buildAndStartEngine()
      },
  { defer: true }
)

  // 监听底图变更
  createEffect(
  () => props.imageUrl,
  (url) => {
        if (!engine || isDestroyed) return
        if (url) {
          engine.loadImage(url).catch(() => {})
        }
      },
  { defer: true }
)

  // 监听休眠与恢复
  createEffect(
  () => props.paused,
  (isPaused) => {
        if (!engine || isDestroyed) return
        if (isPaused) {
          engine.stop()
        } else {
          engine.start()
        }
      },
  { defer: true }
)

  onCleanup(() => {
    isDestroyed = true
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    if (engine) {
      engine.stop()
      engine.destroy()
      engine = null
    }
  })

  return (
    <div
      ref={containerRef}
      class={`relative w-full h-full overflow-hidden select-none bg-slate-50 ${props.class || ''}`}
      style={props.style}
      {...others}
    >
      <canvas
        ref={canvasRef}
        class="w-full h-full block touch-none"
      />
    </div>
  )
}
