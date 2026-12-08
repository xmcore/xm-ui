/**
 * @file ChronoCurvedTimePill.solid.tsx
 * @description 时空星盘圆周同心圆弧弯曲时间药丸 (随圆盘曲率真实弯曲、左至右水平可读、告别生硬长方形)
 * 严格遵循单文件 ≤ 300 行死锁红线与无 CSS 斜杠类名规范
 */

import { Component, createMemo } from 'solid-js'

export interface ChronoCurvedTimePillProps {
  cx: number
  cy: number
  radius: number
  angle: number
  text: string
  theme: 'emerald' | 'pink' | 'amber' | 'cyan'
  pulse?: boolean
  class?: string
}

export const ChronoCurvedTimePill: Component<ChronoCurvedTimePillProps> = (props) => {
  // 生成确定性稳定的 SVG 路径 ID (避免每次微动重新生成 ID 导致 textPath 闪烁与 DOM 重建损耗)
  const pathId = `chrono-pill-${props.theme}-${Math.random().toString(36).slice(2, 8)}`

  // 主题配色字典 (严格遵守无 CSS 斜杠规范，使用 rgba 保证跨平台一致性)
  const themeColors = createMemo(() => {
    switch (props.theme) {
      case 'emerald':
        return {
          glow: 'rgba(16,185,129,0.4)',
          border: 'rgba(16,185,129,0.8)',
          bg: 'rgba(6,78,59,0.94)',
          text: '#6ee7b7',
        }
      case 'pink':
        return {
          glow: 'rgba(244,63,94,0.45)',
          border: 'rgba(244,63,94,0.85)',
          bg: 'rgba(159,18,57,0.94)',
          text: '#fda4af',
        }
      case 'amber':
        return {
          glow: 'rgba(245,158,11,0.45)',
          border: 'rgba(245,158,11,0.85)',
          bg: 'rgba(120,53,15,0.94)',
          text: '#fde68a',
        }
      case 'cyan':
      default:
        return {
          glow: 'rgba(56,189,248,0.4)',
          border: 'rgba(56,189,248,0.8)',
          bg: 'rgba(15,23,42,0.94)',
          text: '#67e8f9',
        }
    }
  })

  // 根据字数与中英字符动态计算圆周弧长与跨越角
  const spanAngle = createMemo(() => {
    let charUnits = 0
    for (let i = 0; i < props.text.length; i++) {
      charUnits += props.text.charCodeAt(i) > 255 ? 1.8 : 1
    }
    const safeUnits = Math.max(6, charUnits)
    // 11px 等宽字体每个英文字符宽约 6.6px，两侧保留充裕的半圆端帽与留白 (30px)，确保文字完全容纳在容器内
    const arcLen = safeUnits * 7.0 + 30
    return Math.min(0.9, Math.max(0.2, arcLen / Math.max(1, props.radius)))
  })

  // 计算圆弧起点与终点，并判断方向确保文字永远自左向右正向可读 (不倒立)
  const arcData = createMemo(() => {
    const r = props.radius
    const half = spanAngle() / 2
    // 在屏幕坐标系下，Y 轴向下。上半圆 (sin(angle) <= 0) 顺时针自左向右；下半圆 (sin(angle) > 0) 逆时针自左向右
    const isTop = Math.sin(props.angle) <= 0
    const startA = isTop ? props.angle - half : props.angle + half
    const endA = isTop ? props.angle + half : props.angle - half
    const sweep = isTop ? 1 : 0

    const x1 = props.cx + r * Math.cos(startA)
    const y1 = props.cy + r * Math.sin(startA)
    const x2 = props.cx + r * Math.cos(endA)
    const y2 = props.cy + r * Math.sin(endA)

    return {
      d: `M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2}`,
    }
  })

  return (
    <div class={`absolute inset-0 pointer-events-none select-none z-30 ${props.class || ''}`}>
      <svg class="w-full h-full absolute inset-0 pointer-events-none overflow-visible">
        <defs>
          <path id={pathId} d={arcData().d} fill="none" />
        </defs>

        {/* 1. 外发光描边层 */}
        <path
          d={arcData().d}
          fill="none"
          stroke={themeColors().glow}
          stroke-width="22"
          stroke-linecap="round"
          class={props.pulse ? 'animate-pulse' : ''}
        />

        {/* 2. 科技感亮色边界层 */}
        <path
          d={arcData().d}
          fill="none"
          stroke={themeColors().border}
          stroke-width="18"
          stroke-linecap="round"
        />

        {/* 3. 内部深色同心圆弧实体 (带有 stroke-linecap="round" 完美半圆圆角) */}
        <path
          d={arcData().d}
          fill="none"
          stroke={themeColors().bg}
          stroke-width="15"
          stroke-linecap="round"
        />

        {/* 4. 沿圆弧物理曲率弯曲排列的文字 (稍微调大至 11px 刚好撑满容器，水平+垂直绝对居中) */}
        <text
          fill={themeColors().text}
          font-size="11px"
          text-anchor="middle"
          style={{
            "font-size": "11px",
            "font-family": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
            "font-weight": "700",
            "letter-spacing": "0.02em",
            "line-height": "1",
            "user-select": "none",
          }}
          dy="4.0"
        >
          <textPath href={`#${pathId}`} startOffset="50%" text-anchor="middle">
            {props.text}
          </textPath>
        </text>
      </svg>
    </div>
  )
}

export default ChronoCurvedTimePill
