/**
 * RemoteQualityHud — 远程桌面网络质量悬浮药丸组件
 * 严格遵循 docs/standards/ 规范，单文件严格 ≤ 300 行
 */
import { Show } from 'solid-js'
import type { RemoteQualityMetrics } from './types'

export interface RemoteQualityHudProps {
  metrics: RemoteQualityMetrics
  class?: string
}

export function RemoteQualityHud(props: RemoteQualityHudProps) {
  const isHealthy = () => props.metrics.rtt < 80 && props.metrics.lossRate < 2
  const isWarning = () => props.metrics.rtt >= 80 && props.metrics.rtt < 180

  const statusColor = () => {
    if (isHealthy()) return 'bg-emerald-500'
    if (isWarning()) return 'bg-amber-500'
    return 'bg-rose-500'
  }

  const channelLabel = () => {
    switch (props.metrics.channel) {
      case 'lan': return '局域网直连'
      case 'p2p': return 'P2P 直连'
      case 'relay': return '高速中继'
      default: return '未知通道'
    }
  }

  return (
    <div
      class={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-slate-200 shadow-sm text-[11px] text-slate-700 select-none pointer-events-auto backdrop-blur-none transition-all ${
        props.class || ''
      }`}
    >
      {/* 状态呼吸灯 */}
      <span class="relative flex h-2 w-2">
        <span class={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${statusColor()}`} />
        <span class={`relative inline-flex rounded-full h-2 w-2 ${statusColor()}`} />
      </span>

      {/* 通道类型 */}
      <span class="font-medium text-slate-600">{channelLabel()}</span>

      <span class="text-slate-300">|</span>

      {/* RTT 往返时延 */}
      <span class="font-mono">
        <span class="text-slate-400">RTT:</span>{' '}
        <span class={isHealthy() ? 'text-slate-800 font-bold' : isWarning() ? 'text-amber-600 font-bold' : 'text-rose-600 font-bold'}>
          {Math.round(props.metrics.rtt)}ms
        </span>
      </span>

      <span class="text-slate-300">|</span>

      {/* 实时帧率 */}
      <span class="font-mono">
        <span class="text-slate-400">FPS:</span>{' '}
        <span class="font-bold text-slate-800">{Math.round(props.metrics.fps)}</span>
      </span>

      {/* 丢包率预警（有丢包才显示） */}
      <Show when={props.metrics.lossRate > 0}>
        <span class="text-slate-300">|</span>
        <span class="font-mono text-rose-500">
          <span class="text-slate-400">丢包:</span> {props.metrics.lossRate.toFixed(1)}%
        </span>
      </Show>

      {/* 分辨率 */}
      <Show when={props.metrics.resolution}>
        <span class="text-slate-300">|</span>
        <span class="font-mono text-slate-500">
          {props.metrics.resolution!.width}×{props.metrics.resolution!.height}
        </span>
      </Show>
    </div>
  )
}
