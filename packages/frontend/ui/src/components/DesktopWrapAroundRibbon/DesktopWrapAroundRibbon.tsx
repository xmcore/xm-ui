/**
 * DesktopWrapAroundRibbon — 桌面 3D 环绕曲面海报长廊组件
 * 1. 舞台容器级 GPU 硬件加速 + 全景 360° 自由球体空间旋转
 * 2. 槽位持久池化复用（Persistent Slot Pool），彻底消除 [UNSTABLE_LIST_IDENTITY] 警告
 * 3. 动态手势主轴锁定（Axis Lock）：水平与垂直绝不交叠撕裂，各自纯粹 1:1 对称反向差动
 * 4. 指针按下瞬间零残余硬对齐（Zero Residuals Snap）+ 释放后自然平滑磁吸，行列永远绝对对齐
 * 5. 严格遵循 docs/standards/solidjs-2-import-rules.md，单文件 ≤ 300 行
 */
import { createSignal, createMemo, onCleanup, onSettled, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { DesktopWrapAroundRibbonProps, RibbonMediaItem } from './types'
import {
  buildCurvedMeshSlots,
  groupSlotsByRow,
  wrapSlotY,
  hardSnapOffsets,
  calcDifferentialRowYaw,
  calcDifferentialColY,
  computeSnapTargets,
  stepSnapLerp,
} from './curvePhysics'
import { MediaCard } from '../MediaCard'
import { extractHitBoxesFromDoms } from '../SpatialCineSphere/math'
import { syncSpatialHitBoxesToRust, cancelPendingSpatialSync, setSpatialInteractive } from '../SpatialCineSphere/spatialBridge'
import { resolveSlotFromPointer, getRibbonGridMetrics, togglePointerCapture } from './ribbonPointerHelpers'
import styles from './DesktopWrapAroundRibbon.module.css'

export function DesktopWrapAroundRibbon(props: DesktopWrapAroundRibbonProps): JSX.Element {
  let containerRef!: HTMLDivElement, stageRef!: HTMLDivElement
  const rowStageRefs = new Map<number, HTMLDivElement>(), domRefs = new Map<string | number, HTMLElement>()

  const [vpWidth, setVpWidth] = createSignal(typeof window !== 'undefined' ? window.innerWidth : 1920)
  const [vpHeight, setVpHeight] = createSignal(typeof window !== 'undefined' ? window.innerHeight : 1080)

  let globalYaw = 0, globalPitch = 0, isHovered = false, isSnapping = false
  let rowYawOffsets: Record<number, number> = { [-1]: 0, [0]: 0, [1]: 0 }
  let startRowYawOffsets: Record<number, number> = { [-1]: 0, [0]: 0, [1]: 0 }, targetRowYawOffsets = { ...rowYawOffsets }
  let colYOffsets = new Map<number, number>(), startColYOffsets = new Map<number, number>(), targetColYOffsets = new Map<number, number>()

  let isPointerDown = false, startX = 0, startY = 0, totalDragDist = 0, startYaw = 0, startPitch = 0
  let isDraggingState = false, dragStartTime = 0, downTargetItem: RibbonMediaItem | null = null
  let downSlot: { row: number; col: number } | null = null, activeDragMode: 'card' | 'blank' = 'blank'
  let dragAxis: 'none' | 'horizontal' | 'vertical' = 'none'
  let rafId: number | null = null, lastTime = 0, syncTimer: any = null
  let lastDragEndTime = 0, lastClickTime = 0

  const cardW = () => props.cardWidth ?? 134, cardH = () => props.cardHeight ?? 201
  const speed = () => (props.flowSpeed ?? 32) * 0.00012, totalVerticalSpan = () => 3 * (cardH() + 14)

  const updateSize = () => {
    if (typeof window !== 'undefined') {
      setVpWidth(window.innerWidth); setVpHeight(window.innerHeight)
      scheduleHitboxSync(); applyStageTransform()
    }
  }

  const scheduleHitboxSync = () => {
    if (props.isOverlay === false || props.disableHitboxSync) return
    clearTimeout(syncTimer)
    syncTimer = setTimeout(() => {
      if (domRefs.size > 0) syncSpatialHitBoxesToRust(extractHitBoxesFromDoms(domRefs))
    }, 280)
  }

  const meshSlots = createMemo(() => buildCurvedMeshSlots({
    items: props.items, viewportW: vpWidth(), viewportH: vpHeight(),
    cardWidth: cardW(), cardHeight: cardH(), gapX: 14, gapY: 14, windowRect: props.windowRect,
  }))

  const slotsByRow = createMemo(() => groupSlotsByRow(meshSlots()))

  const applyStageTransform = () => {
    if (!stageRef) return
    const cx = props.windowRect ? props.windowRect.x + props.windowRect.width / 2 : vpWidth() / 2
    const cy = props.windowRect ? props.windowRect.y + props.windowRect.height / 2 : vpHeight() / 2
    const yawDeg = (globalYaw * 180) / Math.PI, pitchDeg = (globalPitch * 180) / Math.PI
    stageRef.style.transform = `translate3d(${cx}px, ${cy}px, 0px) rotateX(${pitchDeg}deg) rotateY(${yawDeg}deg)`
  }

  const applyRowTransforms = () => {
    for (const r of [-1, 0, 1]) {
      const el = rowStageRefs.get(r)
      if (el) el.style.transform = `rotateY(${((rowYawOffsets[r] || 0) * 180) / Math.PI}deg)`
    }
  }

  const applyVerticalColumnTransforms = () => {
    const span = totalVerticalSpan()
    for (const slot of meshSlots()) {
      const el = domRefs.get(slot.key)
      if (!el) continue
      const y = wrapSlotY(slot.y, colYOffsets.get(slot.columnIndex) || 0, span)
      el.style.transform = `translate3d(${slot.x}px, ${y}px, ${slot.z}px) rotateY(${slot.rotY}deg) rotateX(${slot.rotX}deg)`
    }
  }

  const loop = (time: number) => {
    if (!lastTime) lastTime = time
    const dt = Math.min((time - lastTime) / 1000, 0.1)
    lastTime = time

    // 🌟 播放器打开时彻底停帧：杜绝 3D DOM 变换与视频解码争抢 GPU 造成周期性卡顿
    if (props.paused || (typeof document !== 'undefined' && document.hidden)) {
      rafId = requestAnimationFrame(loop)
      return
    }

    if (isSnapping) {
      if (stepSnapLerp(rowYawOffsets, targetRowYawOffsets, colYOffsets, targetColYOffsets)) {
        isSnapping = false
      }
      applyRowTransforms(); applyVerticalColumnTransforms()
    } else if (!isPointerDown && !isHovered) {
      globalYaw += speed() * dt * 60
      applyStageTransform()
    }
    rafId = requestAnimationFrame(loop)
  }

  onSettled(() => {
    updateSize(); window.addEventListener('resize', updateSize)
    rafId = requestAnimationFrame(loop); scheduleHitboxSync()
    applyStageTransform(); applyRowTransforms(); applyVerticalColumnTransforms()
  })

  onCleanup(() => {
    if (typeof window !== 'undefined') window.removeEventListener('resize', updateSize)
    if (rafId) cancelAnimationFrame(rafId); clearTimeout(syncTimer); cancelPendingSpatialSync()
    domRefs.clear(); rowStageRefs.clear()
  })

  const resolvePointerSlot = (e: PointerEvent) => {
    const res = resolveSlotFromPointer(e, meshSlots())
    downSlot = res.slot; if (res.item || !res.slot) downTargetItem = res.item
  }

  const handlePointerDown = (e: PointerEvent) => {
    resolvePointerSlot(e)
    isPointerDown = true; isDraggingState = false; isSnapping = false
    dragAxis = 'none'
    startX = e.clientX; startY = e.clientY; totalDragDist = 0; dragStartTime = Date.now()
    startYaw = globalYaw; startPitch = globalPitch

    // 🌟 瞬间零残余硬对齐：消除上轮可能遗留的小数偏角，保证从绝对标准网格出发
    const { angleStep, rowStep } = getRibbonGridMetrics(meshSlots(), cardH())
    hardSnapOffsets(rowYawOffsets, colYOffsets, angleStep, rowStep)
    applyRowTransforms(); applyVerticalColumnTransforms()

    startRowYawOffsets = { ...rowYawOffsets }; startColYOffsets = new Map(colYOffsets)
    activeDragMode = downSlot ? 'card' : 'blank'
    void setSpatialInteractive(true)
    togglePointerCapture(containerRef, e.pointerId, true)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isPointerDown) return
    const dx = e.clientX - startX, dy = e.clientY - startY
    totalDragDist = Math.hypot(dx, dy)
    if (totalDragDist <= 4) return
    isDraggingState = true

    if (activeDragMode === 'blank') {
      globalYaw = startYaw + dx * 0.0028
      globalPitch = startPitch - dy * 0.0028
      applyStageTransform()
    } else if (downSlot) {
      if (dragAxis === 'none' && totalDragDist > 5) {
        if (Math.abs(dy) > Math.abs(dx) + 3) dragAxis = 'vertical'
        else if (Math.abs(dx) > Math.abs(dy) + 3) dragAxis = 'horizontal'
      }

      if (dragAxis === 'horizontal') {
        rowYawOffsets = calcDifferentialRowYaw(downSlot.row, dx, startRowYawOffsets)
        applyRowTransforms()
      } else if (dragAxis === 'vertical') {
        colYOffsets = calcDifferentialColY(downSlot.col, dy, startColYOffsets, getRibbonGridMetrics(meshSlots(), cardH()).totalCols)
        applyVerticalColumnTransforms()
      }
    }
  }

  const handlePointerUp = (e: PointerEvent) => {
    const wasDragging = isDraggingState || totalDragDist > 4
    isPointerDown = false
    togglePointerCapture(containerRef, e.pointerId, false)

    const clickedItem = downTargetItem
    downTargetItem = null; downSlot = null; dragAxis = 'none'

    if (wasDragging) {
      lastDragEndTime = Date.now()
      if (activeDragMode === 'card') {
        const { angleStep, rowStep } = getRibbonGridMetrics(meshSlots(), cardH())
        const snap = computeSnapTargets(rowYawOffsets, colYOffsets, angleStep, rowStep)
        targetRowYawOffsets = snap.targetRowYaws; targetColYOffsets = snap.targetColYs; isSnapping = true
      }
      setTimeout(() => { isDraggingState = false; totalDragDist = 0 }, 300)
    } else {
      isDraggingState = false; totalDragDist = 0
      if (clickedItem) {
        const now = Date.now()
        if (now - lastClickTime >= 250) {
          lastClickTime = now; void setSpatialInteractive(true)
          if (props.openTrigger === 'click' || props.openTrigger === 'both') props.onItemClick?.(clickedItem)
        }
      }
    }
    scheduleHitboxSync()
  }

  const handlePointerCancel = (e: PointerEvent) => {
    isPointerDown = false; isDraggingState = false; totalDragDist = 0; downTargetItem = null; downSlot = null; dragAxis = 'none'
    togglePointerCapture(containerRef, e.pointerId, false)
    scheduleHitboxSync()
  }

  const handleWheel = (e: WheelEvent) => {
    e.stopPropagation(); const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
    globalYaw -= delta * 0.001; applyStageTransform()
  }

  const handleCardDblClick = (item: RibbonMediaItem, e?: MouseEvent) => {
    e?.stopPropagation(); void setSpatialInteractive(true)
    props.onItemDblClick?.(item)
    if (props.openTrigger === 'dblclick' || props.openTrigger === 'both') props.onItemClick?.(item)
  }

  const handleCardClick = (item: RibbonMediaItem, e?: MouseEvent) => {
    e?.stopPropagation()
    const now = Date.now()
    if (now - lastClickTime < 250) return
    lastClickTime = now; void setSpatialInteractive(true)
    if (props.openTrigger === 'click' || props.openTrigger === 'both') props.onItemClick?.(item)
  }

  const viewportStyle = createMemo<JSX.CSSProperties>(() => {
    const base = typeof props.style === 'object' && props.style ? props.style : {}
    const origin = props.windowRect
      ? `${props.windowRect.x + props.windowRect.width / 2}px ${props.windowRect.y + props.windowRect.height / 2}px`
      : '50% 50%'
    return { ...base, perspective: '2000px', 'perspective-origin': origin }
  })

  return (
    <div ref={containerRef} class={[styles.viewport, props.class].filter(Boolean).join(' ')} style={viewportStyle()}
      onPointerDownCapture={(e) => resolvePointerSlot(e)} onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerCancel} onWheel={handleWheel}>
      <div ref={stageRef} class={styles.stage}>
        <For keyed={false} each={[-1, 0, 1]}>
          {(rowAcc) => {
            const rowIdx = rowAcc()
            return (
            <div ref={(el) => { if (el) rowStageRefs.set(rowIdx, el); else rowStageRefs.delete(rowIdx) }} class={styles.rowStage}>
              <For each={slotsByRow().get(rowIdx) || []} keyed={false}>
                {(slot) => (
                  <div ref={(el) => { if (el) domRefs.set(slot().key, el); else domRefs.delete(slot().key) }}
                    data-column={slot().columnIndex} data-row={slot().rowIndex} class={styles.cardNode}
                    style={{ transform: `translate3d(${slot().x}px, ${slot().y}px, ${slot().z}px) rotateY(${slot().rotY}deg) rotateX(${slot().rotX}deg)`, '--ribbon-card-w': `${cardW()}px`, '--ribbon-card-h': `${cardH()}px` }}
                    onPointerDown={() => { downTargetItem = slot().item; downSlot = { row: slot().rowIndex, col: slot().columnIndex } }}
                    onDblClick={(e) => handleCardDblClick(slot().item, e)} onClick={(e) => handleCardClick(slot().item, e)}
                    onMouseEnter={() => { isHovered = true; props.onItemHover?.(slot().item) }}
                    onMouseLeave={() => { isHovered = false; props.onItemHover?.(null) }}>
                    <Show when={props.renderCard} fallback={<MediaCard item={slot().item} showMeta={props.showMeta ?? true} onClick={() => handleCardClick(slot().item)} class="w-full h-full select-none" />}>
                      {props.renderCard!(slot().item)}
                    </Show>
                  </div>
                )}
              </For>
            </div>
            )
          }}
        </For>
      </div>
      {props.children}
    </div>
  )
}
