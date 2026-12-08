/**
 * DeviceCompanionCard.tsx — 全生态统一端侧协同与手机伴侣管理全局卡片组件
 * 遵循极简微晶设计风格、高密度紧凑排版与图标驱动（Icon-Driven）理念，彻底消除冗余文本与笨重色块。
 * 遵循 300 行死锁红线与 SolidJS 2.0 规范。
 */
import { Show, type Component } from '../exports/components'
import { Tooltip } from './Tooltip'

export interface DeviceCompanionCardProps {
  connected: boolean
  installed: boolean
  installing?: boolean
  installProgressMsg?: string
  appName?: string
  brandColor?: string
  brandGradient?: string
  onInstall?: () => void
  onLaunch?: () => void
  onRefresh?: () => void
  class?: string
}

export const DeviceCompanionCard: Component<DeviceCompanionCardProps> = (props) => {
  const brandCol = () => props.brandColor || 'var(--brand-primary, #38bdf8)'
  const brandGrad = () =>
    props.brandGradient || 'linear-gradient(135deg, var(--brand-primary, #0284c7), #38bdf8)'

  return (
    <div
      class={`p-2.5 sm:p-3 rounded-2xl bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.08)] flex flex-col gap-2 text-white select-none transition-all ${
        props.class || ''
      }`}
    >
      {/* 首行：端侧协同标题、状态微晶徽标与极简刷新图标 */}
      <div class="flex items-center justify-between min-w-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="i-carbon-ibm-cloud-satellite text-sm shrink-0" style={{ color: brandCol() }} />
          <span class="text-xs font-bold text-white tracking-wide truncate">端侧协同</span>

          {/* 状态徽标 */}
          <Show
            when={props.connected}
            fallback={
              <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[rgba(255,255,255,0.06)] text-[rgba(255,255,255,0.45)]">
                <span class="w-1.5 h-1.5 rounded-full bg-slate-500" />
                <span>未连接真机</span>
              </span>
            }
          >
            <Show
              when={props.installed}
              fallback={
                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[rgba(251,191,36,0.15)] text-amber-300">
                  <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  <span>未安装伴侣</span>
                </span>
              }
            >
              <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[rgba(52,211,153,0.15)] text-emerald-300">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>已就绪</span>
              </span>
            </Show>
          </Show>
        </div>

        {/* 右上角图标组：仅保留紧凑极简图标按钮 */}
        <Show when={props.connected && props.onRefresh}>
          <Tooltip content="刷新端侧应用状态与连接通道">
            <button
              type="button"
              onClick={props.onRefresh}
              class="w-6 h-6 rounded-lg bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.6)] hover:text-white flex items-center justify-center cursor-pointer transition-all active:scale-90"
              title="刷新通道"
            >
              <span class="i-carbon-renew text-xs" />
            </button>
          </Tooltip>
        </Show>
      </div>

      {/* 次行：极简内容与图标化轻巧操作栏 */}
      <Show
        when={props.connected}
        fallback={
          <div class="flex items-center gap-1.5 pt-2 pb-0.5 mt-0.5 border-t border-[rgba(255,255,255,0.08)] text-[11px] text-[rgba(255,255,255,0.4)]">
            <span class="i-carbon-wireless-checkout text-xs shrink-0" />
            <span>请先在上方扫码连接真机，开启端侧流转互控</span>
          </div>
        }
      >
        <div class="flex items-center justify-between gap-2 pt-2.5 pb-0.5 mt-0.5 border-t border-[rgba(255,255,255,0.08)]">
          {/* 左侧说明微文案 */}
          <div class="flex items-center gap-1.5 min-w-0 text-[11px] text-[rgba(255,255,255,0.65)] py-0.5">
            <Show
              when={props.installed}
              fallback={
                <>
                  <span class="i-carbon-information text-xs text-[rgba(251,191,36,0.85)] shrink-0" />
                  <span class="truncate">需安装手机伴侣以支持双向同步</span>
                </>
              }
            >
              <span class="i-carbon-checkmark-filled text-xs text-emerald-400 shrink-0" />
              <span class="truncate">双向实时通道已联通</span>
            </Show>
          </div>

          {/* 右侧操作栏：图标驱动紧凑胶囊按钮 */}
          <div class="flex items-center gap-1.5 shrink-0">
            <Show
              when={props.installed}
              fallback={
                <button
                  type="button"
                  disabled={props.installing}
                  onClick={props.onInstall}
                  style={{ background: brandGrad() }}
                  class="px-3 py-1 rounded-lg text-xs font-semibold text-white shadow-xs hover:opacity-90 active:scale-95 cursor-pointer flex items-center gap-1.5 transition-all disabled:opacity-50"
                  title="向手机推送安装伴侣 APK"
                >
                  <Show
                    when={props.installing}
                    fallback={
                      <>
                        <span class="i-carbon-cloud-download text-xs" />
                        <span>安装 APK</span>
                      </>
                    }
                  >
                    <span class="i-carbon-progress-bar-round animate-spin text-xs" />
                    <span>{props.installProgressMsg || '安装中...'}</span>
                  </Show>
                </button>
              }
            >
              {/* 唤醒按钮 */}
              <button
                type="button"
                disabled={props.installing}
                onClick={props.onLaunch}
                class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.16)] text-white active:scale-95 cursor-pointer flex items-center gap-1 transition-all disabled:opacity-50"
                title="唤醒手机端伴侣应用"
              >
                <Show
                  when={props.installing}
                  fallback={
                    <>
                      <span class="i-carbon-launch text-xs" />
                      <span>唤醒</span>
                    </>
                  }
                >
                  <span class="i-carbon-progress-bar-round animate-spin text-xs" />
                  <span>处理中...</span>
                </Show>
              </button>

              {/* 重新推包升级图标按钮 */}
              <Tooltip content="重新推送安装伴侣 APK">
                <button
                  type="button"
                  disabled={props.installing}
                  onClick={props.onInstall}
                  class="w-6 h-6 rounded-lg bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.6)] hover:text-white flex items-center justify-center cursor-pointer transition-all active:scale-90 disabled:opacity-50"
                  title="重新安装"
                >
                  <span class="i-carbon-upgrade text-xs" />
                </button>
              </Tooltip>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}
