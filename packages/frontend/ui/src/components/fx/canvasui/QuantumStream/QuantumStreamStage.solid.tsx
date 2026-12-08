/**
 * @file QuantumStreamStage.solid.tsx
 * @description 量子引力粒子场与流光加速舞台 (SolidJS 2.0 响应式组件)
 * 严格遵从单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

import { createTrackedEffect, createMemo, onCleanup, onSettled, untrack, type Component } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { QuantumStreamEngine, type QuantumStreamMode } from './QuantumStreamEngine'

export interface QuantumStreamStageProps {
  mode?: QuantumStreamMode
  progress?: number
  primaryColor?: string
  accentColor?: string
  secondaryColor?: string
  interactive?: boolean
  class?: string
  children?: JSX.Element
}

export const QuantumStreamStage: Component<QuantumStreamStageProps> = (props) => {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: QuantumStreamEngine | null = null

  // 必须在组件根级合法作用域内定义响应式 memo，避免在 onSettled 内部因首次求值创建 reactive primitive
  const currentMode = createMemo<QuantumStreamMode>(() => props.mode || 'idle')
  const currentProgress = createMemo<number>(() => props.progress ?? 0)
  const currentPrimaryColor = createMemo<string>(() => props.primaryColor || '#2563eb')
  const currentAccentColor = createMemo<string>(() => props.accentColor || '#38bdf8')
  const currentSecondaryColor = createMemo<string>(() => props.secondaryColor || '#818cf8')
  const isInteractive = createMemo<boolean>(() => props.interactive ?? true)

  onSettled(() => {
    if (!canvasRef) return

    // 采用 untrack 隔离执行，确保不捕获且不创建任何响应式上下文
    const initOptions = untrack(() => ({
      mode: currentMode(),
      progress: currentProgress(),
      primaryColor: currentPrimaryColor(),
      accentColor: currentAccentColor(),
      secondaryColor: currentSecondaryColor(),
      interactive: isInteractive(),
    }))

    engine = new QuantumStreamEngine(canvasRef, initOptions)

    const ro = new ResizeObserver(() => {
      engine?.handleResize()
    })
    if (containerRef) {
      ro.observe(containerRef)
    }

    onCleanup(() => {
      ro.disconnect()
      engine?.destroy()
      engine = null
    })
  })

  // 响应式同步参数至底层引擎 (在合法的 createEffect 追踪作用域中执行)
  createTrackedEffect(() => {
    if (!engine) return
    engine.setOptions({
      mode: currentMode(),
      progress: currentProgress(),
      primaryColor: currentPrimaryColor(),
      accentColor: currentAccentColor(),
      secondaryColor: currentSecondaryColor(),
    })
  })

  return (
    <div
      ref={containerRef}
      class={`relative w-full h-full overflow-hidden flex items-center justify-center select-none ${props.class || ''}`}
    >
      {/* 粒子与光流底层画布 */}
      <canvas
        ref={canvasRef}
        class="absolute inset-0 w-full h-full pointer-events-auto"
      />

      {/* 中心交互内容插槽 (如拖拽区、核心按钮与信息探针) */}
      <div class="relative z-10 w-full h-full flex items-center justify-center pointer-events-none">
        <div class="pointer-events-auto flex items-center justify-center w-full h-full">
          {props.children}
        </div>
      </div>
    </div>
  )
}

export default QuantumStreamStage
