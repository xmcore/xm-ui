/**
 * 流光画卷 / 公共视效组件 - 天堑飞霓与3D圆形彩虹画布组件 (CircularRainbowCanvas)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、使用 @xmcore/ui 标准设计规范
 */
import { onSettled, onCleanup, createEffect, createTrackedEffect } from 'solid-js'
import { CircularRainbowEngine } from './engines/circularRainbowEngine'
import { CircularRainbowConfig } from './engines/circularRainbowTypes'

export interface CircularRainbowCanvasProps {
  /** 自定义底图，若不传则呈现峡谷翠岭与深潭渐变底色 */
  imageUrl?: string
  /** 自定义配置项，若不传则使用默认双重彩虹与水汽参数 */
  config?: Partial<CircularRainbowConfig>
  /** 容器自定义 CSS 类名 */
  class?: string
  /** 交互回调：当用户点击激发七彩激波时触发 */
  onShockwave?: () => void
}

export function CircularRainbowCanvas(props: CircularRainbowCanvasProps) {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: CircularRainbowEngine | null = null
  let resizeObserver: ResizeObserver | null = null

  onSettled(() => {
    if (!canvasRef || typeof window === 'undefined') return

    const rect = containerRef.getBoundingClientRect()
    const w = Math.max(rect.width, 320)
    const h = Math.max(rect.height, 240)
    canvasRef.width = w
    canvasRef.height = h

    engine = new CircularRainbowEngine(canvasRef, props.config)

    if (props.imageUrl) {
      engine.loadImage(props.imageUrl)
    }

    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 20 && height > 20 && engine) {
          engine.resize(width, height)
        }
      }
    })
    resizeObserver.observe(containerRef)
  })

  // 监听底图切换
  createTrackedEffect(() => {
    if (props.imageUrl && engine) {
      engine.loadImage(props.imageUrl)
    }
  })

  // 监听外部配置动态变化
  createTrackedEffect(() => {
    if (props.config && engine) {
      engine.updateConfig(props.config)
    }
  })

  onCleanup(() => {
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    if (engine) {
      engine.destroy()
      engine = null
    }
  })

  const handleClick = (e: MouseEvent) => {
    if (engine) {
      const rect = containerRef.getBoundingClientRect()
      engine.triggerShockwave(e.clientX - rect.left, e.clientY - rect.top)
      props.onShockwave?.()
    }
  }

  return (
    <div
      ref={(el) => (containerRef = el)}
      class={`relative w-full h-full overflow-hidden bg-slate-50 select-none cursor-pointer ${props.class || ''}`}
      onClick={handleClick}
    >
      <canvas
        ref={(el) => (canvasRef = el)}
        class="block w-full h-full absolute inset-0 object-cover pointer-events-auto"
      />
    </div>
  )
}
