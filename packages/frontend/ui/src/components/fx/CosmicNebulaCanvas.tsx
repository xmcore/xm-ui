/**
 * 流光画卷 / 全局公共视效组件 - 星云深空 (CosmicNebulaCanvas)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、使用 @xmcore/ui 标准设计规范
 */
import { onSettled, onCleanup, createEffect, createTrackedEffect } from 'solid-js'
import { CosmicNebulaEngine } from './engines/cosmicNebulaEngine'
import { CosmicNebulaConfig } from './engines/cosmicNebulaTypes'

export interface CosmicNebulaCanvasProps {
  /** 自定义配置项，若不传则使用默认星云深空参数 */
  config?: Partial<CosmicNebulaConfig>
  /** 传入的超清底图 URL */
  imageUrl?: string
  /** 传入的照片列表 (优先取第一张) */
  photos?: string[]
  /** 容器自定义 CSS 类名 */
  class?: string
}

export function CosmicNebulaCanvas(props: CosmicNebulaCanvasProps) {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: CosmicNebulaEngine | null = null
  let resizeObserver: ResizeObserver | null = null

  onSettled(() => {
    if (!canvasRef || typeof window === 'undefined') return

    // 初始化高清画布像素尺寸
    const rect = containerRef.getBoundingClientRect()
    const w = Math.max(rect.width, 320)
    const h = Math.max(rect.height, 240)
    canvasRef.width = w
    canvasRef.height = h

    engine = new CosmicNebulaEngine(canvasRef, props.config)
    const initImg = props.imageUrl || props.photos?.[0]
    if (initImg) {
      engine.loadImage(initImg).catch(() => {})
    } else {
      engine.start()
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

  // 监听外部配置动态变化响应
  createTrackedEffect(() => {
    if (props.config && engine) {
      engine.updateConfig(props.config)
    }
  })

  // 监听底图切换
  createTrackedEffect(() => {
    const nextImg = props.imageUrl || props.photos?.[0]
    if (nextImg && engine) {
      engine.loadImage(nextImg).catch(() => {})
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

  return (
    <div
      ref={containerRef}
      class={`relative w-full h-full overflow-hidden select-none bg-slate-50 ${props.class || ''}`}
    >
      <canvas
        ref={canvasRef}
        class="block w-full h-full object-cover pointer-events-auto"
      />
    </div>
  )
}
