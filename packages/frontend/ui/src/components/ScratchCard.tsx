import { createSignal, onSettled, JSX, Show, createEffect, createTrackedEffect } from '../utils/solidCompat';
/**
 * ScratchCard — 刮刮乐营销卡组件
 *
 * 支持自定义涂层颜色与文本、刮擦笔刷半径、自动比例检测与渐隐完全显露。
 */

export interface ScratchCardProps {
  width?: number | string
  height?: number | string
  coverColor?: string
  coverText?: string
  coverTextColor?: string
  coverTextSize?: number
  scratchRadius?: number
  brushSize?: number // 别名支持：笔刷直径/粗细
  threshold?: number
  finishThreshold?: number // 别名支持：已刮开判定完成阈值百分比
  onComplete?: () => void
  children?: JSX.Element
  class?: string
}

export function ScratchCard(props: ScratchCardProps) {
  const width = () => props.width ?? '100%'
  const height = () => props.height ?? 200
  const coverColor = () => props.coverColor ?? '#2e3534' // 符合极客暗色的默认涂层
  const coverText = () => props.coverText ?? '刮开涂层'
  const coverTextColor = () => props.coverTextColor || 'rgba(255, 255, 255, 0.4)'
  const coverTextSize = () => props.coverTextSize ?? 18
  const scratchRadius = () => {
    if (props.scratchRadius !== undefined) return props.scratchRadius
    if (props.brushSize !== undefined) return props.brushSize / 2
    return 16
  }
  const threshold = () => props.threshold ?? props.finishThreshold ?? 50 // 默认刮开 50% 自动解开

  let containerRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let ctx: CanvasRenderingContext2D | null = null

  const [isCompleted, setIsCompleted] = createSignal(false)
  const [isDrawing, setIsDrawing] = createSignal(false)
  let isMounted = false

  let lastX = 0
  let lastY = 0

  // 监听 Props 响应式参数变化，并自动重置重绘涂层
  createTrackedEffect(() => {
    // 显式订阅响应式参数
    coverColor()
    coverText()
    coverTextColor()
    coverTextSize()
    width()
    height()

    if (isMounted && canvasRef && !isCompleted()) {
      requestAnimationFrame(() => {
        initCanvas()
      })
    }
  })

  // 获取触摸/鼠标在 canvas 上的局部坐标
  const getCoords = (e: MouseEvent | TouchEvent) => {
    if (!canvasRef) return { x: 0, y: 0 }
    const rect = canvasRef.getBoundingClientRect()
    
    let clientX = 0
    let clientY = 0
    
    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else if (e instanceof MouseEvent) {
      clientX = e.clientX
      clientY = e.clientY
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    }
  }

  // 绘制遮罩涂层
  const initCanvas = () => {
    if (!canvasRef || !containerRef) return
    ctx = canvasRef.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const rect = containerRef.getBoundingClientRect()
    canvasRef.width = rect.width
    canvasRef.height = rect.height

    // 填充涂层背景
    ctx.fillStyle = coverColor()
    ctx.fillRect(0, 0, canvasRef.width, canvasRef.height)

    // 添加一些噪点/微光纹理，让涂层看起来更有质感 (Neo-Glassmorphism Feel)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'
    for (let i = 0; i < (canvasRef.width * canvasRef.height) / 100; i++) {
      const x = Math.random() * canvasRef.width
      const y = Math.random() * canvasRef.height
      const size = Math.random() * 2 + 1
      ctx.fillRect(x, y, size, size)
    }

    // 绘制覆盖文本
    ctx.font = `600 ${coverTextSize()}px sans-serif`
    ctx.fillStyle = coverTextColor()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(coverText(), canvasRef.width / 2, canvasRef.height / 2)
  }

  // 计算已经刮开的像素比例
  const checkScratchPercentage = () => {
    if (!ctx || !canvasRef || isCompleted()) return

    const width = canvasRef.width
    const height = canvasRef.height
    const imgData = ctx.getImageData(0, 0, width, height)
    const data = imgData.data
    let clearedCount = 0

    // 每 4 个像素通道 (R, G, B, A) 检查 Alpha 值
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] === 0) {
        clearedCount++
      }
    }

    const percentage = (clearedCount / (width * height)) * 100
    if (percentage >= threshold()) {
      setIsCompleted(true)
      props.onComplete?.()
    }
  }

  // 开始刮擦
  const handleStart = (e: MouseEvent | TouchEvent) => {
    if (isCompleted()) return
    setIsDrawing(true)
    const { x, y } = getCoords(e)
    lastX = x
    lastY = y
  }

  // 刮擦进行中
  const handleMove = (e: MouseEvent | TouchEvent) => {
    if (!isDrawing() || !ctx || !canvasRef || isCompleted()) return
    
    // 阻止页面滚动，优化触摸体验
    if (e.cancelable) {
      e.preventDefault()
    }

    const { x, y } = getCoords(e)

    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.lineWidth = scratchRadius() * 2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.moveTo(lastX, lastY)
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.restore()

    lastX = x
    lastY = y
  }

  // 结束刮擦并判定比例
  const handleEnd = () => {
    if (!isDrawing()) return
    setIsDrawing(false)
    checkScratchPercentage()
  }

  onSettled(() => {
    isMounted = true
    initCanvas()
    
    // 监听 window resize，自适应重绘 canvas
    let resizeTimer: any
    const handleResize = () => {
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(() => {
        // resize 会重置涂层，这里需要处理一下如果已刮开就不重绘
        if (!isCompleted()) {
          initCanvas()
        }
      }, 100)
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(resizeTimer)
    };
  })

  // 提供重置组件的方法
  const reset = () => {
    setIsCompleted(false)
    setIsDrawing(false)
    initCanvas()
  }

  return (
    <div
      ref={containerRef}
      class={`relative select-none overflow-hidden rounded-xl border border-[rgba(255,255,255,0.1)] ${props.class || ''}`}
      style={{
        width: typeof width() === 'number' ? `${width()}px` : width(),
        height: typeof height() === 'number' ? `${height()}px` : height(),
      }}
    >
      {/* 底层覆盖的惊喜内容 */}
      <div class="absolute inset-0 w-full h-full flex items-center justify-center bg-[var(--bg-panel)] pointer-events-auto">
        {props.children}
      </div>

      {/* 上层刮擦涂层 Canvas */}
      <canvas
        ref={canvasRef}
        class="absolute inset-0 w-full h-full cursor-crosshair z-10 transition-opacity duration-500 ease-in-out"
        style={{
          opacity: isCompleted() ? 0 : 1,
          'pointer-events': isCompleted() ? 'none' : 'auto',
        }}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
        onMouseUp={handleEnd}
        onTouchEnd={handleEnd}
        onMouseLeave={handleEnd}
      />
    </div>
  )
}
