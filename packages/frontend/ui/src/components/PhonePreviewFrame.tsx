import type { JSX } from '../utils/solidCompat'

export interface PhonePreviewFrameProps {
  children?: JSX.Element
  class?: string
  /** 状态栏时间。不传则用打开这一刻的时分，避免预览区跟着秒针刷新。 */
  time?: string
}

function clockNow(): string {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

/** 浅色手机框。只负责外壳，屏幕里的业务由调用方放入 children。 */
export function PhonePreviewFrame(props: PhonePreviewFrameProps) {
  return (
    <div class={['w-[280px] max-w-full rounded-[28px] border border-[var(--border-subtle)] bg-white shadow-sm overflow-hidden', props.class]}>
      <div class="h-7 px-4 flex items-center justify-between text-[10px] text-[var(--text-secondary)] bg-[#f9fafb]">
        <span>{props.time || clockNow()}</span>
        <span class="i-carbon-wifi text-xs" />
      </div>
      <div class="min-h-[460px] bg-white">{props.children}</div>
      <div class="h-4 flex items-center justify-center bg-white">
        <div class="w-16 h-1 rounded-full bg-[var(--border-subtle)]" />
      </div>
    </div>
  )
}
