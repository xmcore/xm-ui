/**
 * @file ArcActionTrigger.tsx
 * @description 环形流光交互枢纽组件 (全生态统一的大圆半透明外环 + 中心独立图标 + 隙缝环形动态旋转提示文字)
 * 严格遵从单文件 ≤ 300 行死锁红线与无 CSS 斜杠类名规范
 */

import { Component, createMemo, createUniqueId, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export type ArcActionTheme = 'brand' | 'blue' | 'emerald' | 'cyan' | 'purple'

export interface ArcActionTriggerProps {
  /** 环形主提示文字 (如 "拖入视频 或 点击导入") */
  text: string
  /** 副标题或英文注解 (可选，与主文本交替对称显示) */
  subText?: string
  /** 是否自动闭环对称重复文字 (默认 true，生成 ✦ A ✦ A 或 ✦ A ✦ B 闭环环形文字) */
  repeat?: boolean
  /** 中心图标类名 (如 "i-carbon-video", "i-carbon-minimize", "i-carbon-video-add") */
  icon?: string
  /** 自定义中心图标/内容插槽 (优先级高于 icon) */
  iconContent?: JSX.Element
  /** 主题色调 (默认 'brand') */
  theme?: ArcActionTheme
  /** 点击回调 */
  onClick?: (e: MouseEvent) => void
  /** 双击回调 */
  onDblClick?: (e: MouseEvent) => void
  /** 大圆外径尺寸 (像素，默认 176px，即 w-44 h-44) */
  size?: number
  /** 小圆图标容器尺寸 (像素，默认 60px) */
  innerSize?: number
  /** 文字字号 (默认 12.5px) */
  fontSize?: number
  /** 旋转一周时长 (秒，默认 24s) */
  rotateDuration?: number
  /** 是否禁用旋转动效 (默认 false) */
  disableRotate?: boolean
  /** 额外容器类名 */
  class?: string
}

const THEME_STYLES: Record<ArcActionTheme, {
  outerBorder: string
  outerHoverBorder: string
  outerShadow: string
  innerBg: string
  innerBorder: string
  innerIcon: string
  textHover: string
}> = {
  brand: {
    outerBorder: 'border-[rgba(var(--brand-rgb),0.35)]',
    outerHoverBorder: 'hover:border-[var(--brand)]',
    outerShadow: 'shadow-[0_12px_40px_rgba(var(--brand-rgb),0.14)] hover:shadow-[0_16px_50px_rgba(var(--brand-rgb),0.22)]',
    innerBg: 'bg-[var(--brand-10)]',
    innerBorder: 'border-[rgba(var(--brand-rgb),0.25)]',
    innerIcon: 'text-[var(--brand)]',
    textHover: 'group-hover:text-[var(--brand)]',
  },
  blue: {
    outerBorder: 'border-[rgba(59,130,246,0.35)]',
    outerHoverBorder: 'hover:border-blue-500',
    outerShadow: 'shadow-[0_12px_40px_rgba(37,99,235,0.14)] hover:shadow-[0_16px_50px_rgba(37,99,235,0.22)]',
    innerBg: 'bg-[rgba(37,99,235,0.08)]',
    innerBorder: 'border-[rgba(59,130,246,0.25)]',
    innerIcon: 'text-blue-600',
    textHover: 'group-hover:text-blue-600',
  },
  emerald: {
    outerBorder: 'border-[rgba(16,185,129,0.35)]',
    outerHoverBorder: 'hover:border-emerald-500',
    outerShadow: 'shadow-[0_12px_40px_rgba(16,185,129,0.14)] hover:shadow-[0_16px_50px_rgba(16,185,129,0.22)]',
    innerBg: 'bg-[rgba(16,185,129,0.08)]',
    innerBorder: 'border-[rgba(16,185,129,0.25)]',
    innerIcon: 'text-emerald-600',
    textHover: 'group-hover:text-emerald-600',
  },
  cyan: {
    outerBorder: 'border-[rgba(6,182,212,0.35)]',
    outerHoverBorder: 'hover:border-cyan-500',
    outerShadow: 'shadow-[0_12px_40px_rgba(6,182,212,0.14)] hover:shadow-[0_16px_50px_rgba(6,182,212,0.22)]',
    innerBg: 'bg-[rgba(6,182,212,0.08)]',
    innerBorder: 'border-[rgba(6,182,212,0.25)]',
    innerIcon: 'text-cyan-600',
    textHover: 'group-hover:text-cyan-600',
  },
  purple: {
    outerBorder: 'border-[rgba(168,85,247,0.35)]',
    outerHoverBorder: 'hover:border-purple-500',
    outerShadow: 'shadow-[0_12px_40px_rgba(168,85,247,0.14)] hover:shadow-[0_16px_50px_rgba(168,85,247,0.22)]',
    innerBg: 'bg-[rgba(168,85,247,0.08)]',
    innerBorder: 'border-[rgba(168,85,247,0.25)]',
    innerIcon: 'text-purple-600',
    textHover: 'group-hover:text-purple-600',
  },
}

export const ArcActionTrigger: Component<ArcActionTriggerProps> = (props) => {
  const pathId = `orbit-path-${createUniqueId()}`
  const theme = createMemo(() => THEME_STYLES[props.theme || 'brand'])
  const outerDiameter = createMemo(() => props.size ?? 176)
  const innerDiameter = createMemo(() => props.innerSize ?? 60)

  // 轨道半径：精确置于大圆外壁与小圆内壁之间的正中央隙缝处
  const orbitRadius = createMemo(() => {
    const outerR = outerDiameter() / 2
    const innerR = innerDiameter() / 2
    return Math.round((outerR + innerR) / 2)
  })

  // 环形文字内容构造 (支持闭环对称重复，保证旋转到任意角度均能立即辨识)
  const formattedText = createMemo(() => {
    const shouldRepeat = props.repeat ?? true
    if (!shouldRepeat) return props.text
    if (props.subText) {
      return `✦ ${props.text} ✦ ${props.subText}`
    }
    return `✦ ${props.text} ✦ ${props.text}`
  })

  const cx = createMemo(() => outerDiameter() / 2)
  const cy = createMemo(() => outerDiameter() / 2)

  // 构造标准 360° 正向顺时针闭合圆环轨道 (从 12 点钟出发，经 6 点钟闭环)
  const circlePathD = createMemo(() => {
    const x = cx()
    const y = cy()
    const r = orbitRadius()
    return `M ${x},${y - r} A ${r},${r} 0 1,1 ${x},${y + r} A ${r},${r} 0 1,1 ${x},${y - r}`
  })

  return (
    <div
      class={`relative rounded-full flex items-center justify-center cursor-pointer select-none transition-all duration-300 group hover:scale-105 active:scale-95 bg-[rgba(255,255,255,0.75)] hover:bg-[rgba(255,255,255,0.92)] backdrop-blur-2xl border ${theme().outerBorder} ${theme().outerHoverBorder} ${theme().outerShadow} ${props.class || ''}`}
      style={{
        width: `${outerDiameter()}px`,
        height: `${outerDiameter()}px`,
      }}
      onClick={(e) => props.onClick?.(e)}
      onDblClick={(e) => props.onDblClick?.(e)}
    >
      {/* 隙缝环形文字旋转轨道层 (处于大圆与小圆之间，缓慢匀速 360° 自旋) */}
      <div
        class={`absolute inset-0 flex items-center justify-center pointer-events-none ${
          props.disableRotate ? '' : 'animate-spin'
        }`}
        style={{
          'animation-duration': `${props.rotateDuration || 24}s`,
          'animation-timing-function': 'linear',
        }}
      >
        <svg
          viewBox={`0 0 ${outerDiameter()} ${outerDiameter()}`}
          class="w-full h-full overflow-visible select-none"
        >
          <defs>
            <path id={pathId} d={circlePathD()} fill="none" stroke="none" />
          </defs>
          <text
            fill="currentColor"
            font-size={`${props.fontSize ?? 12.5}px`}
            font-weight="700"
            letter-spacing="0.16em"
            class={`text-gray-700 ${theme().textHover} transition-colors duration-200`}
          >
            <textPath
              href={`#${pathId}`}
              startOffset="50%"
              text-anchor="middle"
            >
              {formattedText()}
            </textPath>
          </text>
        </svg>
      </div>

      {/* 中心独立小圆容器 (居中安放 Logo 图标，与文字隙缝完全隔离不重叠) */}
      <div
        class={`relative z-10 rounded-full flex items-center justify-center transition-all duration-300 border shadow-inner ${theme().innerBg} ${theme().innerBorder} ${theme().innerIcon}`}
        style={{
          width: `${innerDiameter()}px`,
          height: `${innerDiameter()}px`,
        }}
      >
        <div class="flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
          <Show when={props.iconContent} fallback={<span class={`${props.icon || 'i-carbon-add'} text-2xl`} />}>
            {props.iconContent}
          </Show>
        </div>
      </div>
    </div>
  )
}

export default ArcActionTrigger
