import { createSignal, createMemo, For, Show, onSettled } from 'solid-js'
import { Portal } from '@solidjs/web'
import { xmZVar } from '@xmcore/tokens'

export type ToastType = 'success' | 'error' | 'info' | 'warning'
export type ToastPosition = 'top' | 'top-right' | 'top-left' | 'bottom' | 'bottom-right' | 'bottom-left'

export interface ToastOptions {
  duration?: number
  position?: ToastPosition
}

interface ToastItem {
  id: number
  type: ToastType
  message: string
  position: ToastPosition
}

let nextId = 0
const [toasts, setToasts] = createSignal<ToastItem[]>([])
const [globalPosition, setGlobalPosition] = createSignal<ToastPosition>('top')

// 🛡️ 全局智能防抖与重复抑制映射表：严格管控同文案频繁弹窗与自动销毁定时器
const activeToastTimers = new Map<number, ReturnType<typeof setTimeout>>()
const recentMessageMap = new Map<string, { id: number; timestamp: number }>()

export function removeToast(id: number) {
  const timer = activeToastTimers.get(id)
  if (timer) {
    clearTimeout(timer)
    activeToastTimers.delete(id)
  }
  setToasts((prev) => prev.filter((t) => t.id !== id))
}

function resolveParams(arg?: number | ToastOptions): { duration: number; position: ToastPosition } {
  if (typeof arg === 'number') {
    return { duration: arg, position: globalPosition() }
  }
  return {
    duration: arg?.duration ?? 3000,
    position: arg?.position ?? globalPosition(),
  }
}

function addToast(type: ToastType, message: string, arg?: number | ToastOptions): number {
  if (!message) return -1
  const cleanMsg = message.trim()
  if (!cleanMsg) return -1

  const now = Date.now()
  const { duration, position } = resolveParams(arg)
  const key = `${type}:${cleanMsg}`

  // 1. 智能去重：若屏幕上已有完全相同的文案正在显示，绝不新增重复弹窗，而是重置其展示倒计时
  const existing = toasts().find((t) => t.message === cleanMsg && t.type === type)
  if (existing) {
    const oldTimer = activeToastTimers.get(existing.id)
    if (oldTimer) clearTimeout(oldTimer)
    if (duration > 0) {
      const newTimer = setTimeout(() => {
        removeToast(existing.id)
      }, duration)
      activeToastTimers.set(existing.id, newTimer)
    }
    recentMessageMap.set(key, { id: existing.id, timestamp: now })
    return existing.id
  }

  // 2. 1.2 秒高频连击防刷屏：若短时间内再次触发相同文案，直接拦截，杜绝疯狂连击体验崩溃
  const recent = recentMessageMap.get(key)
  if (recent && now - recent.timestamp < 1200) {
    return recent.id
  }

  const id = nextId++
  // 同屏最多容纳 4 条，防止突发异常时弹窗淹没整个界面
  setToasts((prev) => {
    const list = prev.length >= 4 ? prev.slice(prev.length - 3) : prev
    return [...list, { id, type, message: cleanMsg, position }]
  })

  recentMessageMap.set(key, { id, timestamp: now })

  if (duration > 0) {
    const timer = setTimeout(() => {
      removeToast(id)
    }, duration)
    activeToastTimers.set(id, timer)
  }
  return id
}

/** Toast 统一调用 API（支持第二参数传毫秒数或 ToastOptions 配置对象） */
export const toast = Object.assign(
  (msg: string, type: ToastType = 'info', arg?: number | ToastOptions) => addToast(type, msg, arg),
  {
    success: (msg: string, arg?: number | ToastOptions) => addToast('success', msg, arg),
    error: (msg: string, arg?: number | ToastOptions) => addToast('error', msg, arg),
    info: (msg: string, arg?: number | ToastOptions) => addToast('info', msg, arg),
    warning: (msg: string, arg?: number | ToastOptions) => addToast('warning', msg, arg),
    clear: () => {
      activeToastTimers.forEach((t) => clearTimeout(t))
      activeToastTimers.clear()
      recentMessageMap.clear()
      setToasts([])
    },
    remove: (id: number) => removeToast(id),
    setPosition: (pos: ToastPosition) => setGlobalPosition(pos),
    config: (opts: { position?: ToastPosition }) => {
      if (opts.position) setGlobalPosition(opts.position)
    },
  }
)

