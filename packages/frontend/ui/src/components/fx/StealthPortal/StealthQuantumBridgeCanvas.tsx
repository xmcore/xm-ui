/**
 * StealthQuantumBridgeCanvas — 双节点信条光轨（绕经视口中部 3D 纵深）
 */
import { createEffect, onSettled } from 'solid-js'
import type { AssistVisualMode, NerveLinkSpec } from '../RemoteStarMap/types'
import { StealthQuantumBridgeEngine, type StealthBridgeAnchor } from './stealthQuantumBridgeEngine'

export interface StealthQuantumBridgeCanvasProps {
  mode: AssistVisualMode
  nerve: NerveLinkSpec | null
  anchorFrom?: StealthBridgeAnchor
  anchorTo?: StealthBridgeAnchor
  paused?: boolean
  class?: string
}

export function StealthQuantumBridgeCanvas(props: StealthQuantumBridgeCanvasProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let engine: StealthQuantumBridgeEngine | null = null

  const from = () => props.anchorFrom ?? { x: 0.16, y: 0.9 }
  const to = () => props.anchorTo ?? { x: 0.84, y: 0.9 }

  onSettled(() => {
    if (!canvasRef || props.paused) return
    engine = new StealthQuantumBridgeEngine(canvasRef)
    engine.setAnchors(from(), to())
    engine.setState(props.mode, props.nerve)
    const onResize = () => engine?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      engine?.dispose()
      engine = null
    }
  })

  createEffect(
    () => [props.mode, props.nerve, from(), to()] as const,
    () => {
      engine?.setState(props.mode, props.nerve)
      engine?.setAnchors(from(), to())
    }
  )

  return (
    <canvas
      ref={canvasRef}
      class={['absolute inset-0 w-full h-full block pointer-events-none', props.class].filter(Boolean).join(' ')}
      aria-hidden="true"
    />
  )
}
