import { createSignal, Show } from '../../utils/solidCompat'
import { Dialog } from '../Dialog'
import { InlineLoading } from '../InlineLoading'
import { toast } from '../../index'
import { writeSystemClipboardText } from '@xmcore/utils'
import { useXmProDoodleCanvas } from './useXmProDoodleCanvas'
import { XmProDoodleFooter } from './XmProDoodleFooter'
import { XmProDoodleToolbar } from './XmProDoodleToolbar'

interface XmProDoodleDialogProps {
    open: boolean
    onClose: () => void
    baseImage?: string
    isProUser: boolean
    onPay: () => void
    onSave?: (dataUrl: string) => Promise<void>
    onShare?: (dataUrl: string) => void
    onSetAsWallpaper?: (dataUrl: string) => Promise<void>
}

export default function XmProDoodleDialog(props: XmProDoodleDialogProps) {
    const [isSaving, setIsSaving] = createSignal(false)
    const [isWallpaperSetting, setIsWallpaperSetting] = createSignal(false)
    const canvas = useXmProDoodleCanvas(
        () => props.baseImage,
        () => props.open,
    )

    function verifyProAction(action: (dataUrl: string) => void) {
        if (!props.isProUser) {
            props.onPay()
            return
        }
        canvas.exportMergedDataUrl(action)
    }

    return (
        <Dialog
            open={props.open}
            onClose={props.onClose}
            disableDrag={true}
            fullScreen={true}
            title="画面创意涂鸦 (Pro 专享)"
            description="对当前视频帧进行创意标注、涂鸦绘制与画质导出"
            footer={
                <XmProDoodleFooter
                    isProUser={props.isProUser}
                    isSaving={isSaving()}
                    isWallpaperSetting={isWallpaperSetting()}
                    onShare={() => verifyProAction((dataUrl) => (
                        props.onShare
                            ? props.onShare(dataUrl)
                            : writeSystemClipboardText(dataUrl).then((ok) => {
                                if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED')
                            }).then(() => toast.success('已复制到剪贴板！'))
                    ))}
                    onWallpaper={() => verifyProAction(async (dataUrl) => {
                        if (!props.onSetAsWallpaper) return
                        setIsWallpaperSetting(true)
                        try {
                            await props.onSetAsWallpaper(dataUrl)
                            toast.success('已成功设为桌面壁纸！')
                        } catch (e: unknown) {
                            toast.error(`设置失败: ${e}`)
                        } finally {
                            setIsWallpaperSetting(false)
                        }
                    })}
                    onSave={() => verifyProAction(async (dataUrl) => {
                        if (!props.onSave) return
                        setIsSaving(true)
                        try {
                            await props.onSave(dataUrl)
                            toast.success('已成功保存至本地！')
                        } catch (e: unknown) {
                            toast.error(`保存失败: ${e}`)
                        } finally {
                            setIsSaving(false)
                        }
                    })}
                />
            }
        >
            <div class="flex flex-col h-full w-full min-h-0 select-none">
                <div class="flex-1 min-h-0 bg-[#f3f4f6] relative flex items-center justify-center p-4 border-b border-[var(--border)] overflow-hidden">
                    <Show when={props.open && !props.baseImage}>
                        <div class="absolute inset-0 z-10 flex items-center justify-center bg-[#f3f4f6]">
                            <InlineLoading variant="brand" layout="stacked" label="正在截取当前播放画面…" />
                        </div>
                    </Show>
                    <div class="relative max-w-full max-h-full rounded-lg border border-[var(--border)] shadow-sm overflow-hidden">
                        <canvas
                            ref={canvas.setBaseCanvasRef}
                            class="block max-w-full max-h-full object-contain pointer-events-none select-none"
                        />
                        <canvas
                            ref={canvas.setDoodleCanvasRef}
                            onMouseDown={canvas.handleStart}
                            onMouseMove={canvas.handleCanvasMouseMove}
                            onMouseUp={canvas.handleEnd}
                            onMouseLeave={canvas.handleCanvasMouseLeave}
                            onMouseEnter={(e) => canvas.scheduleToolPreview(e.clientX, e.clientY)}
                            onTouchStart={canvas.handleStart}
                            onTouchMove={canvas.handleMove}
                            onTouchEnd={canvas.handleEnd}
                            class="absolute inset-0 w-full h-full max-w-full max-h-full object-contain touch-none cursor-none"
                        />
                        <div
                            ref={canvas.setToolPreviewRef}
                            class="pointer-events-none absolute left-0 top-0 z-20 rounded-full box-border will-change-transform"
                            style={{ visibility: 'hidden' }}
                        />
                    </div>
                </div>
                <XmProDoodleToolbar
                    tool={canvas.tool}
                    setTool={canvas.setTool}
                    color={canvas.color}
                    setColor={canvas.setColor}
                    activeStrokeSize={canvas.activeStrokeSize}
                    activeStrokeMin={canvas.activeStrokeMin}
                    activeStrokeMax={canvas.activeStrokeMax}
                    setActiveStrokeSize={canvas.setActiveStrokeSize}
                    historyIndex={canvas.historyIndex}
                    historyLength={() => canvas.history().length}
                    onUndo={() => {
                        const idx = canvas.historyIndex() - 1
                        canvas.setHistoryIndex(idx)
                        canvas.drawHistoryState(idx)
                    }}
                    onRedo={() => {
                        const idx = canvas.historyIndex() + 1
                        canvas.setHistoryIndex(idx)
                        canvas.drawHistoryState(idx)
                    }}
                    onClear={() => {
                        canvas.setHistoryIndex(0)
                        canvas.drawHistoryState(0)
                    }}
                />
            </div>
        </Dialog>
    )
}
