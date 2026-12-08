/**
 * remoteTouchGestures — 触屏手势 → 远端鼠标事件（纯逻辑，零 DOM 依赖，可单测）
 *
 * 两种操控模式（与主流远控一致，手机用户零学习成本）：
 * - direct  触屏模式：点哪里就点哪里。单击=左键；长按=右键；双击=双击；
 *                     长按后拖动 / 双击后按住拖动=左键拖拽；单指滑动=滚动（放大后改为平移画面）
 * - trackpad 触控板模式：整块屏幕当触控板，单指滑动=移动光标；单击=左键；长按=右键；
 *                     长按后拖动 / 双击后按住拖动=左键拖拽
 * 两种模式共用：双指捏合=本地缩放画面；双指同向滑动=滚轮；双指轻点=右键
 */
import type { RemoteInputEvent } from './types'

export type RemoteTouchMode = 'direct' | 'trackpad'
export interface RemoteTouchPoint { id: number; x: number; y: number }
export interface RemoteViewTransform { scale: number; tx: number; ty: number }
export interface RemoteRectLike { left: number; top: number; width: number; height: number }
export interface RemoteCursorPos { rx: number; ry: number }

export interface RemoteTouchGestureHost {
  mode(): RemoteTouchMode
  emit(ev: RemoteInputEvent): void
  /** 远端画面当前在屏幕上的矩形（已含本地缩放平移） */
  mediaRect(): RemoteRectLike | null
  /** 画布容器矩形（缩放焦点与平移边界的参照） */
  containerRect(): RemoteRectLike | null
  getView(): RemoteViewTransform
  setView(v: RemoteViewTransform): void
  getCursor(): RemoteCursorPos
  setCursor(c: RemoteCursorPos): void
  /** 长按判定成立（用于触感反馈） */
  onLongPress?(): void
  now?(): number
}

export const REMOTE_TOUCH = {
  tapSlop: 10,
  longPressMs: 480,
  doubleTapMs: 320,
  doubleTapSlop: 32,
  twoFingerTapMs: 350,
  maxScale: 4,
  trackpadSpeed: 1.5,
  scrollSpeed: 2.2,
  scrollFlushPx: 8,
  pinchSlop: 14,
  panSlop: 8,
  followMargin: 48,
} as const

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/** 约束本地缩放与平移：1 倍时归位，放大后平移不越出画面 */
export function clampRemoteView(v: RemoteViewTransform, cont: RemoteRectLike | null): RemoteViewTransform {
  const scale = Math.max(1, Math.min(REMOTE_TOUCH.maxScale, v.scale))
  if (scale <= 1.001 || !cont) return { scale: 1, tx: 0, ty: 0 }
  const maxX = ((scale - 1) * cont.width) / 2
  const maxY = ((scale - 1) * cont.height) / 2
  return {
    scale,
    tx: Math.max(-maxX, Math.min(maxX, v.tx)),
    ty: Math.max(-maxY, Math.min(maxY, v.ty)),
  }
}

interface OneFinger {
  id: number
  sx: number; sy: number
  lx: number; ly: number
  moved: boolean
  longFired: boolean
  dragging: boolean
  tapDrag: boolean
}
interface TwoFinger {
  t0: number
  dist0: number; mx0: number; my0: number
  dist: number; mx: number; my: number
  kind: 'none' | 'pinch' | 'scroll'
}

