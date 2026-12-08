/**
 * @file HoloTelemetryHUD.solid.tsx
 * @description 星舰全息驾驶舱四角专业 HUD 仪器探针矩阵 (SolidJS 2.0 纯响应式)
 * 严格遵从单文件 ≤ 300 行死锁红线与无 CSS 斜杠类名规范
 */

import { Component, Show } from 'solid-js'

export interface HoloTelemetryHUDProps {
  theme?: 'blue' | 'emerald'
  engineName?: string
  activeFormat?: string
  isProcessing?: boolean
  class?: string
}

export const HoloTelemetryHUD: Component<HoloTelemetryHUDProps> = (props) => {
  const isEmerald = () => props.theme === 'emerald'

  const borderClass = () =>
    isEmerald() ? 'border-emerald-300' : 'border-sky-300'

  const textPrimary = () =>
    isEmerald() ? 'text-emerald-700' : 'text-sky-700'

  const textSecondary = () => 'text-slate-600'

  const cardBase = () =>
    `bg-white border border-slate-200 shadow-sm transition-all`

  return (
    <div
      class={`absolute inset-0 pointer-events-none select-none p-3 sm:p-4 flex flex-col justify-between gap-2 ${props.class || ''}`}
    >
      {/* ═══ 顶部左右全息悬浮探针 ═══ */}
      <div class="flex flex-wrap items-start justify-between gap-2 w-full">
        {/* 左上：算力微架构与引擎心跳 */}
        <div
          class={`${cardBase()} border-l-2 ${borderClass()} pl-3 pt-2 pb-1.5 pr-3.5 rounded-lg`}
        >
          <div class="flex items-center gap-2 flex-wrap">
            <span
              class={`w-2 h-2 rounded-full shrink-0 ${
                props.isProcessing
                  ? isEmerald() ? 'bg-emerald-500 animate-ping' : 'bg-sky-500 animate-ping'
                  : isEmerald() ? 'bg-emerald-600' : 'bg-blue-600'
              }`}
            />
            <span class={`text-[11px] font-mono font-bold tracking-wide ${textPrimary()}`}>
              {props.engineName || (isEmerald() ? '星码折叠引擎 v2.4' : '全息流式引擎 v4.8')}
            </span>
            <span class={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
              isEmerald() ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-sky-50 text-sky-700 border border-sky-200'
            }`}>
              {props.isProcessing ? '硬件加速中' : 'GPU 直通'}
            </span>
          </div>

          <div class="flex items-center gap-2.5 mt-1.5">
            <div class="flex items-end gap-1 h-3.5 shrink-0">
              <span class={`w-1 rounded-sm ${isEmerald() ? 'bg-emerald-500' : 'bg-sky-500'} animate-pulse h-3`} />
              <span class={`w-1 rounded-sm ${isEmerald() ? 'bg-emerald-600' : 'bg-blue-600'} animate-pulse h-2`} style={{ 'animation-delay': '120ms' }} />
              <span class={`w-1 rounded-sm ${isEmerald() ? 'bg-teal-500' : 'bg-indigo-500'} animate-pulse h-3.5`} style={{ 'animation-delay': '240ms' }} />
              <span class={`w-1 rounded-sm ${isEmerald() ? 'bg-emerald-500' : 'bg-sky-500'} animate-pulse h-1.5`} style={{ 'animation-delay': '80ms' }} />
            </div>
            <p class={`text-[10px] ${textSecondary()}`}>
              管线：{props.isProcessing ? '高吞吐通道' : '零拷贝硬件直通'}
            </p>
          </div>
        </div>

        {/* 右上：音视频规格矩阵 */}
        <div
          class={`${cardBase()} border-r-2 ${borderClass()} pr-3 pt-2 pb-1.5 pl-3.5 rounded-lg flex flex-col items-end`}
        >
          <div class="flex items-center gap-2">
            <span class="text-[10px] tracking-wider text-slate-500 font-medium">
              编码规格矩阵
            </span>
            <span class={`text-[11px] font-mono font-bold ${textPrimary()}`}>[ + ]</span>
          </div>

          <div class="flex items-center gap-1.5 mt-1.5 flex-wrap justify-end">
            <span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-50 text-slate-700 border border-slate-200">
              10位高动态
            </span>
            <span class="px-1.5 py-0.5 rounded text-[10px] bg-slate-50 text-slate-700 border border-slate-200">
              4:2:2 无损采样
            </span>
            <span class={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
              isEmerald()
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-sky-50 text-sky-700 border-sky-200'
            }`}>
              {props.activeFormat || 'AV1/HEVC'}
            </span>
          </div>
        </div>
      </div>

      {/* ═══ 底部左右全息悬浮探针 ═══ */}
      <div class="flex flex-wrap items-end justify-between gap-2 w-full">
        {/* 左下：实时示波器 */}
        <div
          class={`${cardBase()} border-l-2 ${borderClass()} pl-3 pb-2 pt-1.5 pr-3.5 rounded-lg`}
        >
          <div class="flex items-center gap-1.5 mb-1">
            <span class={`i-carbon-activity text-xs ${textPrimary()}`} />
            <span class="text-[10px] text-slate-500 font-medium">
              {isEmerald() ? '声学波形示波器' : '码流实时示波器'}
            </span>
          </div>

          <div class="flex items-center gap-2.5">
            <svg class="w-24 h-5 overflow-visible" viewBox="0 0 112 20">
              <path
                d="M 0 10 Q 14 2, 28 10 T 56 10 T 84 10 T 112 10"
                fill="none"
                stroke={isEmerald() ? '#059669' : '#0284c7'}
                stroke-width="1.8"
                stroke-linecap="round"
                class={props.isProcessing ? 'animate-pulse' : ''}
              />
            </svg>
            <span class={`text-[10px] font-mono font-bold ${textPrimary()}`}>
              {props.isProcessing ? '84.2 Mb/s' : '48.0 kHz · 正常'}
            </span>
          </div>
        </div>

        {/* 右下：帧率与无损缓存探针 */}
        <div
          class={`${cardBase()} border-r-2 ${borderClass()} pr-3 pb-2 pt-1.5 pl-3.5 rounded-lg flex flex-col items-end`}
        >
          <div class="flex items-center gap-2">
            <span class="text-[10px] font-mono text-slate-600">
              60 帧锁定 · 0.4ms
            </span>
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div class="flex items-center gap-2 mt-1">
            <span class={`text-[10px] ${textSecondary()}`}>
              无损缓存：已就绪
            </span>
            <span class={`text-[10px] font-mono font-bold ${textPrimary()}`}>
              [{props.activeFormat || '就绪'}]
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HoloTelemetryHUD
