import { JSX, Show } from '../utils/solidCompat';
import { useGlass } from '../contexts/GlassContext';
/**
 * Empty — 空状态组件
 *
 * 统一：高端双环磨砂拟态底座、精致矢量图标、层次分明的柔和文字。
 * 支持整块区域点击回调交互（onClick）。
 */

export interface EmptyProps {
  description?: JSX.Element
  subtitle?: JSX.Element
  icon?: string
  /** 自定义图标额外类名（如颜色、间距等） */
  iconClass?: string
  /** 是否开启图标动态旋转加载动效 */
  spinning?: boolean
  class?: string
  /** 卡片/表格内嵌时缩小图标与留白，避免「空状态占半屏」 */
  compact?: boolean
  /** 正向提示（如「一切正常」），图标与主文案使用成功色系 */
  tone?: 'default' | 'positive'
  /** 底部操作插槽 */
  children?: JSX.Element
  /** 整块占位区域点击回调函数（支持直接点击唤起业务行为） */
  onClick?: (e: MouseEvent) => void
  /** 只覆盖这一处。不传则跟随 setXmSurface / useGlass() */
  glass?: boolean
}

export function Empty(props: EmptyProps) {
  const inheritedGlass = useGlass()
  const glassOn = () => props.glass ?? inheritedGlass()
  const compact = () => !!props.compact
  const positive = () => props.tone === 'positive'
  const isClickable = () => typeof props.onClick === 'function'

  // 如果图标未传或是陈旧默认值 i-carbon-task / i-carbon-data-base，自动升级为美观的 i-carbon-catalog 目录图标
  const displayIcon = () => {
    if (!props.icon || props.icon === 'i-carbon-task' || props.icon === 'i-carbon-data-base') {
      return 'i-carbon-catalog'
    }
    return props.icon
  }

  return (
    <div
      onClick={(e) => isClickable() && props.onClick!(e)}
      class={`flex flex-col items-center justify-center w-full transition-all duration-300 ${
        compact() ? 'py-6 gap-2.5' : 'py-12 gap-4'
      } ${
        isClickable()
          ? 'cursor-pointer select-none group hover:opacity-95 active:scale-[0.99]'
          : ''
      } ${props.class || ''}`}
    >
      {/* 高端双环磨砂拟态底座 */}
      <div
        class={`relative p-2.5 rounded-full border border-dashed transition-all duration-300 ${
          positive()
            ? 'border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.04)]'
            : glassOn()
            ? 'border-[rgba(255,255,255,0.22)] bg-[rgba(255,255,255,0.06)]'
            : 'border-[rgba(0,0,0,0.08)] bg-[rgba(0,0,0,0.015)]'
        } ${
          isClickable()
            ? 'group-hover:border-[var(--brand,#01B84C)] group-hover:scale-105 group-hover:shadow-[0_4px_16px_rgba(1,184,76,0.15)]'
            : ''
        }`}
      >
        <div
          class={`rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 shadow-sm ${
            compact() ? 'w-10 h-10 text-xl' : 'w-14 h-14 text-2xl'
          } ${
            positive()
              ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.25)] text-[#10b981]'
              : glassOn()
              ? 'border-[rgba(255,255,255,0.16)] text-white shadow-none'
              : 'bg-white border-[rgba(0,0,0,0.06)] text-[var(--brand,#01B84C)]'
          } ${
            isClickable()
              ? 'group-hover:shadow-md group-hover:border-[var(--brand,#01B84C)]'
              : ''
          }`}
          style={glassOn() && !positive() ? {
            background: 'rgba(15, 18, 28, 0.45)',
            'backdrop-filter': 'saturate(160%) blur(24px)',
            '-webkit-backdrop-filter': 'saturate(160%) blur(24px)',
          } : undefined}
        >
          <div
            class={`${displayIcon()} ${props.spinning ? 'animate-spin' : ''} ${props.iconClass || ''} transition-transform duration-300 ${
              isClickable() ? 'group-hover:scale-110' : ''
            }`}
          />
        </div>

        {/* 可点击交互微角标：带平滑微旋转动效的「+」号指示 */}
        <Show when={isClickable()}>
          <div
            class={`absolute bottom-0 right-0 rounded-full bg-[var(--brand,#01B84C)] text-white flex items-center justify-center shadow-md border-2 border-white transition-all duration-300 ${
              compact() ? 'w-4 h-4 text-[10px] -mr-0.5 -mb-0.5' : 'w-5 h-5 text-xs -mr-1 -mb-1'
            } group-hover:scale-125 group-hover:rotate-90 group-hover:shadow-[0_2px_8px_rgba(1,184,76,0.5)]`}
            title="点击快速触发操作"
          >
            <div class="i-carbon-add font-bold" />
          </div>
        </Show>
      </div>

      {/* 描述文案区域 */}
      <div class="text-center font-medium max-w-[min(100%,420px)] leading-relaxed flex flex-col items-center gap-1">
        {typeof props.description === 'string' || !props.description ? (
          <div
            class={`font-medium transition-colors tracking-wide ${
              compact() ? 'text-xs' : 'text-sm'
            } ${
              positive()
                ? 'text-[#059669]'
                : glassOn()
                ? 'text-[rgba(255,255,255,0.82)]'
                : isClickable()
                ? 'text-[var(--text-secondary,#475569)] group-hover:text-[var(--brand,#01B84C)]'
                : 'text-[var(--text-secondary,#475569)]'
            }`}
          >
            {props.description || '暂无数据'}
          </div>
        ) : (
          props.description
        )}

        <Show when={props.subtitle}>
          <div class={`text-xs font-normal transition-colors ${glassOn() ? 'text-[rgba(255,255,255,0.55)]' : 'text-[var(--text-tertiary,#94a3b8)]'} ${isClickable() ? 'group-hover:text-[var(--text-secondary,#475569)] group-hover:opacity-100' : ''}`}>
            {props.subtitle}
          </div>
        </Show>
      </div>

      {/* 辅助操作栏 */}
      <Show when={props.children}>
        <div class="mt-1 flex items-center gap-2">
          {props.children}
        </div>
      </Show>
    </div>
  )
}
