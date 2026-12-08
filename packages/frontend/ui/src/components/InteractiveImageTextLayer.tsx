/**
 * @xmcore/ui 微信级全景交互式图文划词与框选层零件 (InteractiveImageTextLayer)
 * 1. 自动计算自然分辨率与 contain 自适应渲染；
 * 2. 挂载 1:1 空间几何透明文本图层，支持双击整行秒复制、鼠标按住拖拽框选、纯净浅色操作气泡；
 * 3. 严格遵循星码行空规范：单文件 ≤ 300 行限额 (铁律 35) 与纯净浅色基调 (铁律 9)。
 */
import { createSignal, Show } from 'solid-js'
import { ImageTextOverlay } from './FilePreview/ImageTextOverlay'
import type { OcrOverlayBox } from './FilePreview/types'

export interface InteractiveImageTextLayerProps {
  imageUrl?: string | null
  boxes?: OcrOverlayBox[]
  loading?: boolean
  active?: boolean
  class?: string
  emptyPlaceholder?: string
  onImageLoad?: (dim: { width: number; height: number }) => void
}

export function InteractiveImageTextLayer(props: InteractiveImageTextLayerProps) {
  let imgRef: HTMLImageElement | undefined
  const [naturalDim, setNaturalDim] = createSignal<{ width: number; height: number }>({ width: 0, height: 0 })

  const handleImageLoad = (e: Event) => {
    const target = e.currentTarget as HTMLImageElement
    if (target) {
      const dim = { width: target.naturalWidth, height: target.naturalHeight }
      setNaturalDim(dim)
      props.onImageLoad?.(dim)
    }
  }

  const isActive = () => props.active ?? true

  return (
    <div
      class={[
        'relative w-full h-full min-h-0 flex-1 flex items-center justify-center overflow-hidden bg-[#f9fafb] select-none rounded-xl border border-[#e5e7eb]',
        props.class || '',
      ]}
    >
      <Show
        when={props.imageUrl}
        fallback={
          <div class="flex flex-col items-center justify-center gap-3 text-[#9ca3af] p-8 text-center select-none">
            <div class="w-14 h-14 rounded-2xl bg-white border border-[#e5e7eb] shadow-xs flex items-center justify-center text-[#9ca3af]">
              <span class="i-carbon-image text-3xl text-slate-400" />
            </div>
            <span class="text-sm font-medium text-slate-700">
              {props.emptyPlaceholder || '请拖拽图片至此，或按 Ctrl + V 粘贴图片'}
            </span>
            <span class="text-xs text-slate-400">支持 PNG, JPG, JPEG, WebP 等高保真图像格式</span>
          </div>
        }
      >
        {/* 图片自适应展示视窗 */}
        <div class="relative w-full h-full min-h-0 flex items-center justify-center p-3 sm:p-5 box-border overflow-hidden">
          <div class="relative inline-flex items-center justify-center max-w-full max-h-full">
            <img
              ref={imgRef}
              src={props.imageUrl!}
              alt="OCR Preview"
              onLoad={handleImageLoad}
              draggable={false}
              class="max-w-full max-h-full object-contain rounded select-none block shadow-sm"
              style={{
                'max-height': 'calc(100vh - 220px)',
                'max-width': 'calc(100vw - 320px)',
                'object-fit': 'contain',
              }}
            />

            {/* 微信同款透明划词与框选图层 */}
            <ImageTextOverlay
              boxes={props.boxes || []}
              naturalWidth={naturalDim().width}
              naturalHeight={naturalDim().height}
              active={isActive()}
            />

            {/* 识别中的微扫描线动效 */}
            <Show when={props.loading}>
              <div class="absolute inset-0 bg-[rgba(255,255,255,0.45)] backdrop-blur-none flex flex-col items-center justify-center gap-2 z-30 animate-fade-in pointer-events-none">
                <span class="i-carbon-circle-dash animate-spin text-3xl text-[var(--brand)]" />
                <span class="text-xs font-semibold text-slate-700 bg-[rgba(255,255,255,0.92)] px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                  正在进行光学字符分析与空间几何对齐...
                </span>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}
export default InteractiveImageTextLayer
