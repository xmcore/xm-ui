/**
 * useMobile — 响应式三位一体全局单例 useMobile() 钩子
 * 严格对齐 docs/standards/mobile-adaptation.md 规范
 * 支持全生态标准平板响应式断点 (默认 768px) 及手机真机尺寸断点 (MOBILE_PHONE_BREAKPOINT = 430px)
 */
import { createSignal } from 'solid-js'
import { isTrueMobile } from './environment'

/** 手机端视口真实物理尺寸断点 (主流大屏手机 430px，如 iPhone Pro Max 430px、安卓旗舰 360~412px，桌面极限 320px) */
export const MOBILE_PHONE_BREAKPOINT = 430

/** 进入窄屏的窗口宽度。离开时用 NARROW_EXIT_PX，避免滚动条来回顶过 768 导致整页闪烁。 */
export const NARROW_ENTER_PX = 768
export const NARROW_EXIT_PX = 800

/**
 * 只用 window.innerWidth。media query 的视口会随滚动条出现而变窄，
 * 窄屏布局一去掉横向滚动条又变宽，断点会来回翻转。
 */
export function isNarrowViewport(currentlyNarrow: boolean): boolean {
  if (typeof window === 'undefined') return false
  if (isTrueMobile()) return true
  const width = window.innerWidth
  return currentlyNarrow ? width < NARROW_EXIT_PX : width < NARROW_ENTER_PX
}

const breakpointSignals = new Map<number, () => boolean>()

const [globalIsMobile, setGlobalIsMobile] = createSignal(
  typeof window !== 'undefined' ? isNarrowViewport(false) : false
)

if (typeof window !== 'undefined') {
  const checkMobile = () => {
    const isMob = isNarrowViewport(globalIsMobile())
    if (globalIsMobile() !== isMob) {
      setGlobalIsMobile(isMob)
    }

    // 同步更新所有自定义断点 Signal
    for (const [bp, sig] of breakpointSignals.entries()) {
      const isCustomMob = Boolean(isTrueMobile() || window.innerWidth <= bp)
      if (sig() !== isCustomMob) {
        ;(sig as any).set(isCustomMob)
      }
    }
  }

  // 三位一体同步监听：窗口 resize、横竖屏旋转、媒体查询断点切换
  window.addEventListener('resize', checkMobile, { passive: true })
  window.addEventListener('orientationchange', checkMobile, { passive: true })

  if (window.matchMedia) {
    try {
      const mql = window.matchMedia('(max-width: 767px)')
      if (mql.addEventListener) {
        mql.addEventListener('change', checkMobile)
      } else if ((mql as any).addListener) {
        ;(mql as any).addListener(checkMobile)
      }
    } catch (e) {}
  }
}

/**
 * 获取是否为移动模式的响应式 Signal
 * @param breakpoint 可选自定义断点。未指定或为 768 时返回生态标准 768px 单例；指定时按该断点判定
 */
export function useMobile(breakpoint?: number) {
  if (breakpoint === undefined || breakpoint === 768) {
    return globalIsMobile
  }

  let sig = breakpointSignals.get(breakpoint)
  if (!sig) {
    const [customIsMob, setCustomIsMob] = createSignal(
      typeof window !== 'undefined' ? Boolean(isTrueMobile() || window.innerWidth <= breakpoint) : false
    )
    ;(customIsMob as any).set = setCustomIsMob
    breakpointSignals.set(breakpoint, customIsMob)
    sig = customIsMob
  }
  return sig
}

/**
 * 专用于纯手机端 UI (如 MobileShell) 的响应式断点钩子
 * 默认以 430px (手机真实屏幕宽度) 为界，桌面端拖到 430px 以下或真实移动设备才触发
 */
export function usePhone(breakpoint = MOBILE_PHONE_BREAKPOINT) {
  return useMobile(breakpoint)
}
