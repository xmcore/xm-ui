/**
 * StealthBlackHoleCanvas — 隐形指挥台引力井（圆形裁切，无文案叠层）
 */
import { createEffect, onSettled } from 'solid-js'
import { StealthBlackHoleEngine } from './stealthBlackHoleEngine'

export interface StealthBlackHoleCanvasProps {
  brandColor?: string
  active?: boolean
  size?: number
  paused?: boolean
  class?: string
}

export function StealthBlackHoleCanvas(props: StealthBlackHoleCanvasProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let engine: StealthBlackHoleEngine | null = null
  const px = () => props.size ?? 88

  onSettled(() => {
    if (!canvasRef || props.paused) return
    engine = new StealthBlackHoleEngine(canvasRef, props.brandColor || '#9333EA')
    const onResize = () => engine?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      engine?.dispose()
      engine = null
    }
  })

  createEffect(
    () => props.active,
    () => {
      const on = props.active !== false
      engine?.setIntensity(on ? (props.active === true ? 1 : 0.72) : 0.35)
    }
  )

  const onPointerDown = (e: PointerEvent) => {
    e.preventDefault()
    window.dispatchEvent(
      new CustomEvent('xm-artifact-laser', { detail: { clientX: e.clientX, clientY: e.clientY } }),
    )
  }

  return (
    <div
      class={[
        'xm-stealth-well relative shrink-0 rounded-full overflow-hidden shadow-[0_0_36px_rgba(124,58,237,0.45)] cursor-crosshair',
        props.class,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        width: `${px()}px`,
        height: `${px()}px`,
        background: 'transparent',
      }}
      onPointerDown={onPointerDown}
      title="点击从千里眼发射"
    >
      <canvas ref={canvasRef} class="block w-full h-full" />
    </div>
  )
}
