/**
 * UsbDevicePortCard — 通用 USB 外设端口共享与挂载状态卡片
 *
 * 适用于 USB 网络共享、远程打印机/加密狗透传、ADB 设备桥接管理等场景。
 * 内置一键断开/停用的气泡二次确认保护，杜绝静默中断连接。
 */
import { Show } from '@solidjs/web'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { Tag } from './Tag'

export interface UsbDevicePortCardProps {
  deviceName: string
  serial: string
  busPort?: string
  deviceType?: string
  isShared: boolean
  boundClientIp?: string
  onToggleShare?: () => void
  onDelete?: () => void
  loading?: boolean
}

export function UsbDevicePortCard(props: UsbDevicePortCardProps) {
  return (
    <div class="p-4 rounded-xl bg-white border border-gray-200 flex flex-col gap-3 hover:border-[var(--brand)] transition-colors">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <span class="i-carbon-usb text-lg" />
          </div>
          <div class="min-w-0">
            <div class="text-sm font-semibold text-gray-900 truncate">{props.deviceName}</div>
            <div class="text-xs text-gray-500 truncate">
              序列号：{props.serial}
              <Show when={props.busPort}> · 端口 {props.busPort}</Show>
            </div>
          </div>
        </div>
        <Tag type={props.isShared ? 'success' : 'default'} size="sm">
          {props.isShared ? '共享中' : '未共享'}
        </Tag>
      </div>

      <Show when={props.boundClientIp}>
        <div class="text-xs text-gray-600 flex items-center gap-1.5 bg-gray-50 px-2.5 py-1.5 rounded-lg">
          <span class="i-carbon-network-3 text-[var(--brand)] shrink-0" />
          <span class="truncate">占用终端：{props.boundClientIp}</span>
        </div>
      </Show>

      <div class="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
        <Show when={props.onToggleShare}>
          <Show
            when={props.isShared}
            fallback={
              <Button
                size="sm"
                variant="primary"
                icon="i-carbon-share"
                loading={props.loading}
                onClick={() => props.onToggleShare?.()}
              >
                开启共享
              </Button>
            }
          >
            <Button
              size="sm"
              variant="secondary"
              icon="i-carbon-stop-outline"
              loading={props.loading}
              confirmTitle="确定断开当前 USB 共享？"
              confirmDescription="断开后远程终端正在访问的外设通道将立即释放"
              confirmOkVariant="danger"
              onConfirm={() => props.onToggleShare?.()}
            >
              停止共享
            </Button>
          </Show>
        </Show>

        <Show when={props.onDelete}>
          <IconButton
            size="sm"
            icon="i-carbon-trash-can"
            title="移除记录"
            confirmTitle="确定移除此设备记录？"
            confirmOkVariant="danger"
            onConfirm={() => props.onDelete?.()}
          />
        </Show>
      </div>
    </div>
  )
}
