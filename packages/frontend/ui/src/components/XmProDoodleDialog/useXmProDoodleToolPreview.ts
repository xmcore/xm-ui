/** 画笔/橡皮光标圆环（DOM 直连，避免 Solid 每帧重绘） */
export function createToolPreviewController(
    getCanvas: () => HTMLCanvasElement | undefined,
    getStrokeSize: () => number,
    getTool: () => 'brush' | 'eraser',
    getColor: () => string,
) {
    let toolPreviewRef: HTMLDivElement | undefined
    let cursorRaf = 0
    const pendingPointer = { x: 0, y: 0, visible: false }
    let previewDiameterPx = 8

    function getCanvasDisplayScale() {
        const canvas = getCanvas()
        if (!canvas) return 1
        const rect = canvas.getBoundingClientRect()
        return rect.width > 0 ? rect.width / canvas.width : 1
    }

    function refreshPreviewDiameter() {
        previewDiameterPx = Math.max(1, getStrokeSize() * getCanvasDisplayScale())
    }

    function applyPreviewAppearance() {
        if (!toolPreviewRef) return
        refreshPreviewDiameter()
        toolPreviewRef.style.width = `${previewDiameterPx}px`
        toolPreviewRef.style.height = `${previewDiameterPx}px`
        if (getTool() === 'eraser') {
            toolPreviewRef.style.border = '2px solid rgba(17, 24, 39, 0.88)'
            toolPreviewRef.style.backgroundColor = 'rgba(255, 255, 255, 0.32)'
            toolPreviewRef.style.boxShadow = '0 0 0 1px rgba(255, 255, 255, 0.95)'
        } else {
            const c = getColor()
            toolPreviewRef.style.border = `2px solid ${c}`
            toolPreviewRef.style.backgroundColor = `${c}40`
            toolPreviewRef.style.boxShadow = '0 0 0 1px rgba(17, 24, 39, 0.35)'
        }
    }

    function flushToolPreview() {
        cursorRaf = 0
        if (!toolPreviewRef) return
        if (!pendingPointer.visible) {
            toolPreviewRef.style.visibility = 'hidden'
            return
        }
        toolPreviewRef.style.visibility = 'visible'
        const half = previewDiameterPx / 2
        toolPreviewRef.style.transform = `translate3d(${pendingPointer.x - half}px, ${pendingPointer.y - half}px, 0)`
    }

    return {
        setToolPreviewRef: (el: HTMLDivElement | undefined) => {
            toolPreviewRef = el
            if (el) applyPreviewAppearance()
        },
        applyPreviewAppearance,
        scheduleToolPreview: (clientX: number, clientY: number) => {
            const canvas = getCanvas()
            if (!canvas) return
            const rect = canvas.getBoundingClientRect()
            pendingPointer.x = clientX - rect.left
            pendingPointer.y = clientY - rect.top
            pendingPointer.visible = true
            if (!cursorRaf) cursorRaf = requestAnimationFrame(flushToolPreview)
        },
        hideToolPreview: () => {
            pendingPointer.visible = false
            if (cursorRaf) cancelAnimationFrame(cursorRaf)
            cursorRaf = requestAnimationFrame(flushToolPreview)
        },
    }
}
