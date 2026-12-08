/**
 * StealthWormholeEmblemCanvas — 方案 A 虫洞徽章（WebGL · 对齐概念稿质感）
 */
import { onSettled } from 'solid-js'
import { StealthWormholeEmblemEngine } from './stealthWormholeEmblemEngine'

export interface StealthWormholeEmblemCanvasProps {
  paused?: boolean
  class?: string
}

export function StealthWormholeEmblemCanvas(props: StealthWormholeEmblemCanvasProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let engine: StealthWormholeEmblemEngine | null = null

  onSettled(() => {
    if (!canvasRef || props.paused) return
    engine = new StealthWormholeEmblemEngine(canvasRef)
    const onResize = () => engine?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      engine?.dispose()
      engine = null
    }
  })

  return (
    <canvas
      ref={canvasRef}
      class={[
        'absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[min(92vw,780px)] aspect-[5/3] max-h-[48vh] block pointer-events-none',
        props.class,
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden="true"
    />
  )
}
