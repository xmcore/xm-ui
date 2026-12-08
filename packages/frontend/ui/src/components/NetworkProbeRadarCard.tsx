/**
 * NetworkProbeRadarCard — 通用局域网声呐脉冲探测与节点分布概览卡片
 *
 * 适用于无线音响接收端发现、局域网存活设备探测与端口/节点概览展示。
 * 100% 绑定 `var(--brand)` 品牌令牌与纯净浅色卡片规范。
 */
import { Show } from '@solidjs/web'
import { Button } from './Button'
import { Tag } from './Tag'

export interface NetworkProbeRadarCardProps {
  title: string
  subnetOrEndpoint: string
  onlineCount: number
  avgLatencyMs?: number
  scanning?: boolean
  onTriggerScan?: () => void
}

export function NetworkProbeRadarCard(props: NetworkProbeRadarCardProps) {
  return (
    <div class="p-4 rounded-xl bg-white border border-gray-200 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5 min-w-0">
        <div class="w-11 h-11 rounded-xl bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
          <span class="i-carbon-radar text-2xl" />
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-sm font-bold text-gray-900 truncate">{props.title}</span>
            <Tag type={props.onlineCount > 0 ? 'success' : 'default'} size="sm">
              {props.onlineCount} 节点在线
            </Tag>
            <Show when={props.avgLatencyMs !== undefined}>
              <Tag type="brand" size="sm">
                {props.avgLatencyMs} ms
              </Tag>
            </Show>
          </div>
          <div class="text-xs text-gray-500 mt-1 truncate">
            探测网段 / 通道：{props.subnetOrEndpoint}
          </div>
        </div>
      </div>

      <Show when={props.onTriggerScan}>
        <Button
          size="sm"
          variant="primary"
          icon="i-carbon-renew"
          loading={props.scanning}
          onClick={() => props.onTriggerScan?.()}
        >
          立即声呐探测
        </Button>
      </Show>
    </div>
  )
}
