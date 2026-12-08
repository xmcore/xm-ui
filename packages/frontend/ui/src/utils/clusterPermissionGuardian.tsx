/**
 * clusterPermissionGuardian.tsx — 全生态统一系统权限与原生丑陋弹窗劫持守门人
 *
 * 核心使命（造汽车先造零件）：
 * 1. 随 @xmcore/ui 自动挂载至全生态 60+ 款产品，彻底拦截并接管 WebView2 / 浏览器默认的丑陋白框权限弹窗；
 * 2. 以多层同心光晕主题色大图标为视觉主角，搭配极简一句话说明与单一主行动按钮（移除冗余取消按钮）；
 * 3. 单文件严格遵守 ≤ 300 行架构红线。
 */

import { createSignal, Show, type Component } from 'solid-js'
// SolidJS 2.0 已将渲染器拆分为独立包：solid-js 的 exports 不再暴露 "./web" 子路径。
// 从 'solid-js/web' 导入会让外部用户构建期直接报
// "./web is not exported under the conditions [...]"，必须用 @solidjs/web。
import { render } from '@solidjs/web'
import { Dialog } from '../components/Dialog'
import { Button } from '../components/Button'
import {
  ECOSYSTEM_PERMISSION_META,
  EcosystemPermissionCard,
  type XmPermissionKind,
} from '../components/EcosystemPermissionCard'

export type { XmPermissionKind }

const STORAGE_PREFIX = 'xm_ecosystem_perm_auth_v1_'
const LEGACY_MIC_KEY = 'xm_ai_mic_permission_authorized_v1'

/** 查询指定系统权限是否已在生态内授权 */
export function isEcosystemPermissionAuthorized(kind: XmPermissionKind): boolean {
  try {
    if (kind === 'microphone' && localStorage.getItem(LEGACY_MIC_KEY) === 'granted') return true
    return localStorage.getItem(`${STORAGE_PREFIX}${kind}`) === 'granted'
  } catch {
    return false
  }
}

/** 设置指定系统权限的持久化授权状态 */
export function setEcosystemPermissionAuthorized(kind: XmPermissionKind, granted: boolean): void {
  try {
    const key = `${STORAGE_PREFIX}${kind}`
    if (granted) {
      localStorage.setItem(key, 'granted')
      if (kind === 'microphone') localStorage.setItem(LEGACY_MIC_KEY, 'granted')
    } else {
      localStorage.removeItem(key)
      if (kind === 'microphone') localStorage.removeItem(LEGACY_MIC_KEY)
    }
  } catch {}
}

interface PendingDialogState {
  mode: 'permission' | 'alert'
  kind?: XmPermissionKind
  alertMessage?: string
  resolve: (ok: boolean) => void
}

const [pendingState, setPendingState] = createSignal<PendingDialogState | null>(null)
const [rememberChoice, setRememberChoice] = createSignal(true)
/** 并发 getUserMedia 会并行触发权限；单槽 pendingState 不能覆盖，须排队依次弹窗 */
const permissionQueue: Array<{ kind: XmPermissionKind; resolve: (ok: boolean) => void }> = []
let hostMounted = false

function drainPermissionQueue(): void {
  if (pendingState() !== null || !permissionQueue.length) return
  const next = permissionQueue[0]
  setRememberChoice(true)
  setPendingState({
    mode: 'permission',
    kind: next.kind,
    resolve: (ok: boolean) => {
      permissionQueue.shift()
      if (ok && rememberChoice() && next.kind) setEcosystemPermissionAuthorized(next.kind, true)
      setPendingState(null)
      next.resolve(ok)
      drainPermissionQueue()
    },
  })
}

const XmGlobalPermissionHost: Component = () => {
  const current = () => pendingState()
  const meta = () => (current()?.kind ? ECOSYSTEM_PERMISSION_META[current()!.kind!] : ECOSYSTEM_PERMISSION_META.microphone)

  const handleClose = (allowed: boolean) => {
    const st = current()
    if (!st) return
    if (st.mode === 'permission') {
      st.resolve(allowed)
      return
    }
    setPendingState(null)
    st.resolve(allowed)
  }

  return (
    <Show when={current()}>
      <Dialog
        open={true}
        onClose={() => handleClose(false)}
        title={current()?.mode === 'alert' ? '系统提示' : meta().title}
        width="360px"
        glass={false}
        footer={
          <Button variant="primary" class="w-full" onClick={() => handleClose(true)}>
            <Show when={current()?.mode === 'permission'}>
              <span class={`${meta().icon} mr-1.5`} />
            </Show>
            {current()?.mode === 'alert' ? '我知道了' : meta().confirmText}
          </Button>
        }
      >
        <Show
          when={current()?.mode === 'permission'}
          fallback={
            <div class="py-2 text-xs text-slate-700 text-center leading-relaxed whitespace-pre-wrap">
              {current()?.alertMessage}
            </div>
          }
        >
          <EcosystemPermissionCard
            kind={current()?.kind || 'microphone'}
            remember={rememberChoice()}
            onRememberChange={(v) => setRememberChoice(v)}
          />
        </Show>
      </Dialog>
    </Show>
  )
}

