/**
 * @xmcore/ui 微信级全景截屏选区与状态机 Hook
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { createSignal } from 'solid-js'
import {
  ScreenCaptureRect,
  ScreenCaptureToolType,
  ScreenCaptureDrawItem,
  ScreenCapturePoint,
  ScreenCaptureHandleType,
} from './types'

export function useScreenCapture() {
  const [stage, setStage] = createSignal<'idle' | 'selecting' | 'selected' | 'resizing' | 'moving' | 'drawing'>('idle')
  const [rect, setRect] = createSignal<ScreenCaptureRect | null>(null)
  const [hoveredWindow, setHoveredWindow] = createSignal<ScreenCaptureRect | null>(null)
  const [activeTool, setActiveTool] = createSignal<ScreenCaptureToolType>('none')
  const defaultBrand = typeof window !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#07c160'
    : '#07c160'
  const [color, setColor] = createSignal<string>(defaultBrand)
  const [lineWidth, setLineWidth] = createSignal<number>(3)
  const [fontSize, setFontSize] = createSignal<number>(18)

  const [drawHistory, setDrawHistory] = createSignal<ScreenCaptureDrawItem[]>([])
  const [activeHandle, setActiveHandle] = createSignal<ScreenCaptureHandleType | null>(null)
  const [mousePos, setMousePos] = createSignal<ScreenCapturePoint>({ x: 0, y: 0 })
  const [currentDrawItem, setCurrentDrawItem] = createSignal<ScreenCaptureDrawItem | null>(null)

  let startPoint: ScreenCapturePoint = { x: 0, y: 0 }
  let initialRect: ScreenCaptureRect | null = null

  const getHandles = (box: ScreenCaptureRect): Record<ScreenCaptureHandleType, ScreenCapturePoint> => ({
    tl: { x: box.x, y: box.y },
    tc: { x: box.x + box.width / 2, y: box.y },
    tr: { x: box.x + box.width, y: box.y },
    mr: { x: box.x + box.width, y: box.y + box.height / 2 },
    br: { x: box.x + box.width, y: box.y + box.height },
    bc: { x: box.x + box.width / 2, y: box.y + box.height },
    bl: { x: box.x, y: box.y + box.height },
    ml: { x: box.x, y: box.y + box.height / 2 },
  })

  // 节点热区判定（半径扩大至 12px）+ 四边缘拉伸检测
  const hitTestHandle = (pos: ScreenCapturePoint, box: ScreenCaptureRect, radius = 12): ScreenCaptureHandleType | null => {
    const handles = getHandles(box)
    for (const [key, p] of Object.entries(handles) as [ScreenCaptureHandleType, ScreenCapturePoint][]) {
      if (Math.abs(pos.x - p.x) <= radius && Math.abs(pos.y - p.y) <= radius) {
        return key
      }
    }
    // 边框边缘智能吸附检测 (容差 6px)
    const edgeTolerance = 6
    const insideX = pos.x >= box.x - edgeTolerance && pos.x <= box.x + box.width + edgeTolerance
    const insideY = pos.y >= box.y - edgeTolerance && pos.y <= box.y + box.height + edgeTolerance
    if (insideX && Math.abs(pos.y - box.y) <= edgeTolerance) return 'tc'
    if (insideX && Math.abs(pos.y - (box.y + box.height)) <= edgeTolerance) return 'bc'
    if (insideY && Math.abs(pos.x - box.x) <= edgeTolerance) return 'ml'
    if (insideY && Math.abs(pos.x - (box.x + box.width)) <= edgeTolerance) return 'mr'

    return null
  }

  const hitTestInside = (pos: ScreenCapturePoint, box: ScreenCaptureRect): boolean =>
    pos.x >= box.x && pos.x <= box.x + box.width && pos.y >= box.y && pos.y <= box.y + box.height

  // 动态光标指示
  const cursor = (): string => {
    const st = stage()
    const curRect = rect()
    if (st === 'resizing') {
      const h = activeHandle()
      if (h === 'tl' || h === 'br') return 'nwse-resize'
      if (h === 'tr' || h === 'bl') return 'nesw-resize'
      if (h === 'tc' || h === 'bc') return 'ns-resize'
      if (h === 'ml' || h === 'mr') return 'ew-resize'
    }
    if (st === 'moving') return 'move'
    if (curRect && (st === 'selected' || st === 'idle')) {
      const h = hitTestHandle(mousePos(), curRect)
      if (h === 'tl' || h === 'br') return 'nwse-resize'
      if (h === 'tr' || h === 'bl') return 'nesw-resize'
      if (h === 'tc' || h === 'bc') return 'ns-resize'
      if (h === 'ml' || h === 'mr') return 'ew-resize'
      if (activeTool() !== 'none') return 'crosshair'
      if (hitTestInside(mousePos(), curRect)) return 'move'
    }
    return 'crosshair'
  }

  const startSelection = (pos: ScreenCapturePoint) => {
    const curRect = rect()
    if (curRect && stage() === 'selected') {
      const handle = hitTestHandle(pos, curRect)
      if (handle) {
        setActiveHandle(handle)
        startPoint = { ...pos }
        initialRect = { ...curRect }
        setStage('resizing')
        return
      }
      if (activeTool() !== 'none') {
        startDrawing(pos)
        return
      }
      if (hitTestInside(pos, curRect)) {
        startPoint = { ...pos }
        initialRect = { ...curRect }
        setStage('moving')
        return
      }
      // 容差保护：距离选区外边缘 15px 以内不误清空选区
      const outerTolerance = 15
      const nearRect =
        pos.x >= curRect.x - outerTolerance &&
        pos.x <= curRect.x + curRect.width + outerTolerance &&
        pos.y >= curRect.y - outerTolerance &&
        pos.y <= curRect.y + curRect.height + outerTolerance
      if (nearRect) return
    }

    startPoint = { ...pos }
    setRect({ x: pos.x, y: pos.y, width: 0, height: 0 })
    setStage('selecting')
  }

  const updateSelection = (pos: ScreenCapturePoint, detectedWindows?: Array<{ x: number; y: number; w: number; h: number }>) => {
    setMousePos(pos)
    const st = stage()

    if (st === 'idle' && detectedWindows && detectedWindows.length > 0) {
      let best: ScreenCaptureRect | null = null
      let minArea = Infinity
      for (const w of detectedWindows) {
        if (pos.x >= w.x && pos.x <= w.x + w.w && pos.y >= w.y && pos.y <= w.y + w.h) {
          const area = w.w * w.h
          if (area < minArea && w.w >= 20 && w.h >= 20) {
            minArea = area
            best = { x: w.x, y: w.y, width: w.w, height: w.h }
          }
        }
      }
      setHoveredWindow(best)
    }

    if (st === 'selecting') {
      setRect({
        x: Math.min(startPoint.x, pos.x),
        y: Math.min(startPoint.y, pos.y),
        width: Math.abs(pos.x - startPoint.x),
        height: Math.abs(pos.y - startPoint.y),
      })
    } else if (st === 'moving' && initialRect) {
      setRect({
        x: initialRect.x + (pos.x - startPoint.x),
        y: initialRect.y + (pos.y - startPoint.y),
        width: initialRect.width,
        height: initialRect.height,
      })
    } else if (st === 'resizing' && initialRect && activeHandle()) {
      const handle = activeHandle()!
      const dx = pos.x - startPoint.x
      const dy = pos.y - startPoint.y
      let left = initialRect.x
      let right = initialRect.x + initialRect.width
      let top = initialRect.y
      let bottom = initialRect.y + initialRect.height

      if (handle.includes('l')) left += dx
      if (handle.includes('r')) right += dx
      if (handle.includes('t')) top += dy
      if (handle.includes('b')) bottom += dy

      const x = Math.min(left, right)
      const y = Math.min(top, bottom)
      const width = Math.max(10, Math.abs(right - left))
      const height = Math.max(10, Math.abs(bottom - top))
      setRect({ x, y, width, height })
    } else if (st === 'drawing') {
      updateDrawing(pos)
    }
  }

  const endSelection = () => {
    const st = stage()
    if (st === 'selecting') {
      const cur = rect()
      if (cur && cur.width > 8 && cur.height > 8) {
        setStage('selected')
        setHoveredWindow(null)
      } else if (hoveredWindow()) {
        setRect(hoveredWindow())
        setStage('selected')
        setHoveredWindow(null)
      } else {
        setRect(null)
        setStage('idle')
      }
    } else if (st === 'moving' || st === 'resizing') {
      setStage('selected')
      setActiveHandle(null)
    } else if (st === 'drawing') {
      finishDrawing()
    }
  }

  const startDrawing = (pos: ScreenCapturePoint) => {
    const tool = activeTool()
    if (tool === 'none') return

    setStage('drawing')
    startPoint = { ...pos }
    setCurrentDrawItem({
      id: Math.random().toString(36).substring(2),
      tool,
      color: color(),
      lineWidth: lineWidth(),
      fontSize: fontSize(),
      points: [pos],
      rect: { x: pos.x, y: pos.y, width: 0, height: 0 },
    })
  }

  const updateDrawing = (pos: ScreenCapturePoint) => {
    const item = currentDrawItem()
    if (!item) return

    if (item.tool === 'brush' || item.tool === 'mosaic') {
      item.points?.push(pos)
      item.rect = {
        x: Math.min(startPoint.x, pos.x),
        y: Math.min(startPoint.y, pos.y),
        width: Math.abs(pos.x - startPoint.x),
        height: Math.abs(pos.y - startPoint.y),
      }
      setCurrentDrawItem({ ...item })
    } else if (item.tool === 'arrow') {
      item.points = [startPoint, pos]
      setCurrentDrawItem({ ...item })
    } else if (item.tool === 'rect' || item.tool === 'ellipse') {
      item.rect = {
        x: Math.min(startPoint.x, pos.x),
        y: Math.min(startPoint.y, pos.y),
        width: Math.abs(pos.x - startPoint.x),
        height: Math.abs(pos.y - startPoint.y),
      }
      setCurrentDrawItem({ ...item })
    }
  }

  const finishDrawing = () => {
    const item = currentDrawItem()
    if (item) {
      setDrawHistory((prev) => [...prev, item])
      setCurrentDrawItem(null)
    }
    setStage('selected')
  }

  const undo = () => setDrawHistory((prev) => prev.slice(0, prev.length - 1))

  const reset = () => {
    setStage('idle')
    setRect(null)
    setHoveredWindow(null)
    setActiveTool('none')
    setDrawHistory([])
    setCurrentDrawItem(null)
  }

  return {
    stage,
    rect,
    hoveredWindow,
    setHoveredWindow,
    cursor,
    activeTool,
    color,
    lineWidth,
    fontSize,
    drawHistory,
    currentDrawItem,
    mousePos,
    getHandles,
    hitTestHandle,
    startSelection,
    updateSelection,
    endSelection,
    setActiveTool,
    setColor,
    setLineWidth,
    setFontSize,
    undo,
    reset,
  }
}
