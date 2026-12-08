/**
 * ImageTextOverlay.tsx — 微信同款图片划词与框选识图透明文本图层
 * 1. 空间几何透明文本块：支持原生光标划词、双击整行秒复制、鼠标按住拖拽框选；
 * 2. 悬浮提供纯净浅色操作气泡 (复制所选、全选)；
 * 3. 严格遵循星码行空规范：单文件 ≤ 300 行限额 (铁律 35) 与纯净浅色基调 (铁律 9)。
 */
import { For, Show, createSignal } from 'solid-js'
import { onSettled } from '../../utils/solidCompat'
import { toast } from '../Toast'
import { IconButton } from '../IconButton'
import { Button } from '../Button'
import type { OcrOverlayBox } from './types'
import { DETACH_ARMED_EVENT } from '../NowPlaying/vinylDetach'
import {
  copyToClipboard,
  normalizeRect,
  filterAndSortIntersectedBoxes,
  type SelectionRect,
} from './selectionUtils'

export interface ImageTextOverlayProps {
  boxes: OcrOverlayBox[]
  naturalWidth: number
  naturalHeight: number
  active: boolean
  onCopyAll?: () => void
}

interface SelectionBubblePos {
  x: number
  y: number
  text: string
}

export function ImageTextOverlay(props: ImageTextOverlayProps) {
  const [bubble, setBubble] = createSignal<SelectionBubblePos | null>(null)
  const [selectedBoxSet, setSelectedBoxSet] = createSignal<Set<number>>(new Set())
  const [dragRect, setDragRect] = createSignal<SelectionRect | null>(null)
  const [isDragging, setIsDragging] = createSignal(false)
  const [flashBoxIndex, setFlashBoxIndex] = createSignal<number | null>(null)

  let containerRef: HTMLDivElement | undefined
  let startPos: { x: number; y: number } | null = null

  // 1. 双击某一行：直接整行秒复制到剪贴板
  const handleDoubleClickLine = async (box: OcrOverlayBox, index: number, e: MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    setFlashBoxIndex(index)
    setTimeout(() => setFlashBoxIndex(null), 400)

    const ok = await copyToClipboard(box.text)
    if (ok) {
      toast.success(`已复制: ${box.text.length > 20 ? box.text.slice(0, 20) + '...' : box.text}`)
    } else {
      toast.error('复制失败')
    }
  }

  // 2. 鼠标按住拖拽框选：开始
  const handleMouseDown = (e: MouseEvent) => {
    if (!props.active || e.button !== 0 || !containerRef) return
    const rect = containerRef.getBoundingClientRect()
    startPos = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    setIsDragging(true)
    setDragRect(null)
    setBubble(null)
    setSelectedBoxSet(new Set())
  }

  // 3. 鼠标按住拖拽框选：更新矩形与相交判定
  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging() || !startPos || !containerRef) return
    const rect = containerRef.getBoundingClientRect()
    const currentX = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
    const currentY = Math.max(0, Math.min(rect.height, e.clientY - rect.top))

    const currentSelection = normalizeRect(startPos.x, startPos.y, currentX, currentY)
    setDragRect(currentSelection)

    if (currentSelection.width > 5 || currentSelection.height > 5) {
      const matched = filterAndSortIntersectedBoxes(
        currentSelection,
        props.boxes,
        rect.width,
        rect.height,
        props.naturalWidth,
        props.naturalHeight
      )
      const newSet = new Set<number>()
      matched.forEach((b) => {
        const idx = props.boxes.indexOf(b)
        if (idx !== -1) newSet.add(idx)
      })
      setSelectedBoxSet(newSet)
    }
  }

  // 4. 鼠标按住拖拽框选：结束并弹出气泡
  const handleMouseUp = () => {
    if (!isDragging() || !containerRef) return
    setIsDragging(false)
    const curDrag = dragRect()

    if (curDrag && (curDrag.width > 10 || curDrag.height > 10)) {
      const rect = containerRef.getBoundingClientRect()
      const matched = filterAndSortIntersectedBoxes(
        curDrag,
        props.boxes,
        rect.width,
        rect.height,
        props.naturalWidth,
        props.naturalHeight
      )

      if (matched.length > 0) {
        const text = matched.map((b) => b.text).join('\n')
        setBubble({
          x: Math.round(rect.left + curDrag.x + curDrag.width / 2),
          y: Math.max(10, Math.round(rect.top + curDrag.y - 46)),
          text,
        })
      }
    }
    startPos = null
  }

  // 5. 复制所选文字
  const handleCopySelected = async (e: MouseEvent) => {
    e.stopPropagation()
    const b = bubble()
    if (!b?.text) return
    const ok = await copyToClipboard(b.text)
    if (ok) {
      toast.success('已复制所选文字')
    } else {
      toast.error('复制失败')
    }
    setBubble(null)
    setDragRect(null)
    setSelectedBoxSet(new Set())
    window.getSelection()?.removeAllRanges()
  }

  // 6. 复制当前图片所有文本
  const handleCopyAll = async (e: MouseEvent) => {
    e.stopPropagation()
    if (props.boxes.length === 0) return
    const allText = props.boxes.map((b) => b.text).join('\n')
    const ok = await copyToClipboard(allText)
    if (ok) {
      toast.success(`已复制全部 ${props.boxes.length} 行文字`)
    } else {
      toast.error('复制失败')
    }
    setBubble(null)
    setDragRect(null)
    setSelectedBoxSet(new Set())
  }

  // 7. 监听 Esc 键退出气泡
  onSettled(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBubble(null)
        setDragRect(null)
        setSelectedBoxSet(new Set())
        window.getSelection()?.removeAllRanges()
      }
    }
    const yieldToDesktopDrag = () => {
      setIsDragging(false)
      setDragRect(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener(DETACH_ARMED_EVENT, yieldToDesktopDrag)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener(DETACH_ARMED_EVENT, yieldToDesktopDrag)
    }
  })

  return (
    <Show when={props.active && props.boxes.length > 0 && props.naturalWidth > 0 && props.naturalHeight > 0}>
      {/* 1. 绝对覆盖原图的可选中文本图层 */}
      <div
        ref={containerRef}
        class="absolute inset-0 pointer-events-none z-10 select-none overflow-hidden"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => { e.stopPropagation(); handleMouseDown(e); }}
      >
        <For keyed={false} each={props.boxes}>
          {(box, index) => {
            const isSelected = () => selectedBoxSet().has(index)
            const isFlash = () => flashBoxIndex() === index

            return (
              <div
                class={[
                  'absolute flex items-center group pointer-events-auto cursor-text transition-all duration-100 rounded px-0.5',
                  {
                    'bg-[rgba(var(--brand-rgb),0.22)] ring-1 ring-inset ring-[var(--brand)]': isSelected(),
                    'bg-[rgba(var(--brand-rgb),0.4)] ring-2 ring-[var(--brand)] scale-[1.02]': isFlash(),
                    'hover:bg-[rgba(var(--brand-rgb),0.12)] hover:ring-1 hover:ring-[var(--brand)]': !isSelected() && !isFlash(),
                  },
                ]}
                style={{
                  left: `${(box().x / props.naturalWidth) * 100}%`,
                  top: `${(box().y / props.naturalHeight) * 100}%`,
                  width: `${(box().width / props.naturalWidth) * 100}%`,
                  height: `${(box().height / props.naturalHeight) * 100}%`,
                }}
                title="双击整行直接复制 / 拖拽鼠标区域框选"
                onDblClick={(e) => handleDoubleClickLine(box(), index, e)}
              >
                <span
                  class="w-full text-transparent select-text break-words tracking-tight selection:bg-[rgba(var(--brand-rgb),0.35)] selection:text-[#111827] leading-none"
                  style={{
                    'font-size': `${Math.max(12, Math.round((box().height / props.naturalHeight) * (containerRef?.clientHeight || 400)))}px`,
                  }}
                >
                  {box().text}
                </span>
              </div>
            )
          }}
        </For>

        {/* 动态框选半透明选区指示框 */}
        <Show when={dragRect()}>
          {(rect) => (
            <div
              class="absolute pointer-events-none border border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.15)] rounded-xs z-20 transition-none"
              style={{
                left: `${rect().x}px`,
                top: `${rect().y}px`,
                width: `${rect().width}px`,
                height: `${rect().height}px`,
              }}
            />
          )}
        </Show>
      </div>

      {/* 2. 微信同款纯净浅色浮动操作气泡 (选中文本瞬间弹出，杜绝暗色) */}
      <Show when={bubble()}>
        {(b) => (
          <div
            class="fixed z-50 flex items-center gap-1.5 px-2 py-1.5 bg-white text-[#111827] text-xs rounded-lg shadow-xl border border-[#e5e7eb] select-none -translate-x-1/2 pointer-events-auto animate-fade-in"
            style={{
              left: `${b().x}px`,
              top: `${b().y}px`,
            }}
          >
            <Button
              variant="primary"
              size="xs"
              onClick={handleCopySelected}
              title="复制所选文字"
              class="font-medium !text-xs !py-1 !px-2.5"
            >
              <span class="i-carbon-copy text-xs mr-1" />
              复制所选
            </Button>

            <Button
              variant="outline"
              size="xs"
              onClick={handleCopyAll}
              title="复制当前图片全部文字"
              class="font-medium !text-xs !py-1 !px-2.5 !text-slate-600 hover:!text-slate-900"
            >
              <span class="i-carbon-select-window text-xs mr-1" />
              全选
            </Button>

            <IconButton
              size="xs"
              shape="square"
              icon="i-carbon-close"
              title="关闭选区 (Esc)"
              class="!text-slate-400 hover:!text-slate-700 !p-1"
              onClick={() => {
                setBubble(null)
                setDragRect(null)
                setSelectedBoxSet(new Set())
              }}
            />
          </div>
        )}
      </Show>
    </Show>
  )
}
