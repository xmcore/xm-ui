/**
 * ResizableSplit.tsx — 全生态通用可拖拽列宽/行高分隔器与多栏工作台布局公共零件
 *
 * 造汽车先造零件：
 * 1. SplitResizer：原子级可拖拽分隔线（实体 1px 分割线 + 中央可视化拖拽胶囊手柄 + 10px 隐形宽热区，悬停/拖拽时高亮产品主题色 var(--brand)，支持双击恢复默认尺寸）；
 * 2. ResizableThreeColumn：开箱即用的三栏/双栏 IDE 级布局容器（不传 right 或 showRight=false 时自动退化为双栏），支持列宽范围约束、localStorage 持久化记忆与窗口自适应重排通知；
 * 3. 单文件严格遵守 ≤ 300 行架构红线。
 */

import { createSignal, Show, onCleanup, type Component } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface SplitResizerProps {
  /** 当前受控面板尺寸（px） */
  size: number
  /** 尺寸变更回调 */
  onResize: (nextSize: number) => void
  /** 最小尺寸限制（默认 160px） */
  minSize?: number
  /** 最大尺寸限制（默认 640px） */
  maxSize?: number
  /** 双击恢复的默认尺寸 */
  defaultSize?: number
  /** 拖拽方向：horizontal 为左右分栏改列宽，vertical 为上下分栏改行高 */
  direction?: 'horizontal' | 'vertical'
  /** 受控面板位于分隔线的哪一侧：start 正向累加，end 反向计算 */
  targetSide?: 'start' | 'end'
  class?: string
}

export const SplitResizer: Component<SplitResizerProps> = (props) => {
  const [dragging, setDragging] = createSignal(false)
  const isHoriz = () => (props.direction ?? 'horizontal') === 'horizontal'
  const minVal = () => props.minSize ?? 160
  const maxVal = () => props.maxSize ?? 640

  let activeMoveHandler: ((ev: MouseEvent) => void) | null = null
  let activeUpHandler: (() => void) | null = null

  const cleanupDrag = () => {
    if (activeMoveHandler) window.removeEventListener('mousemove', activeMoveHandler)
    if (activeUpHandler) window.removeEventListener('mouseup', activeUpHandler)
    activeMoveHandler = null
    activeUpHandler = null
    if (typeof document !== 'undefined') {
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    }
    setDragging(false)
  }

  onCleanup(() => cleanupDrag())

  const handleMouseDown = (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const startPos = isHoriz() ? e.clientX : e.clientY
    const startSize = props.size
    const invert = props.targetSide === 'end' ? -1 : 1

    setDragging(true)
    if (typeof document !== 'undefined') {
      document.body.style.cursor = isHoriz() ? 'col-resize' : 'row-resize'
      document.body.style.userSelect = 'none'
    }

    activeMoveHandler = (moveEv: MouseEvent) => {
      const currentPos = isHoriz() ? moveEv.clientX : moveEv.clientY
      const delta = (currentPos - startPos) * invert
      const clamped = Math.min(maxVal(), Math.max(minVal(), Math.round(startSize + delta)))
      props.onResize(clamped)
      window.dispatchEvent(new Event('resize'))
    }

    activeUpHandler = () => {
      cleanupDrag()
      window.dispatchEvent(new Event('resize'))
    }

    window.addEventListener('mousemove', activeMoveHandler)
    window.addEventListener('mouseup', activeUpHandler)
  }

  const handleDoubleClick = () => {
    if (props.defaultSize !== undefined) {
      props.onResize(props.defaultSize)
      window.dispatchEvent(new Event('resize'))
    }
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      onDblClick={handleDoubleClick}
      title="按住拖动调整宽度，双击恢复默认尺寸"
      style={{
        width: isHoriz() ? '1px' : '100%',
        height: isHoriz() ? '100%' : '1px',
      }}
      class={`group relative shrink-0 select-none z-30 flex items-center justify-center bg-slate-200 ${
        isHoriz() ? 'cursor-col-resize' : 'cursor-row-resize'
      } ${props.class || ''}`}
    >
      {/* 隐形宽热区（12px），确保鼠标轻松捕获分隔线 */}
      <div
        style={{
          left: isHoriz() ? '-6px' : '0',
          right: isHoriz() ? '-6px' : '0',
          top: isHoriz() ? '0' : '-6px',
          bottom: isHoriz() ? '0' : '-6px',
        }}
        class="absolute"
      />
      {/* 贯通高光分割线：默认 1px 实线，悬停或拖拽时变为 2px 主题色高亮 */}
      <div
        style={{
          width: isHoriz() ? (dragging() ? '2px' : undefined) : '100%',
          height: isHoriz() ? '100%' : dragging() ? '2px' : undefined,
        }}
        class={`pointer-events-none shrink-0 transition-colors duration-150 ${
          isHoriz()
            ? dragging()
              ? 'w-[2px] h-full bg-[var(--brand,#2563EB)]'
              : 'w-[1px] h-full bg-slate-200 group-hover:w-[2px] group-hover:bg-[var(--brand,#2563EB)]'
            : dragging()
              ? 'h-[2px] w-full bg-[var(--brand,#2563EB)]'
              : 'h-[1px] w-full bg-slate-200 group-hover:h-[2px] group-hover:bg-[var(--brand,#2563EB)]'
        }`}
      />
      {/* 中央可视化拖拽手柄胶囊：让用户一眼看出可按住拖动 */}
      <div
        style={{
          width: isHoriz() ? '4px' : '28px',
          height: isHoriz() ? '28px' : '4px',
        }}
        class={`pointer-events-none absolute rounded-full transition-colors duration-150 ${
          dragging()
            ? 'bg-[var(--brand,#2563EB)]'
            : 'bg-slate-300 group-hover:bg-[var(--brand,#2563EB)]'
        }`}
      />
    </div>
  )
}

