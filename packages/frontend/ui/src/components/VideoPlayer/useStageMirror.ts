import { createEffect } from 'solid-js'
import { reopenStreamSrc } from './streamReplay'

/** 按用户眼前的画面决定下一态，并立刻切本地元素。 */
export function toggleStageElement(el: HTMLVideoElement | undefined): boolean | null {
  if (!el) return null
  const next = el.paused || el.ended
  if (next) {
    if (el.ended) {
      try { el.currentTime = 0 } catch { /* 尚未可寻址 */ }
    }
    void el.play().catch(() => {})
  } else {
    el.pause()
  }
  return next
}

/** 桌面舞台跟主窗口的播放状态。流播完后往回跳要重拉，不能只改 currentTime。 */
export function useStageMirror(opts: {
  enabled: () => boolean
  playing: () => boolean | undefined
  time: () => number | undefined
  getVideo: () => HTMLVideoElement | undefined
}) {
  let replayMark = -1
  let reopenUntil = 0
  let holdWant: boolean | null = null
  let holdBaseline: boolean | null = null

  /** 单击后守住眼前这一下，直到主窗口播放态离开点击前的值。 */
  const holdUntil = (want: boolean, baseline: boolean) => {
    holdWant = want
    holdBaseline = baseline
  }

  createEffect(
    () => {
      if (!opts.enabled()) return null
      const playing = opts.playing()
      if (typeof playing !== 'boolean') return null
      return { playing, time: opts.time() }
    },
    (snap) => {
      const el = opts.getVideo()
      if (!el || !snap) return
      let playing = snap.playing
      if (holdWant !== null) {
        if (playing === holdWant || (holdBaseline !== null && playing !== holdBaseline)) {
          holdWant = null
          holdBaseline = null
        } else {
          playing = holdWant
        }
      }
      const time = snap.time
      const hasTime = typeof time === 'number' && Number.isFinite(time)
      const at = hasTime ? time : 0
      const backward = hasTime && at + 0.4 < el.currentTime
      const far = hasTime && Math.abs(el.currentTime - at) > 1.5 && Date.now() > reopenUntil
      if (playing && (el.ended || backward || far) && Math.abs(replayMark - at) > 0.8) {
        const next = reopenStreamSrc(el.currentSrc || el.src, at)
        if (next) {
          replayMark = at
          reopenUntil = Date.now() + 2500
          el.src = next
          return
        }
        try { el.currentTime = at } catch { /* 尚未可寻址 */ }
      }
      if (playing) {
        if (el.paused || el.ended) void el.play().catch(() => {})
      } else {
        el.pause()
      }
    },
  )

  return { holdUntil }
}

export function createVideoSurfaceClick(opts: {
  bare?: boolean
  stage?: boolean
  onStageClick?: () => void
  externalPlaying?: boolean
  togglePlay: () => void
  getVideo: () => HTMLVideoElement | undefined
  holdUntil: (want: boolean, baseline: boolean) => void
}) {
  return () => {
    if (opts.bare) { opts.onStageClick?.(); return }
    if (!opts.stage) { opts.togglePlay(); return }
    const baseline = Boolean(opts.externalPlaying)
    const next = toggleStageElement(opts.getVideo())
    if (next !== null) opts.holdUntil(next, baseline)
    if (baseline !== next) opts.onStageClick?.()
  }
}
