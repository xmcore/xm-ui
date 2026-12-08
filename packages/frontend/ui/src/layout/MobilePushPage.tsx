/**
 * MobilePushPage — 全生态统一移动端全屏推入子页容器
 *
 * 特性：
 * 1. 通过 Portal 挂载至 document.body，全屏遮罩（彻底盖住底部 TabBar）；
 * 2. 首帧自右侧平滑推入；左侧边缘（默认 <= 28px）支持跟手向右滑动返回，松手按距离/速度阈值自动完成或回弹；
 * 3. 自动联动全局系统返回栈（@xm/shell 的 pushMobileBackHandler 或自定义 onRegisterBack），支持安卓物理返回与系统边缘侧滑；
 * 4. 关闭瞬间立即放开 pointer-events，并带 280ms 兜底卸载，杜绝 WebView2 透明遮罩残留卡死。
 */
import { createSignal, onSettled, Portal, Show, type JSX } from '../utils/solidCompat'
import { xmZVar } from '@xmcore/tokens'
import { MobileNavBar } from './MobileNavBar'

export interface MobilePushPageContext {
  /** 触发平滑右滑退出动画并在结束后回调 onClose */
  close: () => void
}

export interface MobilePushPageProps {
  /** 顶部导航栏标题（showNavBar 为 true 时展示） */
  title?: string
  /** 是否展示顶部 MobileNavBar（默认 true；登录页等自带右上角关闭按钮的场景可设为 false） */
  showNavBar?: boolean
  /** 左侧边缘右滑触发热区宽度（px，默认 28） */
  edgeWidth?: number
  /** 自定义 z-index（默认使用 drawerElevated 令牌） */
  zIndex?: number | string
  /** 注册系统返回拦截器（默认自动桥接 @xm/shell 的全局返回栈） */
  onRegisterBack?: (handler: () => boolean) => (() => void) | void
  /** 退出动画完成后的卸载回调 */
  onClose: () => void
  /** 面板容器额外类名 */
  class?: string
  /** 内容区额外类名 */
  bodyClass?: string
  children: JSX.Element | ((ctx: MobilePushPageContext) => JSX.Element)
}

type GlobalBackRegister = (handler: () => boolean) => () => void

function registerSystemBack(handler: () => boolean, customRegister?: MobilePushPageProps['onRegisterBack']): () => void {
  if (customRegister) {
    const dispose = customRegister(handler)
    return typeof dispose === 'function' ? dispose : () => {}
  }
  if (typeof window === 'undefined') return () => {}
  const globalReg = (window as unknown as { __XM_PUSH_MOBILE_BACK_HANDLER__?: GlobalBackRegister }).__XM_PUSH_MOBILE_BACK_HANDLER__
  if (typeof globalReg === 'function') {
    return globalReg(handler)
  }
  const onBack = (e: Event) => {
    if (handler()) e.preventDefault()
  }
  window.addEventListener('xm-mobile-back', onBack)
  return () => window.removeEventListener('xm-mobile-back', onBack)
}