/** 纯净矢量 SVG 图标 — 100% 离线自闭环渲染，状态辨识度极高 */
const ICON_SVGS: Record<ToastType, string> = {
  success: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" fill="#10b981"/><path d="M5.5 9.5L7.5 11.5L12.5 6.5" stroke="white" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  error: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" fill="#ef4444"/><path d="M6.5 6.5L11.5 11.5M11.5 6.5L6.5 11.5" stroke="white" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  info: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" fill="var(--brand, #3b82f6)"/><path d="M9 8V12.5M9 6V5.5" stroke="white" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  warning: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" fill="#f59e0b"/><path d="M9 6V10M9 12V12.5" stroke="white" stroke-width="1.6" stroke-linecap="round"/></svg>`,
}

const ALL_POSITIONS: ToastPosition[] = ['top', 'top-right', 'top-left', 'bottom', 'bottom-right', 'bottom-left']

const SAFE_TOP_OFFSET = 'calc(var(--xm-overlay-safe-top, max(var(--xm-safe-top-fallback, 0px), env(safe-area-inset-top, 0px))) + 16px)'
const SAFE_BOTTOM_OFFSET = 'calc(var(--xm-overlay-safe-bottom, max(var(--xm-safe-bottom-fallback, 0px), env(safe-area-inset-bottom, 0px))) + 20px)'
const SAFE_LEFT_OFFSET = 'calc(env(safe-area-inset-left, 0px) + 16px)'
const SAFE_RIGHT_OFFSET = 'calc(env(safe-area-inset-right, 0px) + 16px)'

const POSITION_CONTAINER_STYLES: Record<ToastPosition, Record<string, string>> = {
  'top': { top: SAFE_TOP_OFFSET, left: '0', right: '0', 'margin-inline': 'auto', 'align-items': 'center', 'flex-direction': 'column' },
  'top-right': { top: SAFE_TOP_OFFSET, right: SAFE_RIGHT_OFFSET, 'align-items': 'flex-end', 'flex-direction': 'column' },
  'top-left': { top: SAFE_TOP_OFFSET, left: SAFE_LEFT_OFFSET, 'align-items': 'flex-start', 'flex-direction': 'column' },
  'bottom': { bottom: SAFE_BOTTOM_OFFSET, left: '0', right: '0', 'margin-inline': 'auto', 'align-items': 'center', 'flex-direction': 'column-reverse' },
  'bottom-right': { bottom: SAFE_BOTTOM_OFFSET, right: SAFE_RIGHT_OFFSET, 'align-items': 'flex-end', 'flex-direction': 'column-reverse' },
  'bottom-left': { bottom: SAFE_BOTTOM_OFFSET, left: SAFE_LEFT_OFFSET, 'align-items': 'flex-start', 'flex-direction': 'column-reverse' },
}

export interface ToastContainerProps {
  /** 可选全局默认位置覆盖，例如 'bottom-right' */
  position?: ToastPosition
}

/**
 * ToastContainer — 必须挂载在 App 根节点的通知宿主
 * 内置自闭环浅色液态毛玻璃质感与 Portal 级刘海/手势条安全区避让，全生态开箱即用
 */
