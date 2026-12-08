/**
 * useRemoteTouch — 把触摸事件接到 remoteTouchGestures，并持有本地缩放 / 虚拟光标状态
 * 监听必须 passive:false 才能 preventDefault，阻止浏览器合成鼠标事件与页面滚动
 */
import { createSignal, onSettled } from 'solid-js'
import type { RemoteInputEvent } from './types'
import {
  createRemoteTouchGestures,
  type RemoteCursorPos,
  type RemoteTouchMode,
  type RemoteTouchPoint,
  type RemoteViewTransform,
} from './remoteTouchGestures'

export interface UseRemoteTouchOptions {
  container: () => HTMLElement | null | undefined
  media: () => Element | null | undefined
  mode: () => RemoteTouchMode
  enabled: () => boolean
  emit: (ev: RemoteInputEvent) => void
}

export function useRemoteTouch(opts: UseRemoteTouchOptions) {
  const [view, setView] = createSignal<RemoteViewTransform>({ scale: 1, tx: 0, ty: 0 })
  const [cursor, setCursor] = createSignal<RemoteCursorPos>({ rx: 0.5, ry: 0.5 })
  const [touched, setTouched] = createSignal(false)

  let viewNow: RemoteViewTransform = { scale: 1, tx: 0, ty: 0 }
  let cursorNow: RemoteCursorPos = { rx: 0.5, ry: 0.5 }

  const gestures = createRemoteTouchGestures({
    mode: opts.mode,
    emit: opts.emit,
    mediaRect: () => opts.media()?.getBoundingClientRect() ?? null,
    containerRect: () => opts.container()?.getBoundingClientRect() ?? null,
    getView: () => viewNow,
    setView: (v) => { viewNow = v; setView(v) },
    getCursor: () => cursorNow,
    setCursor: (c) => { cursorNow = c; setCursor(c) },
    onLongPress: () => { try { navigator.vibrate?.(12) } catch { /* 无触感马达 */ } },
  })

  const points = (list: TouchList): RemoteTouchPoint[] => {
    const out: RemoteTouchPoint[] = []
    for (let i = 0; i < list.length; i++) {
      const t = list[i]!
      out.push({ id: t.identifier, x: t.clientX, y: t.clientY })
    }
    return out
  }

  onSettled(() => {
    const el = opts.container()
    if (!el) return
    const guard = (fn: (p: RemoteTouchPoint[]) => void) => (e: TouchEvent) => {
      if (!opts.enabled()) return
      e.preventDefault()
      fn(points(e.changedTouches))
    }
    const onStart = guard((p) => { setTouched(true); gestures.start(p) })
    const onMove = guard((p) => gestures.move(p))
    const onEnd = guard((p) => gestures.end(p))
    const onCancel = () => gestures.cancel()
    const o: AddEventListenerOptions = { passive: false }
    el.addEventListener('touchstart', onStart, o)
    el.addEventListener('touchmove', onMove, o)
    el.addEventListener('touchend', onEnd, o)
    el.addEventListener('touchcancel', onCancel, o)
    return () => {
      gestures.cancel()
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onCancel)
    }
  })

  return { view, cursor, touched, resetView: gestures.resetView }
}
