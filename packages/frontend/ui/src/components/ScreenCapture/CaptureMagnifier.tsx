/**
 * @xmcore/ui 微信/Snipaste 级选区尺寸标牌与像素级放大镜十字准星拾色器
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { createSignal, createEffect, onCleanup, createTrackedEffect } from 'solid-js'
import { ScreenCapturePoint, ScreenCaptureRect } from './types'
import { toast } from '../Toast'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface CaptureMagnifierProps {
  rect: ScreenCaptureRect | null
  hoveredRect?: ScreenCaptureRect | null
  mousePos: ScreenCapturePoint
  visible: boolean
  bgImage?: HTMLImageElement | null
  /** 是否内联渲染（用于嵌入 Popover 或预览容器，避免 fixed 漂浮遮挡页面） */
  inline?: boolean
}

export function CaptureMagnifier(props: CaptureMagnifierProps) {
  let zoomCanvasRef: HTMLCanvasElement | undefined
  const [rgbHex, setRgbHex] = createSignal<string>('#000000')
  const [rgbText, setRgbText] = createSignal<string>('RGB(0, 0, 0)')

  // 1. 动态渲染局部 8x 像素级放大镜与中心像素 RGB 提取
  createTrackedEffect(() => {
    if (!props.visible || (props.rect && props.rect.width > 0)) return
    const bg = props.bgImage
    const canvas = zoomCanvasRef
    if (!canvas) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    ctx.imageSmoothingEnabled = false
    const cw = canvas.width
    const ch = canvas.height
    ctx.clearRect(0, 0, cw, ch)

    if (bg && bg.naturalWidth > 0 && bg.naturalHeight > 0) {
      // 计算底图缩放比与鼠标在原图上的真实像素坐标
      const scaleX = bg.naturalWidth / window.innerWidth
      const scaleY = bg.naturalHeight / window.innerHeight
      const sx = props.mousePos.x * scaleX
      const sy = props.mousePos.y * scaleY

      // 采样范围：以鼠标中心为核心的 16 × 10 个像素微区
      const sampleW = 16
      const sampleH = 10
      const srcLeft = Math.max(0, Math.min(bg.naturalWidth - sampleW, sx - sampleW / 2))
      const srcTop = Math.max(0, Math.min(bg.naturalHeight - sampleH, sy - sampleH / 2))

      ctx.drawImage(bg, srcLeft, srcTop, sampleW, sampleH, 0, 0, cw, ch)

      // 提取中心点像素颜色
      const p = ctx.getImageData(Math.floor(cw / 2), Math.floor(ch / 2), 1, 1).data
      const r = p[0]
      const g = p[1]
      const b = p[2]
      const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`
      setRgbHex(hex)
      setRgbText(`RGB(${r}, ${g}, ${b})`)

      // 绘制像素网格线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.lineWidth = 0.5
      const stepX = cw / sampleW
      const stepY = ch / sampleH
      for (let x = 0; x <= cw; x += stepX) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, ch)
        ctx.stroke()
      }
      for (let y = 0; y <= ch; y += stepY) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(cw, y)
        ctx.stroke()
      }

      // 绘制中心像素高亮框与十字准星
      const midX = cw / 2
      const midY = ch / 2
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 1.5
      ctx.strokeRect(midX - stepX / 2, midY - stepY / 2, stepX, stepY)

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(midX, 0)
      ctx.lineTo(midX, midY - stepY / 2)
      ctx.moveTo(midX, midY + stepY / 2)
      ctx.lineTo(midX, ch)
      ctx.moveTo(0, midY)
      ctx.lineTo(midX - stepX / 2, midY)
      ctx.moveTo(midX + stepX / 2, midY)
      ctx.lineTo(cw, midY)
      ctx.stroke()
    }
  })

  // 2. 键盘 'C' / 'c' 快捷键一键复制当前颜色色值
  const handleKeyDown = (e: KeyboardEvent) => {
    if (props.visible && (!props.rect || props.rect.width === 0)) {
      if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault()
        writeSystemClipboardText(rgbHex()).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') }).then(() => {
          toast.success(`色值 ${rgbHex()} 已复制`)
        }).catch(() => {
          toast.info(`当前颜色: ${rgbHex()}`)
        })
      }
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleKeyDown)
    onCleanup(() => window.removeEventListener('keydown', handleKeyDown))
  }

  // 3. 动态避让计算（防止放大镜漂出屏幕右侧或下边缘）
  const getMagnifierPos = () => {
    let x = props.mousePos.x + 20
    let y = props.mousePos.y + 20
    const magW = 150
    const magH = 175
    if (typeof window !== 'undefined') {
      if (x + magW > window.innerWidth - 10) x = props.mousePos.x - magW - 20
      if (y + magH > window.innerHeight - 10) y = props.mousePos.y - magH - 20
    }
    return { x: Math.max(10, x), y: Math.max(10, y) }
  }

  return (
    <>
      {/* 1. 微信同款选区/吸附窗口上方尺寸标牌 (如 "822 × 254") */}
      {((props.rect && props.rect.width > 0) || (props.hoveredRect && props.hoveredRect.width > 0)) && (
        <div
          class="fixed px-2 py-0.5 bg-[rgba(0,0,0,0.75)] text-white font-mono text-xs rounded pointer-events-none z-50 select-none transition-all shadow-sm"
          style={{
            left: `${(props.rect || props.hoveredRect)!.x}px`,
            top: `${Math.max(10, (props.rect || props.hoveredRect)!.y - 26)}px`,
          }}
        >
          {Math.round((props.rect || props.hoveredRect)!.width)} × {Math.round((props.rect || props.hoveredRect)!.height)}
        </div>
      )}

      {/* 2. 放大镜与真实 RGB 取色器 (在未选区或正在拖动时提示) */}
      {props.visible && (!props.rect || props.rect.width === 0) && (
        <div
          class={
            props.inline
              ? 'relative w-[140px] bg-white rounded-lg p-2 select-none text-[11px] flex flex-col gap-1'
              : 'fixed w-[140px] bg-[rgba(255,255,255,0.96)] border border-[#e5e7eb] rounded-lg shadow-2xl p-2 pointer-events-none z-50 select-none text-[11px] flex flex-col gap-1 backdrop-blur-none'
          }
          style={
            props.inline
              ? undefined
              : {
                  left: `${getMagnifierPos().x}px`,
                  top: `${getMagnifierPos().y}px`,
                }
          }
        >
          {/* 实时像素网格放大画布 */}
          <div class="w-full h-[76px] bg-[#111827] rounded border border-[#d1d5db] relative overflow-hidden flex items-center justify-center">
            <canvas
              ref={zoomCanvasRef}
              width={124}
              height={76}
              class="w-full h-full block"
            />
          </div>

          <div class="flex items-center justify-between text-[#374151] pt-0.5">
            <span class="font-bold text-[10px] text-[#9ca3af]">POS</span>
            <span class="font-mono text-[11px] text-[#4b5563]">
              {props.mousePos.x}, {props.mousePos.y}
            </span>
          </div>

          <div class="flex items-center justify-between text-[#374151]">
            <div class="flex items-center gap-1.5">
              <span
                class="w-3 h-3 rounded-full border border-[rgba(0,0,0,0.2)] shadow-inner shrink-0"
                style={{ 'background-color': rgbHex() }}
              />
              <span class="font-bold text-[10px] text-[#9ca3af]">HEX</span>
            </div>
            <span class="font-mono text-[11px] font-bold text-[#111827]">
              {rgbHex()}
            </span>
          </div>

          <div class="text-[9.5px] font-mono text-[#6b7280] text-right truncate">
            {rgbText()}
          </div>

          <div class="text-[9px] text-[#9ca3af] text-center pt-0.5 border-t border-[#f3f4f6]">
            按 <kbd class="px-1 py-0.2 bg-[#f3f4f6] rounded border text-[#4b5563]">C</kbd> 复制色值
          </div>
        </div>
      )}
    </>
  )
}