function ensureHostMounted(): void {
  if (hostMounted || typeof document === 'undefined' || !document.body) return
  hostMounted = true
  const container = document.createElement('div')
  container.id = 'xm-ecosystem-permission-guardian-root'
  document.body.appendChild(container)
  render(() => <XmGlobalPermissionHost />, container)
}

/** 主动唤起全生态统一风格的权限申请弹窗（已授权时直接返回 true） */
export function requestEcosystemPermission(kind: XmPermissionKind): Promise<boolean> {
  if (isEcosystemPermissionAuthorized(kind)) return Promise.resolve(true)
  ensureHostMounted()
  return new Promise<boolean>((resolve) => {
    permissionQueue.push({ kind, resolve })
    // Solid 2：勿在 createTrackedEffect / onSettled 同步路径里改队列，推迟到微任务
    queueMicrotask(() => drainPermissionQueue())
  })
}

/** 安装全生态原生权限与丑陋弹窗全局劫持守门人 */
export function installClusterPermissionGuardian(): void {
  if (typeof window === 'undefined') return
  if ((window as any).__XM_PERMISSION_GUARDIAN_INSTALLED__) return
  ;(window as any).__XM_PERMISSION_GUARDIAN_INSTALLED__ = true

  try {
    if (navigator.mediaDevices) {
      const origGetUserMedia = navigator.mediaDevices.getUserMedia?.bind(navigator.mediaDevices)
      if (origGetUserMedia) {
        navigator.mediaDevices.getUserMedia = async (constraints?: MediaStreamConstraints) => {
          const kind: XmPermissionKind = constraints?.video ? 'camera' : 'microphone'
          const allowed = await requestEcosystemPermission(kind)
          if (!allowed) throw new DOMException('用户取消了媒体设备授权', 'NotAllowedError')
          return origGetUserMedia(constraints)
        }
      }
      const origGetDisplayMedia = navigator.mediaDevices.getDisplayMedia?.bind(navigator.mediaDevices)
      if (origGetDisplayMedia) {
        navigator.mediaDevices.getDisplayMedia = async (constraints?: DisplayMediaStreamOptions) => {
          const allowed = await requestEcosystemPermission('screen')
          if (!allowed) throw new DOMException('用户取消了屏幕捕获授权', 'NotAllowedError')
          return origGetDisplayMedia(constraints)
        }
      }
    }
  } catch {}

  try {
    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      const origReqPerm = Notification.requestPermission.bind(Notification)
      Notification.requestPermission = async (cb?: NotificationPermissionCallback): Promise<NotificationPermission> => {
        const allowed = await requestEcosystemPermission('notification')
        if (!allowed) {
          cb?.('denied')
          return 'denied'
        }
        try {
          return await origReqPerm(cb)
        } catch {
          cb?.('granted')
          return 'granted'
        }
      }
    }
  } catch {}

  try {
    if (navigator.geolocation) {
      const origGetPos = navigator.geolocation.getCurrentPosition?.bind(navigator.geolocation)
      if (origGetPos) {
        navigator.geolocation.getCurrentPosition = (success, error, options) => {
          void requestEcosystemPermission('geolocation').then((allowed) => {
            if (!allowed) {
              error?.({ code: 1, message: 'User denied Geolocation', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 } as GeolocationPositionError)
              return
            }
            origGetPos(success, error, options)
          })
        }
      }
    }
  } catch {}

  try {
    if (navigator.clipboard?.readText) {
      const origReadText = navigator.clipboard.readText.bind(navigator.clipboard)
      navigator.clipboard.readText = async () => {
        const allowed = await requestEcosystemPermission('clipboard')
        if (!allowed) {
          throw new DOMException('用户取消了剪贴板授权', 'NotAllowedError')
        }
        return origReadText()
      }
    }
  } catch {}

  try {
    window.alert = (message?: any) => {
      ensureHostMounted()
      setPendingState({
        mode: 'alert',
        alertMessage: String(message ?? ''),
        resolve: () => {},
      })
    }
  } catch {}
}

installClusterPermissionGuardian()
// 应用启动后即挂载守门人宿主，避免首次权限申请落在 createTrackedEffect 栈里触发 render
if (typeof window !== 'undefined') {
  queueMicrotask(() => ensureHostMounted())
}
