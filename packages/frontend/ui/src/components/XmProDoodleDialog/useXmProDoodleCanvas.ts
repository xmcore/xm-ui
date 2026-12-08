import { createSignal, createTrackedEffect } from '../../utils/solidCompat'
import {
    BRUSH_SIZE_DEFAULT,
    BRUSH_SIZE_MAX,
    BRUSH_SIZE_MIN,
    ERASER_SIZE_DEFAULT,
    ERASER_SIZE_MAX,
    ERASER_SIZE_MIN,
} from './constants'
import { createToolPreviewController } from './useXmProDoodleToolPreview'

export function useXmProDoodleCanvas(baseImage: () => string | undefined, open: () => boolean) {
    let baseCanvasRef: HTMLCanvasElement | undefined
    let doodleCanvasRef: HTMLCanvasElement | undefined
    const [color, setColor] = createSignal('#EF4444')
    const [brushSize, setBrushSize] = createSignal(BRUSH_SIZE_DEFAULT)
    const [eraserSize, setEraserSize] = createSignal(ERASER_SIZE_DEFAULT)
    const [tool, setTool] = createSignal<'brush' | 'eraser'>('brush')
    const [history, setHistory] = createSignal<string[]>([])
    const [historyIndex, setHistoryIndex] = createSignal(-1)

    let lastBaseImage = ''
    let doodleCtx: CanvasRenderingContext2D | null = null
    let drawingActive = false
    let lastX = 0
    let lastY = 0
    let strokeEraser = false
    let strokeWidth = BRUSH_SIZE_DEFAULT
    let strokeColor = '#EF4444'

    const activeStrokeSize = () => (tool() === 'eraser' ? eraserSize() : brushSize())
    const activeStrokeMin = () => (tool() === 'eraser' ? ERASER_SIZE_MIN : BRUSH_SIZE_MIN)
    const activeStrokeMax = () => (tool() === 'eraser' ? ERASER_SIZE_MAX : BRUSH_SIZE_MAX)

    const toolPreview = createToolPreviewController(
    () => doodleCanvasRef,
    activeStrokeSize,
    tool,
    color,
  )

    createTrackedEffect(() => {
        brushSize()
        eraserSize()
        tool()
        color()
        toolPreview.applyPreviewAppearance()
    })

    createTrackedEffect(() => {
        if (!open()) {
            lastBaseImage = ''
            return
        }
        const base = baseImage() || ''
        if (!base) return
        if (base === lastBaseImage) return
        lastBaseImage = base
        setTimeout(() => {
            if (!baseCanvasRef || !doodleCanvasRef) return
            const baseCtx = baseCanvasRef.getContext('2d')
            const doodleCtx = doodleCanvasRef.getContext('2d')
            if (!baseCtx || !doodleCtx) return
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.src = base
            img.onload = () => {
                if (!baseCanvasRef || !doodleCanvasRef) return
                const w = img.naturalWidth || 800
                const h = img.naturalHeight || 450
                baseCanvasRef.width = w
                baseCanvasRef.height = h
                doodleCanvasRef.width = w
                doodleCanvasRef.height = h
                baseCtx.clearRect(0, 0, w, h)
                baseCtx.drawImage(img, 0, 0, w, h)
                doodleCtx.clearRect(0, 0, w, h)
                doodleCtx.globalCompositeOperation = 'source-over'
                toolPreview.applyPreviewAppearance()
                setHistory([doodleCanvasRef.toDataURL()])
                setHistoryIndex(0)
            }
        }, 50)
    })

    function getCanvasCoords(e: MouseEvent | TouchEvent) {
        const canvas = doodleCanvasRef
        if (!canvas) return { x: 0, y: 0 }
        const rect = canvas.getBoundingClientRect()
        const w = rect.width > 0 ? rect.width : canvas.width
        const h = rect.height > 0 ? rect.height : canvas.height
        let clientX = 0
        let clientY = 0
        if ('touches' in e && e.touches.length > 0) {
            clientX = e.touches[0].clientX
            clientY = e.touches[0].clientY
        } else if ('clientX' in e) {
            clientX = e.clientX
            clientY = e.clientY
        }
        return {
            x: (clientX - rect.left) * (canvas.width / w),
            y: (clientY - rect.top) * (canvas.height / h),
        }
    }

    function clampStrokeSize(v: number, fallback: number) {
        if (!Number.isFinite(v)) return fallback
        return Math.min(activeStrokeMax(), Math.max(activeStrokeMin(), Math.round(v)))
    }

    function setActiveStrokeSize(v: number) {
        const next = clampStrokeSize(v, activeStrokeSize())
        if (tool() === 'eraser') setEraserSize(next)
        else setBrushSize(next)
    }

    function applyStrokeStyle(ctx: CanvasRenderingContext2D, eraser: boolean) {
        ctx.globalAlpha = 1
        if (eraser) {
            ctx.globalCompositeOperation = 'destination-out'
            ctx.strokeStyle = 'rgba(0,0,0,1)'
            ctx.fillStyle = 'rgba(0,0,0,1)'
        } else {
            ctx.globalCompositeOperation = 'source-over'
            ctx.strokeStyle = color()
            ctx.fillStyle = color()
        }
    }

    function syncStrokeLocals() {
        strokeEraser = tool() === 'eraser'
        strokeWidth = activeStrokeSize()
        strokeColor = color()
    }

    function handleStart(e: MouseEvent | TouchEvent) {
        if (!doodleCanvasRef) return
        const ctx = doodleCanvasRef.getContext('2d')
        if (!ctx) return
        if (e.cancelable) e.preventDefault()
        doodleCtx = ctx
        drawingActive = true
        syncStrokeLocals()
        const { x, y } = getCanvasCoords(e)
        lastX = x
        lastY = y
        applyStrokeStyle(ctx, strokeEraser)
        ctx.beginPath()
        ctx.arc(x, y, strokeWidth / 2, 0, Math.PI * 2)
        ctx.fill()
    }

    function handleMove(e: MouseEvent | TouchEvent) {
        if (!drawingActive || !doodleCtx) return
        if (e.cancelable) e.preventDefault()
        const { x, y } = getCanvasCoords(e)
        const ctx = doodleCtx
        if (strokeEraser) {
            ctx.globalCompositeOperation = 'destination-out'
            ctx.strokeStyle = 'rgba(0,0,0,1)'
        } else {
            ctx.globalCompositeOperation = 'source-over'
            ctx.strokeStyle = strokeColor
        }
        ctx.beginPath()
        ctx.moveTo(lastX, lastY)
        ctx.lineTo(x, y)
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.lineWidth = strokeWidth
        ctx.stroke()
        lastX = x
        lastY = y
    }

    function handleEnd(e: MouseEvent | TouchEvent) {
        if (!drawingActive || !doodleCanvasRef) return
        if (e.cancelable) e.preventDefault()
        drawingActive = false
        const ctx = doodleCtx
        if (ctx) {
            ctx.globalCompositeOperation = 'source-over'
            ctx.globalAlpha = 1
        }
        doodleCtx = null
        const canvas = doodleCanvasRef
        const baseIndex = historyIndex()
        requestAnimationFrame(() => {
            const snapshot = canvas.toDataURL()
            const newHistory = [...history().slice(0, baseIndex + 1), snapshot]
            setHistory(newHistory)
            setHistoryIndex(newHistory.length - 1)
        })
    }

    function handleCanvasMouseMove(e: MouseEvent) {
        toolPreview.scheduleToolPreview(e.clientX, e.clientY)
        handleMove(e)
    }

    function handleCanvasMouseLeave(e: MouseEvent) {
        toolPreview.hideToolPreview()
        handleEnd(e)
    }

    function drawHistoryState(index: number) {
        const canvas = doodleCanvasRef
        const ctx = canvas?.getContext('2d')
        if (!ctx || !canvas) return
        const img = new Image()
        img.src = history()[index]
        img.onload = () => {
            if (!doodleCanvasRef) return
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            ctx.globalCompositeOperation = 'source-over'
            ctx.globalAlpha = 1
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        }
    }

    function exportMergedDataUrl(done: (dataUrl: string) => void) {
        if (!baseCanvasRef || !doodleCanvasRef) return
        const finalCanvas = document.createElement('canvas')
        finalCanvas.width = baseCanvasRef.width
        finalCanvas.height = baseCanvasRef.height
        const fCtx = finalCanvas.getContext('2d')
        if (!fCtx) return
        fCtx.drawImage(baseCanvasRef, 0, 0)
        fCtx.drawImage(doodleCanvasRef, 0, 0)
        done(finalCanvas.toDataURL('image/png'))
    }

    return {
        color,
        setColor,
        tool,
        setTool,
        history,
        historyIndex,
        activeStrokeSize,
        activeStrokeMin,
        activeStrokeMax,
        setActiveStrokeSize,
        setBaseCanvasRef: (el: HTMLCanvasElement | undefined) => { baseCanvasRef = el },
        setDoodleCanvasRef: (el: HTMLCanvasElement | undefined) => { doodleCanvasRef = el },
        setToolPreviewRef: toolPreview.setToolPreviewRef,
        handleStart,
        handleMove,
        handleEnd,
        handleCanvasMouseMove,
        handleCanvasMouseLeave,
        scheduleToolPreview: toolPreview.scheduleToolPreview,
        drawHistoryState,
        setHistoryIndex,
        exportMergedDataUrl,
    }
}
