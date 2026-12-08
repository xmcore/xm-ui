/**
 * @xmcore/ui 选区画布涂鸦、文字与几何图形绘制 Hook
 * 严格死锁单文件 ≤ 300 行限额 (铁律 35)
 */
import { createSignal } from 'solid-js'
import { ScreenCaptureDrawItem, ScreenCaptureToolType } from './types'

export function useCaptureDraw(getCanvas: () => HTMLCanvasElement | undefined) {
  const [activeTool, setActiveTool] = createSignal<ScreenCaptureToolType>('none')
  const defaultBrand = typeof window !== 'undefined'
    ? getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#07c160'
    : '#07c160'
  const [color, setColor] = createSignal<string>(defaultBrand)
  const [lineWidth, setLineWidth] = createSignal<number>(3)
  const [fontSize, setFontSize] = createSignal<number>(18)
  const [selectedEmoji, setSelectedEmoji] = createSignal<string>('👍')
  const [textInputVisible, setTextInputVisible] = createSignal(false)
  const [textInputPos, setTextInputPos] = createSignal<{ x: number; y: number }>({ x: 0, y: 0 })
  const [textInputValue, setTextInputValue] = createSignal('')
  const [drawHistory, setDrawHistory] = createSignal<ScreenCaptureDrawItem[]>([])
  const [currentDrawItem, setCurrentDrawItem] = createSignal<ScreenCaptureDrawItem | null>(null)
  const [isDrawing, setIsDrawing] = createSignal(false)

  const getCanvasPos = (e: MouseEvent) => {
    const canvas = getCanvas()
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    }
  }

  const commitText = () => {
    const val = textInputValue().trim()
    if (val) {
      setDrawHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2),
          tool: 'text',
          color: color(),
          lineWidth: 1,
          fontSize: fontSize(),
          rect: { x: textInputPos().x, y: textInputPos().y, width: 0, height: 0 },
          text: val,
        },
      ])
    }
    setTextInputValue('')
    setTextInputVisible(false)
  }

  const handleMouseDown = (e: MouseEvent) => {
    const tool = activeTool()
    if (tool === 'none') return
    const pos = getCanvasPos(e)

    if (tool === 'text') {
      if (textInputVisible()) commitText()
      setTextInputPos(pos)
      setTextInputValue('')
      setTextInputVisible(true)
      return
    }

    if (tool === 'emoji') {
      setDrawHistory((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2),
          tool: 'emoji',
          color: color(),
          lineWidth: 1,
          points: [pos],
          text: selectedEmoji(),
        },
      ])
      return
    }

    setIsDrawing(true)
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

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDrawing() || !currentDrawItem()) return
    const pos = getCanvasPos(e)
    const cur = currentDrawItem()!

    if (cur.tool === 'brush' || cur.tool === 'mosaic') {
      cur.points = [...(cur.points || []), pos]
      setCurrentDrawItem({ ...cur })
      return
    }

    if (cur.tool === 'arrow') {
      cur.points = [cur.points![0], pos]
      setCurrentDrawItem({ ...cur })
      return
    }

    if (cur.tool === 'rect' || cur.tool === 'ellipse') {
      const start = cur.points![0]
      cur.rect = {
        x: Math.min(start.x, pos.x),
        y: Math.min(start.y, pos.y),
        width: Math.abs(pos.x - start.x),
        height: Math.abs(pos.y - start.y),
      }
      setCurrentDrawItem({ ...cur })
    }
  }

  const handleMouseUp = () => {
    if (!isDrawing()) return
    setIsDrawing(false)
    const cur = currentDrawItem()
    if (cur) {
      if (cur.tool === 'brush' || cur.tool === 'mosaic') {
        if ((cur.points?.length || 0) > 1) {
          setDrawHistory((prev) => [...prev, cur])
        }
      } else if (cur.tool === 'arrow') {
        if ((cur.points?.length || 0) >= 2) {
          setDrawHistory((prev) => [...prev, cur])
        }
      } else if (cur.rect && cur.rect.width > 2 && cur.rect.height > 2) {
        setDrawHistory((prev) => [...prev, cur])
      }
    }
    setCurrentDrawItem(null)
  }

  const undo = () => {
    if (drawHistory().length > 0) {
      setDrawHistory((prev) => prev.slice(0, prev.length - 1))
    }
  }

  const clear = () => {
    setDrawHistory([])
    setCurrentDrawItem(null)
    setTextInputVisible(false)
    setTextInputValue('')
    setActiveTool('none')
  }

  return {
    activeTool,
    setActiveTool,
    color,
    setColor,
    lineWidth,
    setLineWidth,
    fontSize,
    setFontSize,
    selectedEmoji,
    setSelectedEmoji,
    textInputVisible,
    setTextInputVisible,
    textInputPos,
    textInputValue,
    setTextInputValue,
    drawHistory,
    currentDrawItem,
    isDrawing,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    commitText,
    undo,
    clear,
  }
}
