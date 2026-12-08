/**
 * @file DimensionFoldStage.solid.tsx
 * @description 奇点引力与维度折叠压缩舞台 (SolidJS 2.0 原生响应式舞台，顶层无死角 Canvas 交互捕获)
 * 严格遵从单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

import { createTrackedEffect, createMemo, onCleanup, onSettled, untrack, Show, type Component } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { DimensionFoldEngine } from './DimensionFoldEngine'
import type { DimensionFoldMode, CompressOptionMode } from './DimensionFoldTypes'

export interface DimensionFoldStageProps {
  mode?: DimensionFoldMode
  progress?: number
  innerRadiusRatio?: number
  primaryColor?: string
  accentColor?: string
  interactive?: boolean
  compressMode?: CompressOptionMode
  mediaInfo?: { fileName?: string; fileSizeBytes?: number; width?: number; height?: number } | null
  outputPath?: string
  estBytes?: number
  savedPercent?: number
  hasVideo?: boolean
  videoSrc?: string
  videoBackground?: JSX.Element
  isPlaying?: boolean
  currentTime?: number
  class?: string
  children?: JSX.Element
  onModeChange?: (mode: CompressOptionMode) => void
  onPickFile?: () => void
  onSelectExportDir?: () => void
  onStartCompress?: () => void
  onCancelCompress?: () => void
  onTogglePlay?: () => void
  onTimeUpdate?: (time: number) => void
  onProgressTick?: (smoothPercent: number) => void
}

export const DimensionFoldStage: Component<DimensionFoldStageProps> = (props) => {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let videoContainerRef: HTMLDivElement | undefined
  let videoRef: HTMLVideoElement | undefined
  let engine: DimensionFoldEngine | null = null

  const currentMode = createMemo<DimensionFoldMode>(() => props.mode || 'idle')
  const currentProgress = createMemo<number>(() => props.progress ?? 0)
  const currentInnerRatio = createMemo<number>(() => props.innerRadiusRatio ?? 0.45)
  const currentPrimaryColor = createMemo<string>(() => props.primaryColor || '#2563eb')
  const currentAccentColor = createMemo<string>(() => props.accentColor || '#06b6d4')
  const isInteractive = createMemo<boolean>(() => props.interactive ?? true)

  const handleTick = (p: number, shakeX: number, shakeY: number) => {
    if (props.onProgressTick) props.onProgressTick(p)
    if (videoContainerRef) {
      const scale = Math.max(0, 1 - p / 100)
      const opacity = p >= 99.5 ? 0 : Math.max(0.04, 1 - (p / 100) * 0.4)
      videoContainerRef.style.transform = `translate(${shakeX}px, ${shakeY}px) scale(${scale})`
      videoContainerRef.style.opacity = `${opacity}`
    }
  }

  // 响应外部播放/暂停与时间对齐
  createTrackedEffect(() => {
    if (!videoRef) return
    if (props.isPlaying === false) {
      videoRef.pause()
    } else if (props.isPlaying === true) {
      videoRef.play().catch(() => {})
    }
  })

  createTrackedEffect(() => {
    if (!videoRef || props.currentTime === undefined) return
    if (Math.abs(videoRef.currentTime - props.currentTime) > 0.3) {
      try { videoRef.currentTime = props.currentTime } catch {}
    }
  })

  onSettled(() => {
    if (!canvasRef) return

    const initOptions = untrack(() => ({
      mode: currentMode(),
      progress: currentProgress(),
      innerRadiusRatio: currentInnerRatio(),
      primaryColor: currentPrimaryColor(),
      accentColor: currentAccentColor(),
      interactive: isInteractive(),
      compressMode: props.compressMode,
      mediaInfo: props.mediaInfo,
      outputPath: props.outputPath,
      estBytes: props.estBytes,
      savedPercent: props.savedPercent,
      hasVideo: props.hasVideo,
      isPlaying: props.isPlaying,
      onModeChange: props.onModeChange,
      onPickFile: props.onPickFile,
      onSelectExportDir: props.onSelectExportDir,
      onStartCompress: props.onStartCompress,
      onCancelCompress: props.onCancelCompress,
      onTogglePlay: props.onTogglePlay,
      onTick: handleTick,
    }))

    const updateDimensions = () => {
      if (!containerRef) return
      const rect = containerRef.getBoundingClientRect()
      const w = rect.width, h = rect.height
      if (w > 0 && h > 0) {
        const baseR = Math.min(w, h) * 0.38
        const outerDiameter = Math.max(0, Math.round(baseR * 2))
        containerRef.style.setProperty('--dimension-outer-diameter', `${outerDiameter}px`)
      }
    }

    engine = new DimensionFoldEngine(canvasRef, initOptions)
    updateDimensions()

    const ro = new ResizeObserver(() => {
      updateDimensions()
      engine?.handleResize()
    })
    if (containerRef) ro.observe(containerRef)

    onCleanup(() => {
      ro.disconnect()
      engine?.destroy()
      engine = null
    })
  })

  createTrackedEffect(() => {
    if (!engine) return
    engine.setOptions({
      mode: currentMode(),
      progress: currentProgress(),
      innerRadiusRatio: currentInnerRatio(),
      primaryColor: currentPrimaryColor(),
      accentColor: currentAccentColor(),
      compressMode: props.compressMode,
      mediaInfo: props.mediaInfo,
      outputPath: props.outputPath,
      estBytes: props.estBytes,
      savedPercent: props.savedPercent,
      hasVideo: props.hasVideo,
      isPlaying: props.isPlaying,
      onModeChange: props.onModeChange,
      onPickFile: props.onPickFile,
      onSelectExportDir: props.onSelectExportDir,
      onStartCompress: props.onStartCompress,
      onCancelCompress: props.onCancelCompress,
      onTogglePlay: props.onTogglePlay,
      onTick: handleTick,
    })
  })

  return (
    <div
      ref={containerRef}
      class={`relative w-full h-full overflow-hidden flex items-center justify-center select-none ${props.class || ''}`}
    >
      {/* 视频背景与物理压缩坍缩容器 (z-0，居中铺满于最外圈大圆，平滑缩放向心坍缩并伴随高频震颤) */}
      <div class="absolute inset-0 z-0 flex items-center justify-center pointer-events-none">
        <div
          ref={videoContainerRef}
          class="relative rounded-full overflow-hidden flex items-center justify-center will-change-transform"
          style={{
            width: 'var(--dimension-outer-diameter, 76vmin)',
            height: 'var(--dimension-outer-diameter, 76vmin)',
            'box-shadow': '0 0 50px rgba(37, 99, 235, 0.35)',
            border: '2px solid rgba(56, 189, 248, 0.65)',
            transform: 'scale(1)',
            opacity: '1',
          }}
        >
          <Show
            when={props.videoBackground}
            fallback={
              <Show when={props.videoSrc}>
                <video
                  ref={videoRef}
                  src={props.videoSrc}
                  loop
                  muted
                  playsinline
                  onTimeUpdate={(e) => props.onTimeUpdate?.(e.currentTarget.currentTime)}
                  class="w-full h-full object-cover pointer-events-none"
                />
                <div class="absolute inset-0 bg-radial from-transparent via-[rgba(0,0,0,0.08)] to-[rgba(0,0,0,0.35)] pointer-events-none" />
              </Show>
            }
          >
            {props.videoBackground}
          </Show>
        </div>
      </div>

      {/* 奇点粒子、向心大气压强场与量子控制节点顶层画布 (z-10，完全无遮挡捕获鼠标手势) */}
      <canvas
        ref={canvasRef}
        class="absolute inset-0 z-10 w-full h-full pointer-events-auto cursor-default"
      />

      {/* 仅在未载入视频时展示中心拖入引导插槽 (z-30，避免遮挡画布交互) */}
      <Show when={!props.hasVideo}>
        <div class="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
          {props.children}
        </div>
      </Show>
    </div>
  )
}

export default DimensionFoldStage