export function MobilePushPage(props: MobilePushPageProps) {
  let panel: HTMLDivElement | undefined
  let startX = 0
  let startY = 0
  let lastX = 0
  let lastT = 0
  let velocity = 0
  let tracking = false
  let claimed = false
  let closed = false
  let notifiedClose = false

  const [x, setX] = createSignal(typeof window === 'undefined' ? 0 : window.innerWidth)
  const [dragging, setDragging] = createSignal(false)
  const [motion, setMotion] = createSignal(false)
  const [closing, setClosing] = createSignal(false)

  const widthOf = () => panel?.getBoundingClientRect().width || (typeof window !== 'undefined' ? window.innerWidth : 375)
  const edgeLimit = () => props.edgeWidth ?? 28

  let closeTimer = 0
  let popBack: (() => void) | undefined

  const notifyClosedOnce = () => {
    if (notifiedClose) return
    notifiedClose = true
    window.clearTimeout(closeTimer)
    popBack?.()
    popBack = undefined
    props.onClose()
  }

  const finish = () => {
    if (closed) return
    closed = true
    tracking = false
    claimed = false
    setClosing(true)
    setDragging(false)
    setMotion(true)
    setX(Math.max(widthOf(), 1))
    window.clearTimeout(closeTimer)
    // WebView2 有时不派发 transitionend，280ms 后强制卸载
    closeTimer = window.setTimeout(notifyClosedOnce, 280)
  }

  onSettled(() => {
    setX(widthOf())
    const frame = requestAnimationFrame(() => {
      setMotion(true)
      setX(0)
    })
    popBack = registerSystemBack(() => {
      finish()
      return true
    }, props.onRegisterBack)

    const onWinMove = (event: PointerEvent) => {
      if (!tracking || closed) return
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      if (!claimed) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        if (dx <= 0 || Math.abs(dy) > Math.abs(dx)) {
          tracking = false
          return
        }
        claimed = true
        setDragging(true)
      }
      const now = performance.now()
      const dt = now - lastT
      if (dt > 0) velocity = (event.clientX - lastX) / dt
      lastX = event.clientX
      lastT = now
      setX(Math.max(0, dx))
    }

    const onWinUp = () => {
      if (!tracking || closed) return
      tracking = false
      setDragging(false)
      if (claimed && (x() > widthOf() * 0.28 || velocity > 0.45)) {
        finish()
      } else {
        setX(0)
      }
      claimed = false
    }

    window.addEventListener('pointermove', onWinMove, { passive: true })
    window.addEventListener('pointerup', onWinUp, { passive: true })
    window.addEventListener('pointercancel', onWinUp, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(closeTimer)
      window.removeEventListener('pointermove', onWinMove)
      window.removeEventListener('pointerup', onWinUp)
      window.removeEventListener('pointercancel', onWinUp)
      popBack?.()
      popBack = undefined
    }
  })

  const onDown = (event: PointerEvent) => {
    if (closed || event.button !== 0 || event.clientX > edgeLimit()) return
    const target = event.target
    if (target instanceof Element && target.closest('button, a, input, textarea, select, [role="button"]')) return
    tracking = true
    claimed = false
    velocity = 0
    startX = lastX = event.clientX
    startY = event.clientY
    lastT = performance.now()
  }

  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target !== panel || event.propertyName !== 'transform' || !closed) return
    notifyClosedOnce()
  }

  const progress = () => {
    const w = widthOf()
    return w > 0 ? Math.min(1, Math.max(0, x() / w)) : 0
  }

  const resolvedChildren = () =>
    typeof props.children === 'function' ? props.children({ close: finish }) : props.children

  return (
    <Portal>
      <div
        class={['fixed inset-0', { 'pointer-events-none': closing() }]}
        style={{ 'z-index': props.zIndex ?? xmZVar('drawerElevated') }}
      >
        <div
          class="absolute inset-0 bg-black pointer-events-none"
          style={{ opacity: `${0.28 * (1 - progress())}` }}
        />
        <div
          ref={panel}
          class={['absolute inset-0 flex flex-col bg-[#ffffff] shadow-[-8px_0_24px_rgba(15,23,42,0.12)]', props.class || '']}
          style={{
            transform: `translate3d(${x()}px,0,0)`,
            transition: motion() && !dragging() ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
          onPointerDown={onDown}
          onTransitionEnd={onTransitionEnd}
        >
          <Show when={props.showNavBar !== false}>
            <MobileNavBar
              title={props.title}
              showBack={true}
              onBack={finish}
              class="border-b border-[#f1f5f9] bg-[#ffffff] shrink-0"
            />
          </Show>
          <div class={['flex-1 min-h-0 overflow-hidden bg-[#f9fafb]', props.bodyClass || '']}>
            {resolvedChildren()}
          </div>
        </div>
      </div>
    </Portal>
  )
}

export default MobilePushPage
