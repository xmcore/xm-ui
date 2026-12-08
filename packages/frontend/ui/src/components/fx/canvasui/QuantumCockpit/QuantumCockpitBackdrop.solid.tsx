/**
 * @file QuantumCockpitBackdrop.solid.tsx
 * @description 星舰全息驾驶舱视界背景组件 (SolidJS 2.0 原生响应式)
 * 严格遵从单文件 ≤ 300 行死锁红线与大厂规范
 */

import { Component, createTrackedEffect, createMemo, onCleanup, onSettled, untrack } from 'solid-js'
import {
  QuantumCockpitEngine,
  type CockpitTheme,
  type CockpitVariant,
} from './QuantumCockpitEngine'

export interface QuantumCockpitBackdropProps {
  variant?: CockpitVariant
  theme?: CockpitTheme
  isProcessing?: boolean
  interactive?: boolean
  class?: string
}

export const QuantumCockpitBackdrop: Component<QuantumCockpitBackdropProps> = (props) => {
  let canvasRef!: HTMLCanvasElement
  let containerRef!: HTMLDivElement
  let engine: QuantumCockpitEngine | null = null

  const currentVariant = createMemo<CockpitVariant>(() => props.variant || 'hex')
  const currentTheme = createMemo<CockpitTheme>(() => props.theme || 'blue')
  const currentProcessing = createMemo<boolean>(() => !!props.isProcessing)
  const isInteractive = createMemo<boolean>(() => props.interactive ?? true)

  onSettled(() => {
    if (!canvasRef) return

    const initOptions = untrack(() => ({
      variant: currentVariant(),
      theme: currentTheme(),
      isProcessing: currentProcessing(),
      interactive: isInteractive(),
    }))

    engine = new QuantumCockpitEngine(canvasRef, initOptions)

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

  createTrackedEffect(() => {
    if (!engine) return
    engine.setOptions({
      variant: currentVariant(),
      theme: currentTheme(),
      isProcessing: currentProcessing(),
    })
  })

  return (
    <div
      ref={containerRef}
      class={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none ${props.class || ''}`}
    >
      {/* 全息背景画布，透出鼠标事件以支持微视差交互 */}
      <canvas
        ref={canvasRef}
        class="w-full h-full pointer-events-auto"
      />
    </div>
  )
}

export default QuantumCockpitBackdrop
