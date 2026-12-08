/**
 * RemoteArtifactStage — 三法宝主舞台（单 WebGL 上下文）。
 * WebGL 不可用时降级为静态星幕背景，底栏功能不受影响。
 */
import { createSignal, onSettled, createEffect, Show } from 'solid-js'
import { RemoteArtifactStageEngine } from './remoteArtifactStageEngine'
import {
  type RemoteArtifactAnchor,
  type RemoteArtifactKey,
  type RemoteArtifactStageState,
  type RemoteQualityLevel,
} from './types'
import type { AssistVisualMode } from '../RemoteStarMap/types'

export interface RemoteArtifactStageProps {
  mode: AssistVisualMode
  brandColor: string
  quality: RemoteQualityLevel
  audioEnabled: boolean
  audioLevel?: number
  veilActive: boolean
  remoteStream?: MediaStream | null
  paused?: boolean
  focused?: RemoteArtifactKey | null
  onHover?: (key: RemoteArtifactKey | null) => void
  onFocus?: (key: RemoteArtifactKey | null) => void
  onWheelAdjust?: (key: RemoteArtifactKey, direction: 1 | -1) => void
  onAnchors?: (anchors: RemoteArtifactAnchor[]) => void
  onArtifactPointerDown?: (key: RemoteArtifactKey, event: PointerEvent) => void
  /** 这些法宝不在本舞台绘制（已拖到桌面） */
  hidden?: RemoteArtifactKey[]
  /** 锁定聚焦某一法宝（桌面悬浮与窗口内聚焦共用同一舞台） */
  isolate?: RemoteArtifactKey | null
  /** 长按已成立、即将拖出的那一件（与唱片同一套弹起） */
  lifted?: RemoteArtifactKey | null
  onReady?: () => void
  class?: string
}

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return false
    // 探测上下文不释放的话，虚拟机 WebKit 往往只剩这一个名额，正式舞台就建不起来
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

export function RemoteArtifactStage(props: RemoteArtifactStageProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let engine: RemoteArtifactStageEngine | null = null
  const [degraded, setDegraded] = createSignal(false)

  const snapshot = (): RemoteArtifactStageState => ({
    mode: props.mode,
    brandColor: props.brandColor,
    quality: props.quality,
    audioEnabled: props.audioEnabled,
    audioLevel: props.audioLevel ?? 0,
    veilActive: props.veilActive,
    remoteStream: props.remoteStream ?? null,
    paused: props.paused,
  })

  onSettled(() => {
    if (!canvasRef) return
    if (!webglAvailable()) {
      setDegraded(true)
      return
    }
    try {
      engine = new RemoteArtifactStageEngine(canvasRef, snapshot(), {
        onHover: (k) => props.onHover?.(k),
        onFocus: (k) => props.onFocus?.(k),
        onWheelAdjust: (k, d) => props.onWheelAdjust?.(k, d),
        onAnchors: (anchors) => props.onAnchors?.(anchors),
        onArtifactPointerDown: (key, event) => props.onArtifactPointerDown?.(key, event),
        onReady: () => props.onReady?.(),
      })
      engine.setHidden(props.hidden ?? [])
      engine.lockFocus(props.isolate ?? null)
    } catch (err) {
      console.warn('[RemoteArtifactStage] WebGL 初始化失败，降级静态背景:', err)
      setDegraded(true)
      return
    }
    const ro = new ResizeObserver(() => engine?.resize())
    ro.observe(canvasRef)
    return () => {
      ro.disconnect()
      engine?.dispose()
      engine = null
    }
  })

  // 响应式下发状态
  createEffect(snapshot, (snap) => {
    engine?.applyState(snap)
  })
  createEffect(
    () => props.audioLevel ?? 0,
    (level) => {
      engine?.setAudioLevel(level)
    },
  )
  createEffect(
    () => props.focused ?? null,
    (key) => {
      if (props.isolate) return
      engine?.focus(key)
    },
  )
  createEffect(
    () => (props.hidden ?? []).join(','),
    () => {
      engine?.setHidden(props.hidden ?? [])
    },
  )
  createEffect(
    () => props.isolate ?? null,
    (key) => {
      engine?.lockFocus(key)
    },
  )
  createEffect(
    () => props.lifted ?? null,
    (key) => {
      engine?.setLifted(key)
    },
  )

  return (
    <div class={['relative w-full h-full overflow-hidden', props.class].filter(Boolean).join(' ')}>
      <Show
        when={!degraded()}
        fallback={
          <div
            class="absolute inset-0"
            style={{
              background: `radial-gradient(1200px 600px at 50% 30%, ${props.brandColor}22, transparent 60%), #05050a`,
            }}
          />
        }
      >
        <canvas ref={canvasRef} class="no-drag block w-full h-full" aria-hidden="true" />
      </Show>
    </div>
  )
}
