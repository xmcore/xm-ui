/**
 * FloralRadiance.tsx - 花境流光官方声明式 SolidJS 2.0 公共 UI 组件
 * 全生态开箱即用高阶零件，原生驱动泊松分层花海散布、动态微光漫游与诗词图层
 * 遵循规范：单文件 < 300 行死锁红线、零斜杠透明度、零 Emoji、Solid 2.0 原语规范
 */
import { onSettled, createEffect, on } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { mergeProps } from '../../utils/solidCompat'
import { FloralRadianceEngine } from './engines/floralRadianceEngine'
import { FloralTheme } from './engines/floralTypes'

export interface FloralRadianceProps {
  /** 花海色彩主题 (默认 'crimson_joy') */
  theme?: FloralTheme
  /** 可选底图图片地址 (若无则使用暗夜默认纯净流光) */
  imageUrl?: string
  /** 是否显示诗词排版图层 */
  showPoetry?: boolean
  /** 诗词主标题 */
  poetryTitle?: string
  /** 诗词副标题 */
  poetrySub?: string
  /** 是否启用交互 (鼠标引力/斥力/触控)，默认为 true */
  interactive?: boolean
  /** 是否暂停渲染 (用于节能休眠或离屏优化) */
  paused?: boolean
  /** 自定义 CSS 类名 */
  class?: string
  /** 自定义行内样式 */
  style?: JSX.CSSProperties
  /** 引擎就绪生命周期回调，可取得底层 FloralRadianceEngine 实例 */
  onReady?: (engine: FloralRadianceEngine) => void
}

export function FloralRadiance(props: FloralRadianceProps) {
  let containerRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let engine: FloralRadianceEngine | null = null

  const merged = mergeProps(
    {
      theme: 'crimson_joy' as FloralTheme,
      showPoetry: false,
      interactive: true,
      paused: false,
    },
    props
  )

  onSettled(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

    try {
      engine = new FloralRadianceEngine(canvasRef)
      engine.setTheme(merged.theme)
      engine.setPoetry(merged.showPoetry, merged.poetryTitle, merged.poetrySub)

      if (merged.imageUrl) {
        engine.loadImage(merged.imageUrl).catch(() => {})
      } else {
        engine.start()
      }

      if (merged.paused) {
        engine.stop()
      }

      props.onReady?.(engine)
    } catch (err) {
      console.warn('FloralRadiance 初始化引擎异常:', err)
    }

    const rect = containerRef.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (rect.width > 0 && rect.height > 0 && engine) {
      canvasRef.width = rect.width * dpr
      canvasRef.height = rect.height * dpr
      engine.resize(rect.width * dpr, rect.height * dpr)
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0 && engine && canvasRef) {
          canvasRef.width = width * dpr
          canvasRef.height = height * dpr
          engine.resize(width * dpr, height * dpr)
        }
      }
    })
    resizeObserver.observe(containerRef)

    return () => {
      resizeObserver.disconnect()
      if (engine) {
        engine.destroy()
        engine = null
      }
    }
  })

  // 主题与诗词热更新
  createEffect(
  () => [merged.theme, merged.showPoetry, merged.poetryTitle, merged.poetrySub] as const,
  ([theme, showPoetry, poetryTitle, poetrySub]) => {
        if (!engine) return
        engine.setTheme(theme)
        engine.setPoetry(showPoetry, poetryTitle, poetrySub)
      },
  { defer: true }
)

  // 底图变更
  createEffect(
  () => merged.imageUrl,
  (url) => {
        if (!engine) return
        if (url) {
          engine.loadImage(url).catch(() => {})
        }
      },
  { defer: true }
)

  // 暂停与恢复
  createEffect(
  () => merged.paused,
  (isPaused) => {
        if (!engine) return
        if (isPaused) {
          engine.stop()
        } else {
          engine.start()
        }
      },
  { defer: true }
)

  return (
    <div
      ref={containerRef}
      class={['relative w-full h-full overflow-hidden bg-white select-none', merged.class].filter(Boolean).join(' ')}
      style={merged.style}
    >
      <canvas
        ref={canvasRef}
        class="block w-full h-full pointer-events-auto touch-none"
      />
    </div>
  )
}