export interface ResizableThreeColumnProps {
  /** 左侧栏内容 */
  left: JSX.Element
  /** 中间主工作区内容（自适应剩余宽度） */
  center: JSX.Element
  /** 右侧栏内容 */
  right?: JSX.Element
  /** 是否显示右侧栏（默认 true） */
  showRight?: boolean
  /** 是否显示左侧栏（默认 true） */
  showLeft?: boolean
  /** 左侧栏默认宽度（默认 216px） */
  defaultLeftWidth?: number
  minLeftWidth?: number
  maxLeftWidth?: number
  /** 右侧栏默认宽度（默认 320px） */
  defaultRightWidth?: number
  minRightWidth?: number
  maxRightWidth?: number
  /** 本地持久化记忆 key（传入后自动记住用户拖拽后的左右列宽） */
  storageKey?: string
  class?: string
}

function readStoredWidth(key: string | undefined, suffix: string, fallback: number): number {
  if (!key || typeof localStorage === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(`xm_split_${key}_${suffix}`)
    const num = raw ? Number(raw) : NaN
    return Number.isFinite(num) && num >= 120 ? num : fallback
  } catch {
    return fallback
  }
}

function writeStoredWidth(key: string | undefined, suffix: string, val: number): void {
  if (!key || typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(`xm_split_${key}_${suffix}`, String(val))
  } catch {}
}

export const ResizableThreeColumn: Component<ResizableThreeColumnProps> = (props) => {
  const defLeft = props.defaultLeftWidth ?? 216
  const defRight = props.defaultRightWidth ?? 320

  const [leftWidth, setLeftWidth] = createSignal(readStoredWidth(props.storageKey, 'left', defLeft))
  const [rightWidth, setRightWidth] = createSignal(readStoredWidth(props.storageKey, 'right', defRight))

  const updateLeft = (w: number) => {
    setLeftWidth(w)
    writeStoredWidth(props.storageKey, 'left', w)
  }

  const updateRight = (w: number) => {
    setRightWidth(w)
    writeStoredWidth(props.storageKey, 'right', w)
  }

  return (
    <div class={`h-full w-full bg-white flex overflow-hidden ${props.class || ''}`}>
      <Show when={props.showLeft ?? true}>
        <div
          style={{ width: `${leftWidth()}px` }}
          class="shrink-0 h-full bg-white overflow-hidden flex flex-col"
        >
          {props.left}
        </div>
        <SplitResizer
          size={leftWidth()}
          onResize={updateLeft}
          minSize={props.minLeftWidth ?? 160}
          maxSize={props.maxLeftWidth ?? 480}
          defaultSize={defLeft}
          direction="horizontal"
          targetSide="start"
        />
      </Show>

      <div class="flex-1 min-w-0 h-full bg-white flex flex-col overflow-hidden relative">
        {props.center}
      </div>

      <Show when={(props.showRight ?? true) && props.right != null}>
        <SplitResizer
          size={rightWidth()}
          onResize={updateRight}
          minSize={props.minRightWidth ?? 240}
          maxSize={props.maxRightWidth ?? 600}
          defaultSize={defRight}
          direction="horizontal"
          targetSide="end"
        />
        <div
          style={{ width: `${rightWidth()}px` }}
          class="shrink-0 h-full bg-white overflow-hidden flex flex-col"
        >
          {props.right}
        </div>
      </Show>
    </div>
  )
}
