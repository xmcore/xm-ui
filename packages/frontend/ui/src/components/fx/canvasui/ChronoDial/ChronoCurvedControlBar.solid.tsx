/**
 * @file ChronoCurvedControlBar.solid.tsx
 * @description 时空星盘外圈自适应弧形流光控制台 (紧随圆弧曲率贴合、杜绝遮挡缩略图)
 * 严格遵循单文件 ≤ 300 行死锁红线与无 CSS 斜杠类名规范
 */

import { Component, createEffect, createMemo, createSignal, onCleanup, Show } from 'solid-js'
import { dialAngleToTime } from './ChronoDialTypes'

export interface ChronoCurvedControlBarProps {
  cx: number
  cy: number
  radius: number
  midAngle: number
  duration?: number
  startSec?: number
  endSec?: number
  isPlaying?: boolean
  cutDurationText: string
  exportDir?: string
  isDraggingRange?: boolean
  volume?: number
  isMuted?: boolean
  onTogglePlay?: () => void
  onExecuteCut?: () => void
  onSelectExportDir?: () => void
  onRangeChange?: (startSec: number, endSec: number) => void
  onSeek?: (sec: number) => void
  onToggleMute?: () => void
  onVolumeChange?: (v: number) => void
  onControlBarHover?: (hovered: boolean) => void
}