export function createRemoteTouchGestures(host: RemoteTouchGestureHost) {
  const now = () => (host.now ? host.now() : Date.now())
  const pts = new Map<number, RemoteTouchPoint>()
  let one: OneFinger | null = null
  let two: TwoFinger | null = null
  let lastTap: { t: number; x: number; y: number } | null = null
  let timer: ReturnType<typeof setTimeout> | null = null
  let ignoreUntilLift = false
  let accX = 0
  let accY = 0

  const clearTimer = () => { if (timer) { clearTimeout(timer); timer = null } }
  const norm = (x: number, y: number): RemoteCursorPos | null => {
    const r = host.mediaRect()
    if (!r || r.width <= 0 || r.height <= 0) return null
    return { rx: clamp01((x - r.left) / r.width), ry: clamp01((y - r.top) / r.height) }
  }
  const at = (x: number, y: number) => (host.mode() === 'trackpad' ? host.getCursor() : norm(x, y))
  const mouse = (type: 'mousemove' | 'mousedown' | 'mouseup', p: RemoteCursorPos | null, button = 0) => {
    if (p) host.emit({ type, button, rx: p.rx, ry: p.ry })
  }
  const click = (p: RemoteCursorPos | null, button: number) => {
    mouse('mousemove', p)
    mouse('mousedown', p, button)
    mouse('mouseup', p, button)
  }
  const scroll = (dx: number, dy: number) => {
    accX += dx
    accY += dy
    if (Math.abs(accX) < REMOTE_TOUCH.scrollFlushPx && Math.abs(accY) < REMOTE_TOUCH.scrollFlushPx) return
    host.emit({ type: 'scroll', deltaX: accX * REMOTE_TOUCH.scrollSpeed, deltaY: accY * REMOTE_TOUCH.scrollSpeed })
    accX = 0
    accY = 0
  }

  /** 触控板模式放大后，画面自动跟随光标，光标永不跑出可视区 */
  const followCursor = () => {
    const v = host.getView()
    const r = host.mediaRect()
    const c = host.containerRect()
    if (v.scale <= 1 || !r || !c) return
    const cur = host.getCursor()
    const px = r.left + cur.rx * r.width
    const py = r.top + cur.ry * r.height
    const m = REMOTE_TOUCH.followMargin
    let dx = 0
    let dy = 0
    if (px < c.left + m) dx = c.left + m - px
    else if (px > c.left + c.width - m) dx = c.left + c.width - m - px
    if (py < c.top + m) dy = c.top + m - py
    else if (py > c.top + c.height - m) dy = c.top + c.height - m - py
    if (dx || dy) host.setView(clampRemoteView({ scale: v.scale, tx: v.tx + dx, ty: v.ty + dy }, c))
  }

  const beginOne = (p: RemoteTouchPoint) => {
    const tapDrag = !!lastTap
      && now() - lastTap.t < REMOTE_TOUCH.doubleTapMs
      && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < REMOTE_TOUCH.doubleTapSlop
    one = { id: p.id, sx: p.x, sy: p.y, lx: p.x, ly: p.y, moved: false, longFired: false, dragging: false, tapDrag }
    if (host.mode() === 'direct') mouse('mousemove', norm(p.x, p.y))
    clearTimer()
    timer = setTimeout(() => {
      timer = null
      if (one && !one.moved) {
        one.longFired = true
        host.onLongPress?.()
      }
    }, REMOTE_TOUCH.longPressMs)
  }

  const releaseOne = () => {
    clearTimer()
    if (one?.dragging) mouse('mouseup', at(one.lx, one.ly))
    one = null
  }

  const moveOne = (p: RemoteTouchPoint) => {
    const o = one!
    const dx = p.x - o.lx
    const dy = p.y - o.ly
    if (!o.moved) {
      if (Math.hypot(p.x - o.sx, p.y - o.sy) < REMOTE_TOUCH.tapSlop) return
      o.moved = true
      if (!o.longFired) clearTimer()
    }
    o.lx = p.x
    o.ly = p.y
    const wantDrag = (o.longFired || o.tapDrag) && !o.dragging
    if (host.mode() === 'trackpad') {
      if (wantDrag) { o.dragging = true; mouse('mousedown', host.getCursor()) }
      const r = host.mediaRect()
      if (!r || r.width <= 0 || r.height <= 0) return
      const cur = host.getCursor()
      const next = {
        rx: clamp01(cur.rx + (dx * REMOTE_TOUCH.trackpadSpeed) / r.width),
        ry: clamp01(cur.ry + (dy * REMOTE_TOUCH.trackpadSpeed) / r.height),
      }
      host.setCursor(next)
      mouse('mousemove', next)
      followCursor()
      return
    }
    if (wantDrag) { o.dragging = true; mouse('mousedown', norm(o.sx, o.sy)) }
    if (o.dragging) { mouse('mousemove', norm(p.x, p.y)); return }
    const v = host.getView()
    if (v.scale > 1) host.setView(clampRemoteView({ scale: v.scale, tx: v.tx + dx, ty: v.ty + dy }, host.containerRect()))
    else scroll(-dx, -dy)
  }

  const endOne = () => {
    const o = one!
    clearTimer()
    one = null
    if (o.dragging) { mouse('mouseup', at(o.lx, o.ly)); return }
    if (o.moved) return
    if (o.longFired) { click(at(o.sx, o.sy), 2); return }
    // 双击第二下复用第一下的落点，保证系统判定为双击
    const second = o.tapDrag && lastTap
    click(second ? at(lastTap!.x, lastTap!.y) : at(o.sx, o.sy), 0)
    lastTap = second ? null : { t: now(), x: o.sx, y: o.sy }
  }

  const pair = () => {
    const [a, b] = [...pts.values()]
    return { dist: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
  }

  const moveTwo = () => {
    const t = two!
    const cur = pair()
    if (t.kind === 'none') {
      if (Math.abs(cur.dist - t.dist0) > REMOTE_TOUCH.pinchSlop) t.kind = 'pinch'
      else if (Math.hypot(cur.mx - t.mx0, cur.my - t.my0) > REMOTE_TOUCH.panSlop) t.kind = 'scroll'
      else return
      Object.assign(t, cur)
      return
    }
    const dmx = cur.mx - t.mx
    const dmy = cur.my - t.my
    if (t.kind === 'scroll') {
      scroll(-dmx, -dmy)
    } else {
      const c = host.containerRect()
      const v = host.getView()
      if (c && t.dist > 0) {
        const scale = Math.max(1, Math.min(REMOTE_TOUCH.maxScale, v.scale * (cur.dist / t.dist)))
        const k = scale / v.scale
        const fx = t.mx - (c.left + c.width / 2)
        const fy = t.my - (c.top + c.height / 2)
        host.setView(clampRemoteView({ scale, tx: fx - k * (fx - v.tx) + dmx, ty: fy - k * (fy - v.ty) + dmy }, c))
      }
    }
    Object.assign(t, cur)
  }

  return {
    start(points: RemoteTouchPoint[]) {
      for (const p of points) pts.set(p.id, p)
      if (pts.size === 1 && !ignoreUntilLift) beginOne(points[0]!)
      else if (pts.size === 2) {
        releaseOne()
        const cur = pair()
        two = { t0: now(), dist0: cur.dist, mx0: cur.mx, my0: cur.my, ...cur, kind: 'none' }
      }
    },
    move(points: RemoteTouchPoint[]) {
      for (const p of points) if (pts.has(p.id)) pts.set(p.id, p)
      if (two && pts.size >= 2) moveTwo()
      else if (one && pts.has(one.id)) moveOne(pts.get(one.id)!)
    },
    end(points: RemoteTouchPoint[]) {
      const endedOne = !!one && points.some((p) => p.id === one!.id)
      for (const p of points) pts.delete(p.id)
      if (two) {
        if (pts.size < 2) {
          const t = two
          two = null
          if (t.kind === 'none' && now() - t.t0 < REMOTE_TOUCH.twoFingerTapMs) click(at(t.mx0, t.my0), 2)
          ignoreUntilLift = pts.size > 0
        }
      } else if (endedOne) {
        endOne()
      }
      if (pts.size === 0) { ignoreUntilLift = false; accX = 0; accY = 0 }
    },
    /** 触摸被系统打断（来电、切后台）：释放按住的左键并清空状态 */
    cancel() {
      releaseOne()
      two = null
      pts.clear()
      ignoreUntilLift = false
      accX = 0
      accY = 0
    },
    resetView() {
      host.setView({ scale: 1, tx: 0, ty: 0 })
    },
  }
}

export type RemoteTouchGestures = ReturnType<typeof createRemoteTouchGestures>
