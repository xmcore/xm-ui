/**
 * @file ArcText.tsx
 * @description 环形/弧形流光文字组件 (基于 SVG textPath，支持顶拱、底弧与全环绕)
 * 严格遵从单文件 ≤ 300 行死锁红线与无 CSS 斜杠类名规范
 */

import { Component, createMemo, createUniqueId, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface ArcTextProps {
  /** 显示的文本 */
  text: string
  /** 圆弧半径 (像素，默认 50) */
  radius?: number
  /** SVG 画布尺寸 (宽/高)，默认根据半径自适应 */
  size?: number
  /**
   * top / bottom 单弧 | full 整环（下半易倒置，不建议菜单用）|
   * dual 上下双弧同文案（正向可读，适合圆环菜单环绕）
   */
  placement?: 'top' | 'bottom' | 'full' | 'dual'
  /** 文字起始偏移百分比，默认 '50%' (水平居中) */
  startOffset?: string
  /** 文字锚点：'middle' | 'start' | 'end'，默认 'middle' */
  textAnchor?: 'middle' | 'start' | 'end'
  /** 字号大小 (默认 11px) */
  fontSize?: number | string
  /** 字体字重 */
  fontWeight?: string | number
  /** 字间距 (默认 '0.12em') */
  letterSpacing?: string
  /** 文字填充颜色 (默认 'currentColor') */
  color?: string
  /** 是否开启环绕缓慢旋转 */
  animateRotate?: boolean
  /** 旋转一周所需时间 (秒，默认 24s) */
  rotateDuration?: number
  /** 自定义 class */
  class?: string
  /** 自定义 style */
  style?: JSX.CSSProperties | string
  /** 可选嵌套子元素 (如中心图标/按钮) */
  children?: JSX.Element
}

export const ArcText: Component<ArcTextProps> = (props) => {
  const pathId = `arc-path-${createUniqueId()}`
  const r = createMemo(() => props.radius ?? 50)
  const svgSize = createMemo(() => props.size ?? (r() + 24) * 2)
  const cx = createMemo(() => svgSize() / 2)
  const cy = createMemo(() => svgSize() / 2)

  // 计算几何路径:
  // 1. top: 从左到右顺时针经过 12 点钟，字头朝外直立
  // 2. bottom: 从左到右逆时针经过 6 点钟，字头朝内直立呈现微笑弧
  // 3. full: 完整圆环闭环
  const paths = createMemo(() => {
    const radius = r()
    const x = cx()
    const y = cy()
    const mode = props.placement ?? 'bottom'
    const top = `M ${x - radius},${y} A ${radius},${radius} 0 0,1 ${x + radius},${y}`
    const bottom = `M ${x - radius},${y} A ${radius},${radius} 0 0,0 ${x + radius},${y}`
    if (mode === 'top') return { primary: top }
    if (mode === 'bottom') return { primary: bottom }
    if (mode === 'dual') return { primary: top, secondary: bottom }
    const full = `M ${x},${y - radius} A ${radius},${radius} 0 1,1 ${x},${y + radius} A ${radius},${radius} 0 1,1 ${x},${y - radius}`
    return { primary: full }
  })

  const fontSizeVal = createMemo(() => {
    const fs = props.fontSize ?? 11
    return typeof fs === 'number' ? `${fs}px` : fs
  })

  const pathIdSecondary = () => `${pathId}-b`

  const renderSvg = () => (
    <svg
      viewBox={`0 0 ${svgSize()} ${svgSize()}`}
      class="w-full h-full overflow-visible select-none pointer-events-none"
      style={{
        'transform-origin': '50% 50%',
        ...(props.animateRotate
          ? { animation: `xm-arc-text-rotate ${props.rotateDuration || 24}s linear infinite` }
          : {}),
      }}
    >
      <defs>
        <path id={pathId} d={paths().primary} fill="none" stroke="none" />
        <Show when={paths().secondary}>
          <path id={pathIdSecondary()} d={paths().secondary!} fill="none" stroke="none" />
        </Show>
      </defs>
      <text
        fill={props.color || 'currentColor'}
        font-size={fontSizeVal()}
        font-weight={props.fontWeight ?? 600}
        letter-spacing={props.letterSpacing ?? '0.12em'}
        class="transition-colors duration-200"
      >
        <textPath
          href={`#${pathId}`}
          startOffset={props.startOffset ?? '50%'}
          text-anchor={props.textAnchor ?? 'middle'}
        >
          {props.text}
        </textPath>
        <Show when={paths().secondary}>
          <textPath
            href={`#${pathIdSecondary()}`}
            startOffset={props.startOffset ?? '50%'}
            text-anchor={props.textAnchor ?? 'middle'}
          >
            {props.text}
          </textPath>
        </Show>
      </text>
    </svg>
  )

  return (
    <>
      <style>{`
        @keyframes xm-arc-text-rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <Show
        when={props.children}
        fallback={
          <div
            class={`relative flex items-center justify-center select-none ${props.class || ''}`}
            style={{
              width: `${svgSize()}px`,
              height: `${svgSize()}px`,
              ...(typeof props.style === 'object' ? props.style : {}),
            }}
          >
            {renderSvg()}
          </div>
        }
      >
        <div
          class={`relative flex items-center justify-center select-none ${props.class || ''}`}
          style={{
            width: `${svgSize()}px`,
            height: `${svgSize()}px`,
            ...(typeof props.style === 'object' ? props.style : {}),
          }}
        >
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
            {renderSvg()}
          </div>
          <div class="relative z-10 flex items-center justify-center">
            {props.children}
          </div>
        </div>
      </Show>
    </>
  )
}

export default ArcText
