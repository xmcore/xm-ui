import { Show } from '../utils/solidCompat'
import { Button } from './Button'
import { Checkbox } from './Checkbox'

export type XmPermissionKind =
  | 'microphone'
  | 'camera'
  | 'screen'
  | 'notification'
  | 'geolocation'
  | 'clipboard'
  | 'device'

export interface PermissionMeta {
  title: string
  headline: string
  icon: string
  description: string
  confirmText: string
}

export const ECOSYSTEM_PERMISSION_META: Record<XmPermissionKind, PermissionMeta> = {
  microphone: {
    title: '麦克风权限',
    headline: '申请使用本地麦克风',
    icon: 'i-carbon-microphone-filled',
    description: '用于语音录入与实时转写，仅在本地安全处理',
    confirmText: '允许并开始录音',
  },
  camera: {
    title: '摄像头权限',
    headline: '申请使用本地摄像头',
    icon: 'i-carbon-camera',
    description: '用于画面采集与扫码识别，可随时关闭',
    confirmText: '允许开启摄像头',
  },
  screen: {
    title: '屏幕捕获权限',
    headline: '申请捕获屏幕画面',
    icon: 'i-carbon-screen',
    description: '用于快捷截图与录屏，数据仅保存在本地',
    confirmText: '允许屏幕捕获',
  },
  notification: {
    title: '系统通知权限',
    headline: '申请发送桌面通知',
    icon: 'i-carbon-notification',
    description: '任务完成时通过桌面弹窗第一时间提醒您',
    confirmText: '允许发送通知',
  },
  geolocation: {
    title: '位置服务权限',
    headline: '申请获取当前位置',
    icon: 'i-carbon-location',
    description: '用于就近匹配低延迟节点，不共享精确坐标',
    confirmText: '允许获取位置',
  },
  clipboard: {
    title: '剪贴板权限',
    headline: '申请读取系统剪贴板',
    icon: 'i-carbon-paste',
    description: '用于一键粘贴对方连接码、设备号与口令',
    confirmText: '允许读取剪贴板',
  },
  device: {
    title: '硬件外设权限',
    headline: '申请连接本地外设',
    icon: 'i-carbon-usb',
    description: '用于直连 USB、串口或移动终端调试设备',
    confirmText: '允许连接设备',
  },
}

export interface EcosystemPermissionCardProps {
  kind?: XmPermissionKind
  remember?: boolean
  onRememberChange?: (checked: boolean) => void
  showAction?: boolean
  onConfirm?: () => void
  class?: string
}

/** 全生态统一系统权限申请主体卡片（三层同心主题色光晕 + 安全盾牌角标 + 记住授权勾选） */
export function EcosystemPermissionCard(props: EcosystemPermissionCardProps) {
  const meta = () => ECOSYSTEM_PERMISSION_META[props.kind || 'microphone'] || ECOSYSTEM_PERMISSION_META.microphone

  return (
    <div class={`flex flex-col items-center text-center pt-2 pb-1 space-y-3 ${props.class || ''}`}>
      {/* 视觉主角：三层同心光晕 + 主题色立体主图标 + 右下角安全盾牌角标 */}
      <div class="relative w-24 h-24 rounded-full bg-[var(--brand-10,rgba(37,99,235,0.06))] flex items-center justify-center">
        <div class="w-18 h-18 rounded-full bg-[var(--brand-10,rgba(37,99,235,0.12))] flex items-center justify-center">
          <div class="w-13 h-13 rounded-2xl bg-[var(--brand)] text-white shadow-md flex items-center justify-center">
            <span class={`${meta().icon} text-2xl`} />
          </div>
        </div>
        <div class="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-white border border-slate-100 shadow-xs flex items-center justify-center text-[var(--brand)]">
          <span class="i-carbon-security text-xs" />
        </div>
      </div>

      {/* 极简标题与一句话描述 */}
      <div class="space-y-1">
        <div class="text-sm font-bold text-slate-800">{meta().headline}</div>
        <p class="text-xs text-slate-500 m-0">{meta().description}</p>
      </div>

      {/* 记住授权勾选 */}
      <div class="pt-0.5">
        <Checkbox
          checked={props.remember ?? true}
          onChange={(v) => props.onRememberChange?.(v)}
          label={<span class="text-xs font-normal text-slate-400">记住授权，下次不再提示</span>}
        />
      </div>

      <Show when={props.showAction}>
        <div class="w-full pt-2 border-t border-slate-100">
          <Button variant="primary" size="sm" class="w-full" onClick={() => props.onConfirm?.()}>
            <span class={`${meta().icon} mr-1.5`} />
            {meta().confirmText}
          </Button>
        </div>
      </Show>
    </div>
  )
}
