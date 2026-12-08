import { createSignal, createEffect, type Accessor } from 'solid-js'
import type { AssistVisualMode, NerveLinkSpec, NervePhase, NerveQuality } from './types'

export interface UseNerveSessionVisualOptions {
  mode: Accessor<AssistVisualMode>
  fromId: Accessor<string | undefined>
  toId: Accessor<string | undefined>
  quality?: Accessor<NerveQuality | undefined>
  /** 飞线 / 回收动画时长 ms */
  shootMs?: number
  retractMs?: number
}

export interface NerveSessionVisualApi {
  nerve: Accessor<NerveLinkSpec | null>
  /** 业务侧主动触发拔线（不等待 mode 变 idle） */
  triggerDisconnectVisual: () => void
}

/**
 * 将远控会话四态映射为网线动画指令（纯视觉，无业务副作用）
 * idle → 无网线
 * connecting → shooting → locked
 * connected → flowing
 * 回到 idle → retracting → 清空
 */
export function useNerveSessionVisual(opts: UseNerveSessionVisualOptions): NerveSessionVisualApi {
  const [nerve, setNerve] = createSignal<NerveLinkSpec | null>(null)
  let timer: ReturnType<typeof setInterval> | null = null
  let animToken = 0
  let lastActive: NerveLinkSpec | null = null

  const clearTimer = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  const publish = (spec: NerveLinkSpec | null) => {
    lastActive = spec
    setNerve(spec)
  }

  const runProgress = (
    phase: NervePhase,
    durationMs: number,
    fromId: string,
    toId: string,
    quality: NerveQuality,
    onDone: () => void
  ) => {
    clearTimer()
    const token = ++animToken
    const started = performance.now()
    publish({
      id: `${fromId}->${toId}`,
      fromId,
      toId,
      phase,
      quality,
      progress: 0,
    })
    timer = setInterval(() => {
      if (token !== animToken) return
      const t = Math.min(1, (performance.now() - started) / durationMs)
      publish({
        id: `${fromId}->${toId}`,
        fromId,
        toId,
        phase,
        quality,
        progress: t,
      })
      if (t >= 1) {
        clearTimer()
        onDone()
      }
    }, 32)
  }

  createEffect(
    () => [opts.mode(), opts.fromId(), opts.toId(), opts.quality?.()] as const,
    ([mode, fromId, toId, quality]) => {
      const q: NerveQuality = quality || 'fair'
      if (!fromId || !toId) {
        if (mode === 'idle') {
          clearTimer()
          publish(null)
        }
        return
      }

      if (mode === 'connecting') {
        runProgress('shooting', opts.shootMs ?? 900, fromId, toId, q, () => {
          publish({
            id: `${fromId}->${toId}`,
            fromId,
            toId,
            phase: 'locked',
            quality: q,
            progress: 1,
          })
        })
        return
      }

      if (mode === 'connected') {
        clearTimer()
        publish({
          id: `${fromId}->${toId}`,
          fromId,
          toId,
          phase: 'flowing',
          quality: q,
          progress: 1,
        })
        return
      }

      if (mode === 'idle' || mode === 'hosting') {
        const cur = lastActive
        if (cur && (cur.phase === 'flowing' || cur.phase === 'locked' || cur.phase === 'shooting')) {
          runProgress('retracting', opts.retractMs ?? 700, cur.fromId, cur.toId, cur.quality || q, () => {
            publish(null)
          })
        } else {
          clearTimer()
          publish(null)
        }
      }
    }
  )

  const triggerDisconnectVisual = () => {
    const cur = lastActive
    if (!cur) return
    runProgress('retracting', opts.retractMs ?? 700, cur.fromId, cur.toId, cur.quality || 'fair', () => {
      publish(null)
    })
  }

  return { nerve, triggerDisconnectVisual }
}

/** 纯函数：供契约测试 */
export function mapModeToInitialPhase(mode: AssistVisualMode): NervePhase | 'none' {
  if (mode === 'connecting') return 'shooting'
  if (mode === 'connected') return 'flowing'
  return 'none'
}
