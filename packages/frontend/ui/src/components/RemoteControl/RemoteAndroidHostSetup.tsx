/**
 * Android 被控权限向导。
 * 开/关类走 Switch（状态以壳上报为准）；查看类走按钮，点开 Dialog 再进系统页。
 */
import { createSignal, createTrackedEffect, onSettled, Show } from 'solid-js'
import { isAndroid, isTauri, useMobile } from '@xmcore/utils'
import { Button, Dialog, IconButton, SettingCard, SettingRow, Switch, Tag } from '../../index'
import { toast } from '../Toast'

interface XmRemoteHost {
  requestCapture: () => void
  openAccessibility: () => void
  openAppSettings: () => void
  requestBattery: () => void
}

function hostBridge(): XmRemoteHost | null {
  const w = window as unknown as { XmRemoteHost?: XmRemoteHost }
  return w.XmRemoteHost ?? null
}

function callHost(method: keyof XmRemoteHost) {
  const bridge = hostBridge()
  if (!bridge) {
    toast.warning('当前壳没有授权桥，请安装刚打的星控 Android 包')
    return
  }
  if (method === 'requestCapture') bridge.requestCapture()
  else if (method === 'openAccessibility') bridge.openAccessibility()
  else if (method === 'openAppSettings') bridge.openAppSettings()
  else bridge.requestBattery()
}

export interface AndroidHostStatus {
  capture_ready: boolean
  inject_ready: boolean
  inject_backend: string
}

async function fetchHostStatus(): Promise<AndroidHostStatus | null> {
  if (!isTauri() || !isAndroid()) return null
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    return await invoke<AndroidHostStatus>('remote_android_host_status')
  } catch {
    return null
  }
}

type HostSheet = 'app' | 'battery'

export function RemoteAndroidHostSetup(props: { class?: string }) {
  const mobile = useMobile()
  const [status, setStatus] = createSignal<AndroidHostStatus | null>(null)
  const [loading, setLoading] = createSignal(false)
  const [sheet, setSheet] = createSignal<HostSheet | null>(null)

  const refresh = async () => {
    setLoading(true)
    try {
      setStatus(await fetchHostStatus())
    } finally {
      setLoading(false)
    }
  }

  onSettled(() => {
    void refresh()
  })

  createTrackedEffect(() => {
    if (!isTauri() || !isAndroid()) return
    const t = setInterval(() => void refresh(), 4000)
    return () => clearInterval(t)
  })

  const onCapture = (next: boolean) => {
    if (next) callHost('requestCapture')
    else setSheet('app')
  }

  const onInject = (next: boolean) => {
    if (next) callHost('openAccessibility')
    else setSheet('app')
  }

  const confirmSheet = () => {
    if (sheet() === 'battery') callHost('requestBattery')
    else callHost('openAppSettings')
    setSheet(null)
  }

  return (
    <Show when={isTauri() && isAndroid()}>
      <SettingCard
        class={props.class}
        icon="i-carbon-mobile"
        title="被控准备"
        subtitle="录屏、无障碍与后台保活"
        extra={
          <div class="flex items-center gap-1">
            <Tag type={status()?.capture_ready ? 'brand' : 'default'} size="xs" shape="pill">
              {status()?.capture_ready ? '录屏就绪' : '待授权'}
            </Tag>
            <IconButton
              icon="i-carbon-renew"
              size="xs"
              variant="ghost"
              loading={loading()}
              title="刷新状态"
              onClick={() => void refresh()}
            />
          </div>
        }
      >
        <SettingRow
          title="允许录屏"
          description="打开后在系统窗里同意整屏共享；关闭需到应用详情里收回"
        >
          <Switch checked={!!status()?.capture_ready} onChange={onCapture} aria-label="允许录屏" />
        </SettingRow>
        <SettingRow
          title="无障碍服务"
          description={
            status()?.inject_ready
              ? '远程点击已接通'
              : `未接通${status()?.inject_backend ? `（${status()!.inject_backend}）` : ''}，键鼠会被丢弃`
          }
        >
          <Switch checked={!!status()?.inject_ready} onChange={onInject} aria-label="无障碍服务" />
        </SettingRow>
        <SettingRow title="应用详情" description="受限设置、通知和权限总览">
          <Button size="sm" variant="outline" onClick={() => setSheet('app')}>
            查看
          </Button>
        </SettingRow>
        <SettingRow title="电池白名单" description="避免采屏被系统省电策略杀掉" divider={false}>
          <Button size="sm" variant="outline" onClick={() => setSheet('battery')}>
            去设置
          </Button>
        </SettingRow>
      </SettingCard>

      <Dialog
        open={sheet() !== null}
        onClose={() => setSheet(null)}
        hideHeader={mobile()}
        title={sheet() === 'battery' ? '电池白名单' : '应用详情'}
        description={sheet() === 'battery' ? '让采屏服务留在后台' : '系统权限与受限设置'}
        cancelText="关闭"
        okText={sheet() === 'battery' ? '去加入白名单' : '前往系统设置'}
        onOk={confirmSheet}
        size="sm"
      >
        <div class="flex flex-col gap-2 text-xs leading-relaxed text-[var(--text-secondary,#64748b)]">
          <Show when={mobile()}>
            <p class="text-sm font-bold text-[var(--text-primary,#0f172a)] m-0">
              {sheet() === 'battery' ? '电池白名单' : '应用详情'}
            </p>
          </Show>
          <Show
            when={sheet() === 'battery'}
            fallback={
              <p class="m-0">
                若系统提示受限设置，先在应用详情里允许星控，再打开无障碍。这里也可以看通知、电池和各项权限。
              </p>
            }
          >
            <p class="m-0">
              采屏和远控服务容易被省电策略杀掉。加入电池白名单后，后台采集更不容易中断。
            </p>
          </Show>
        </div>
      </Dialog>
    </Show>
  )
}