export function ToastContainer(props: ToastContainerProps) {
  onSettled(() => {
    if (props.position) setGlobalPosition(props.position)
  })

  // 按位置分组的 Toast 派生信号，只有当前位置有 Toast 时才渲染对应的宿主通道
  const toastsByPos = createMemo(() => {
    const map = new Map<ToastPosition, ToastItem[]>()
    ALL_POSITIONS.forEach((pos) => map.set(pos, []))
    for (const item of toasts()) {
      const list = map.get(item.position)
      if (list) list.push(item)
    }
    return map
  })

  return (
    <Portal>
      <For keyed={false} each={ALL_POSITIONS}>
        {(pos) => {
          const position = () => pos()
          const items = () => toastsByPos().get(position()) || []
          const isBottom = () => position().startsWith('bottom')

          return (
            <Show when={items().length > 0}>
              <div
                class="xm-toast-channel select-none"
                style={{
                  position: 'fixed',
                  'z-index': xmZVar('toast'),
                  display: 'flex',
                  'flex-direction': isBottom() ? 'column-reverse' : 'column',
                  gap: '8px',
                  'pointer-events': 'none',
                  width: 'min(92vw, 380px)',
                  ...POSITION_CONTAINER_STYLES[position()],
                }}
              >
                <For keyed={false} each={items()}>
                  {(t) => (
                    <div
                      class={`xm-toast-item xm-toast-glass ${isBottom() ? 'xm-toast-slide-up' : 'xm-toast-slide-down'}`}
                      style={{
                        'pointer-events': 'auto',
                        display: 'flex',
                        'align-items': 'center',
                        gap: '10px',
                        padding: '10px 14px',
                        'border-radius': '14px',
                        'font-size': '0.8125rem',
                        'font-weight': '600',
                        color: '#0f172a',
                        width: '100%',
                        'min-width': '0',
                        'max-width': '100%',
                      }}
                    >
                      <span
                        innerHTML={ICON_SVGS[t().type]}
                        style={{ 'flex-shrink': '0', display: 'flex' }}
                      />
                      <span style={{ flex: '1', 'line-height': '1.45', 'word-break': 'break-word' }}>
                        {t().message}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeToast(t().id)}
                        style={{
                          'flex-shrink': '0',
                          width: '24px',
                          height: '24px',
                          border: 'none',
                          background: 'transparent',
                          color: '#64748b',
                          cursor: 'pointer',
                          'border-radius': '6px',
                          'line-height': '1',
                          'font-size': '1.125rem',
                          display: 'flex',
                          'align-items': 'center',
                          'justify-content': 'center',
                          transition: 'color 0.15s ease, background-color 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = '#0f172a'
                          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.08)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = '#64748b'
                          e.currentTarget.style.backgroundColor = 'transparent'
                        }}
                        title="关闭"
                        aria-label="关闭"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          )
        }}
      </For>
      <style>{`
        .xm-toast-glass {
          background: var(--xm-glass-acrylic-bg, rgba(255, 255, 255, 0.76));
          backdrop-filter: blur(var(--xm-glass-acrylic-blur, 20px)) saturate(var(--xm-glass-acrylic-saturate, 185%)) contrast(var(--xm-glass-acrylic-contrast, 102%));
          -webkit-backdrop-filter: blur(var(--xm-glass-acrylic-blur, 20px)) saturate(var(--xm-glass-acrylic-saturate, 185%)) contrast(var(--xm-glass-acrylic-contrast, 102%));
          border: 1px solid var(--xm-glass-acrylic-border, rgba(255, 255, 255, 0.72));
          box-shadow: var(--xm-glass-acrylic-shadow, 0 12px 32px rgba(15, 23, 42, 0.12), 0 2px 8px rgba(15, 23, 42, 0.05), inset 0 1px 1px rgba(255, 255, 255, 0.85));
        }
        @keyframes xm-toast-in-down {
          from { opacity: 0; transform: translateY(-10px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes xm-toast-in-up {
          from { opacity: 0; transform: translateY(10px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .xm-toast-slide-down {
          animation: xm-toast-in-down 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .xm-toast-slide-up {
          animation: xm-toast-in-up 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </Portal>
  )
}
