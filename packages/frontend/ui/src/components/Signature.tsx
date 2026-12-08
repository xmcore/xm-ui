import { onSettled, Show, omit, createSignal } from '../utils/solidCompat';
export interface SignatureProps {
  width?: number
  height?: number
  color?: string
  lineWidth?: number
  onSave?: (dataUrl: string) => void
  onClear?: () => void
  disabled?: boolean
  class?: string
}

export function Signature(props: SignatureProps) {

  let canvasRef!: HTMLCanvasElement
  let ctx: CanvasRenderingContext2D | null = null
  const [isDrawing, setIsDrawing] = createSignal(false)
  const [history, setHistory] = createSignal<string[]>([])

  const width = () => props.width ?? 480
  const height = () => props.height ?? 200
  const color = () => props.color ?? '#000000'
  const lineWidth = () => props.lineWidth ?? 3

  onSettled(() => {
    ctx = canvasRef.getContext('2d')
    if (ctx) {
      // 适配高分屏 DPI，防止签名锯齿模糊
      const dpr = window.devicePixelRatio || 1
      canvasRef.width = width() * dpr
      canvasRef.height = height() * dpr
      canvasRef.style.width = `${width()}px`
      canvasRef.style.height = `${height()}px`
      
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = color()
      ctx.lineWidth = lineWidth()
      
      // 保存初始空白画布历史记录
      saveHistory()
    }
  })

  const saveHistory = () => {
    if (canvasRef) {
      const data = canvasRef.toDataURL()
      setHistory(prev => [...prev, data])
    }
  }

  const startDrawing = (e: MouseEvent | TouchEvent) => {
    if (props.disabled || !ctx) return
    setIsDrawing(true)
    ctx.beginPath()
    
    const { x, y } = getCoordinates(e)
    ctx.moveTo(x, y)
  }

  const draw = (e: MouseEvent | TouchEvent) => {
    if (props.disabled || !isDrawing() || !ctx) return
    e.preventDefault()
    
    const { x, y } = getCoordinates(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    if (isDrawing()) {
      setIsDrawing(false)
      saveHistory()
    }
  }

  const getCoordinates = (e: MouseEvent | TouchEvent): { x: number; y: number } => {
    const rect = canvasRef.getBoundingClientRect()
    let clientX = 0
    let clientY = 0

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      }
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    }
  }

  // 重置画布
  const clear = () => {
    if (!ctx || !canvasRef) return
    ctx.clearRect(0, 0, width(), height())
    setHistory([])
    saveHistory()
    props.onClear?.()
  }

  // 撤销上一步
  const undo = () => {
    const list = history()
    if (list.length <= 1 || !ctx) return // 剩下一个空白历史不能再撤销

    const prevList = list.slice(0, -1)
    setHistory(prevList)

    const img = new Image()
    img.src = prevList[prevList.length - 1]
    img.onload = () => {
      if (ctx) {
        ctx.clearRect(0, 0, width(), height())
        // 缩放绘制回画布中
        ctx.drawImage(img, 0, 0, width(), height())
      }
    }
  }

  // 导出图片
  const save = () => {
    if (!canvasRef) return
    const dataUrl = canvasRef.toDataURL('image/png')
    props.onSave?.(dataUrl)
  }

  return (
    <div class={`inline-flex flex-col gap-3 p-3 border border-[var(--border)] rounded-2xl bg-[var(--bg-card)] shadow-sm ${props.class || ''}`}>
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        class={`border border-dashed border-[var(--border)] rounded-xl bg-[var(--bg-input)] cursor-crosshair touch-none ${
          props.disabled ? 'opacity-40 cursor-not-allowed' : ''
        }`}
      />

      {/* 控制栏 */}
      <div class="flex items-center justify-between">
        <div class="flex gap-2">
          <button
            onClick={undo}
            disabled={history().length <= 1 || props.disabled}
            class="px-3 py-1.5 text-xs border border-[var(--border)] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] disabled:opacity-40 disabled:hover:bg-transparent font-medium flex items-center gap-1 transition-colors"
          >
            <div class="i-carbon-undo w-3.5 h-3.5" />
            撤销
          </button>
          <button
            onClick={clear}
            disabled={props.disabled}
            class="px-3 py-1.5 text-xs border border-[var(--border)] rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] disabled:opacity-40 disabled:hover:bg-transparent font-medium flex items-center gap-1 transition-colors"
          >
            <div class="i-carbon-trash-can w-3.5 h-3.5" />
            清空
          </button>
        </div>

        <button
          onClick={save}
          disabled={props.disabled}
          class="px-4 py-1.5 text-xs bg-[var(--product-brand)] hover:brightness-110 active:scale-95 text-white rounded-lg font-semibold flex items-center gap-1 transition-all shadow-sm"
        >
          <div class="i-carbon-save w-3.5 h-3.5" />
          保存签名
        </button>
      </div>
    </div>
  )
}
