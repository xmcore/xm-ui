/**
 * StepSkyCanvas.tsx - 步履星穹官方声明式 SolidJS 2.0 公共 UI 组件
 * 全生态开箱即用高阶零件，原生驱动 45° 菱形天空石砖画廊、3D 踏步下沉与水波折射
 * 遵循规范：单文件 < 300 行死锁红线、零斜杠透明度、零 Emoji、Solid 2.0 原语规范
 */
import { onSettled, createEffect, on } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { mergeProps } from '../../utils/solidCompat'
import { StepSkyEngine } from './engines/stepSkyEngine'

export interface StepSkyCanvasProps {
  /** 传入照片/天空图片列表 (支持 URL、本地路径、base64) */
  photos?: string[]
  /** 是否显示底部踩踏鞋尖俯视剪影，默认为 true */
  showShoes?: boolean
  /** 是否启用交互 (鼠标悬停踏步/点击水波)，默认为 true */
  interactive?: boolean
  /** 是否暂停渲染 (用于节能休眠或离屏优化) */
  paused?: boolean
  /** 自定义 CSS 类名 */
  class?: string
  /** 自定义行内样式 */
  style?: JSX.CSSProperties
  /** 引擎就绪生命周期回调，可取得底层 StepSkyEngine 实例 */
  onReady?: (engine: StepSkyEngine) => void
}

export function StepSkyCanvas(props: StepSkyCanvasProps) {
  let containerRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let engine: StepSkyEngine | null = null

  const merged = mergeProps(
    {
      showShoes: true,
      interactive: true,
      paused: false,
    },
    props
  )

  onSettled(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

    try {
      engine = new StepSkyEngine(canvasRef, {
        showShoes: merged.showShoes,
        photos: merged.photos,
      })

      if (merged.photos && merged.photos.length > 0) {
        engine.setPhotos(merged.photos).catch(() => {})
      } else {
        engine.start()
      }

      if (merged.paused) {
        engine.stop()
      }

      props.onReady?.(engine)
    } catch (err) {
      console.warn('StepSkyCanvas 初始化引擎异常:', err)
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

  // 多图热更新
  createEffect(
  () => merged.photos,
  (photos) => {
        if (!engine) return
        if (photos && photos.length > 0) {
          engine.setPhotos(photos).catch(() => {})
        }
      },
  { defer: true }
)

  // 暂停与恢复
  createEffect(
  () => merged.paused,
  (isPaused) => {
        if (!engine) return
        if (isPaused) engine.stop()
        else engine.start()
      },
  { defer: true }
)

  return (
    <div
      ref={containerRef}
      class={['relative w-full h-full overflow-hidden bg-zinc-950 select-none', merged.class].filter(Boolean).join(' ')}
      style={merged.style}
    >
      <canvas
        ref={canvasRef}
        class="block w-full h-full pointer-events-auto touch-none"
      />
    </div>
  )
}