export const ChronoCurvedControlBar: Component<ChronoCurvedControlBarProps> = (props) => {
  // 控制栏轨道半径：置于 Tier 3 扇形外侧 (radius + 130)，与两圈扇形同心同轴排列互不遮挡
  const r = createMemo(() => props.radius + 130)

  // 胶囊弧长总跨度：约 226px，线性弧度换算
  const span = createMemo(() => Math.min(0.76, Math.max(0.44, 226 / r())))

  const volIcon = () => (props.isMuted || (props.volume ?? 1) <= 0.001) ? 'i-carbon-volume-mute' : ((props.volume ?? 1) < 0.5 ? 'i-carbon-volume-down' : 'i-carbon-volume-up')

  const [isDragging, setIsDragging] = createSignal(false)
  // 悬停/拖拽用本地角；区间外圈 midAngle 直读或 animAngle 补间（防 EFFECT_RELAY_TEAR）
  const [animAngle, setAnimAngle] = createSignal(props.midAngle)
  const [dragAngle, setDragAngle] = createSignal<number | null>(null)
  const [isBarHovered, setIsBarHovered] = createSignal(false)
  let animId = 0

  const barAngle = createMemo(() => {
    const drag = dragAngle()
    if (isDragging() && drag !== null) return drag
    if (props.isDraggingRange) return props.midAngle
    return animAngle()
  })

  const updateSmoothAngle = () => {
    if (isBarHovered() || isDragging()) {
      animId = 0
      return
    }
    const cur = animAngle()
    const target = props.midAngle
    let diff = ((target - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI
    if (Math.abs(diff) < 0.002) {
      setAnimAngle(target)
      animId = 0
      return
    }
    setAnimAngle(cur + diff * 0.16)
    animId = requestAnimationFrame(updateSmoothAngle)
  }

  createEffect(
    () => ({
      mid: props.midAngle,
      range: props.isDraggingRange,
      hover: isBarHovered(),
      drag: isDragging(),
    }),
    (s) => {
      if (s.drag || s.hover || s.range) {
        if (animId) {
          cancelAnimationFrame(animId)
          animId = 0
        }
        return
      }
      if (!animId) animId = requestAnimationFrame(updateSmoothAngle)
    },
  )

  const handlePointerDown = (e: PointerEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setIsDragging(true)
    const dur = Math.max(1, props.duration ?? 60)
    const start = props.startSec ?? 0
    const end = props.endSec ?? 60
    const spanSec = (end - start + dur) % dur
    const clickAngle = Math.atan2(e.clientY - props.cy, e.clientX - props.cx)
    const startBarAngle = barAngle()
    setDragAngle(startBarAngle)
    const clickTime = dialAngleToTime(clickAngle, dur)
    const offsetFromStart = (clickTime - start + dur) % dur

    let rafId = 0
    let pendingStart = start
    let pendingEnd = end

    const onPointerMove = (me: PointerEvent) => {
      me.preventDefault()
      const curAngle = Math.atan2(me.clientY - props.cy, me.clientX - props.cx)
      // 计算鼠标旋转的角位移，实时 60FPS 驱动工具栏自身旋转跟随
      const diffAngle = ((curAngle - clickAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI
      setDragAngle(startBarAngle + diffAngle)

      const curTime = dialAngleToTime(curAngle, dur)
      pendingStart = (curTime - offsetFromStart + dur) % dur
      pendingEnd = (pendingStart + spanSec) % dur
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0
          props.onRangeChange?.(pendingStart, pendingEnd)
        })
      }
    }

    const onPointerUp = () => {
      const last = dragAngle()
      if (last !== null) setAnimAngle(last)
      setDragAngle(null)
      setIsDragging(false)
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0 }
      props.onRangeChange?.(pendingStart, pendingEnd)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: false })
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
  }

  onCleanup(() => { setIsDragging(false); if (animId) cancelAnimationFrame(animId) })

  // 背景圆弧路径 (基于 barAngle)
  const arcPath = createMemo(() => {
    const rad = r()
    const half = span() / 2
    const startA = barAngle() - half
    const endA = barAngle() + half

    const x1 = props.cx + rad * Math.cos(startA)
    const y1 = props.cy + rad * Math.sin(startA)
    const x2 = props.cx + rad * Math.cos(endA)
    const y2 = props.cy + rad * Math.sin(endA)

    return `M ${x1} ${y1} A ${rad} ${rad} 0 0 1 ${x2} ${y2}`
  })

  // 各控件在圆弧上的角度与切向旋转 (对称排布：播放 - 音量 - 核心剪辑 - 目录 - 时长)
  const itemAngles = createMemo(() => {
    const m = barAngle(), s = span()
    return { play: m - s * 0.38, volume: m - s * 0.19, cut: m, folder: m + s * 0.19, text: m + s * 0.38 }
  })

  const calcPos = (angle: number) => {
    const rad = r()
    return { x: props.cx + rad * Math.cos(angle), y: props.cy + rad * Math.sin(angle), deg: ((angle + Math.PI / 2) * 180) / Math.PI }
  }

  // 保证时间文字始终正向朝上可读，不倒立
  const calcTextRot = (angle: number) => {
    const rawDeg = ((angle + Math.PI / 2) * 180) / Math.PI
    let d = ((rawDeg % 360) + 360) % 360
    return d > 90 && d < 270 ? (d + 180) % 360 : d
  }

  const isAnyDragging = () => isDragging() || Boolean(props.isDraggingRange)
  const transClass = () => (isAnyDragging() ? 'transition-none' : 'transition-all duration-75')

  const posPlay = () => calcPos(itemAngles().play), posVol = () => calcPos(itemAngles().volume)
  const posCut = () => calcPos(itemAngles().cut), posFolder = () => calcPos(itemAngles().folder), posText = () => calcPos(itemAngles().text)

  const handleBarEnter = () => { setIsBarHovered(true); props.onControlBarHover?.(true) }
  const handleBarLeave = () => { setIsBarHovered(false); props.onControlBarHover?.(false) }

  return (
    <div
      class="absolute inset-0 pointer-events-none select-none z-30"
      onPointerEnter={handleBarEnter}
      onPointerLeave={handleBarLeave}
    >
      {/* 1. 随圆弧弯曲贴合的深色流光曲面容器背景 */}
      <svg class="w-full h-full absolute inset-0 pointer-events-none overflow-visible">
        <path
          d={arcPath()} fill="none" stroke="transparent" stroke-width="44" stroke-linecap="round"
          class={`pointer-events-auto cursor-grab active:cursor-grabbing ${transClass()}`}
          onPointerDown={handlePointerDown}
        />
        <path d={arcPath()} fill="none" stroke="rgba(37,99,235,0.4)" stroke-width="38" stroke-linecap="round" class={`${transClass()} pointer-events-none`} />
        <path d={arcPath()} fill="none" stroke="rgba(56,189,248,0.55)" stroke-width="34" stroke-linecap="round" class={`${transClass()} pointer-events-none`} />
        <path d={arcPath()} fill="none" stroke="rgba(15,23,42,0.94)" stroke-width="30" stroke-linecap="round" class={`${transClass()} pointer-events-none`} />
      </svg>

      {/* 2. 控件一：外置播放/暂停按键 */}
      <div
        class={`absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 ${transClass()}`}
        style={{ left: `${posPlay().x}px`, top: `${posPlay().y}px`, transform: `translate(-50%, -50%) rotate(${posPlay().deg}deg)` }}
      >
        <button
          type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); props.onTogglePlay?.() }}
          title={props.isPlaying ? '暂停播放选区' : '播放选区'}
          class="w-6 h-6 rounded-full bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(56,189,248,0.3)] flex items-center justify-center text-white hover:text-cyan-300 transition-all active:scale-95 cursor-pointer border-0"
        >
          <span class={`text-xs ${props.isPlaying ? 'i-carbon-pause' : 'i-carbon-play'}`} />
        </button>
      </div>

      {/* 3. 控件二：一键静音/取消静音快捷键 */}
      <div
        class={`absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 ${transClass()}`}
        style={{ left: `${posVol().x}px`, top: `${posVol().y}px`, transform: `translate(-50%, -50%) rotate(${posVol().deg}deg)` }}
      >
        <button
          type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); props.onToggleMute?.() }}
          title={props.isMuted ? '点击取消静音' : '点击开启静音'}
          class={`w-6 h-6 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer border-0 ${
            props.isMuted
              ? 'bg-[rgba(244,63,94,0.35)] text-rose-300 ring-1 ring-inset ring-[rgba(244,63,94,0.6)] shadow-[0_0_8px_rgba(244,63,94,0.4)]'
              : 'bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(56,189,248,0.3)] text-gray-200 hover:text-cyan-300'
          }`}
        >
          <Show
            when={props.isMuted || (props.volume ?? 1) <= 0.001}
            fallback={<span class={`w-3.5 h-3.5 inline-block shrink-0 ${volIcon()}`} />}
          >
            <svg class="w-3.5 h-3.5 fill-current shrink-0 text-rose-300" viewBox="0 0 32 32">
              <path d="M22.41 16l4.3-4.29a1 1 0 0 0-1.42-1.42L21 14.59l-4.29-4.3a1 1 0 0 0-1.42 1.42L19.59 16l-4.3 4.29a1 1 0 0 0 1.42 1.42L21 17.41l4.29 4.3a1 1 0 0 0 1.42-1.42zM15 4a1 1 0 0 0-1.05.07L7.38 9H3a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4.38l6.57 4.93A1 1 0 0 0 15 28a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1zm-1 21.43L8.28 21H4V11h4.28L14 6.57z" />
            </svg>
          </Show>
        </button>
      </div>

      {/* 4. 控件三：居中高能秒剪小剪刀按键 */}
      <div
        class={`absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 ${transClass()}`}
        style={{ left: `${posCut().x}px`, top: `${posCut().y}px`, transform: `translate(-50%, -50%) rotate(${posCut().deg}deg)` }}
      >
        <button
          type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); props.onExecuteCut?.() }}
          title="点击开始无损秒剪"
          class="w-6 h-6 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:scale-110 active:scale-95 flex items-center justify-center text-white shadow-md transition-all cursor-pointer border-0 ring-1 ring-inset ring-[rgba(255,255,255,0.3)]"
        >
          <span class="i-carbon-cut text-xs animate-pulse" />
        </button>
      </div>

      {/* 5. 控件四：另存为选择文件夹图标 */}
      <div
        class={`absolute pointer-events-auto -translate-x-1/2 -translate-y-1/2 ${transClass()}`}
        style={{ left: `${posFolder().x}px`, top: `${posFolder().y}px`, transform: `translate(-50%, -50%) rotate(${posFolder().deg}deg)` }}
      >
        <button
          type="button" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); props.onSelectExportDir?.() }}
          title={props.exportDir ? `另存为: ${props.exportDir}` : '选择另存为文件夹'}
          class="w-6 h-6 rounded-full bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.25)] flex items-center justify-center text-gray-200 hover:text-amber-300 transition-all active:scale-95 cursor-pointer border-0"
        >
          <span class="i-carbon-folder text-xs" />
        </button>
      </div>

      {/* 6. 控件五：所选总时长秒数徽标 (始终正向水平可读) */}
      <div
        class={`absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 ${transClass()}`}
        style={{ left: `${posText().x}px`, top: `${posText().y}px`, transform: `translate(-50%, -50%) rotate(${calcTextRot(itemAngles().text)}deg)` }}
      >
        <span class="text-[11px] font-mono font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-300 px-1 select-none drop-shadow whitespace-nowrap">
          {props.cutDurationText}
        </span>
      </div>
    </div>
  )
}

export default ChronoCurvedControlBar
