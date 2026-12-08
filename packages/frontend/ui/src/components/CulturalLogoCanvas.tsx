import { Show, createSignal } from 'solid-js'
import { Button } from './Button'
import { Watermark } from './Watermark'

export type CulturalLogoPolarMode = 'light' | 'dark' | 'cinnabar'

export interface CulturalLogoCanvasProps {
  /** 品牌主文字 */
  title?: string
  /** 暗藏文字或副标题 */
  hiddenText?: string
  /** 付费/授权态纯净 SVG 矢量源码 */
  svgMarkup?: string | null
  /** 未付费预览态低清带底纹栅格图 URL（防 F12 抓源码与 PS 修图） */
  previewImageUrl?: string | null
  /** 是否显示图底反转切换与透视网格控件 */
  showToolbar?: boolean
  /** 水印文案（为空时不叠加前端水印） */
  watermarkText?: string
  /** 极性模式：白底墨字 / 黑底白字(阴阳反转) / 朱砂高亮 */
  polarMode?: CulturalLogoPolarMode
  onPolarModeChange?: (mode: CulturalLogoPolarMode) => void
  class?: string
}

/**
 * CulturalLogoCanvas — 中国文化藏字/合体字 Logo 矢量与防白嫖预览画布
 */
export function CulturalLogoCanvas(props: CulturalLogoCanvasProps) {
  const [innerPolar, setInnerPolar] = createSignal<CulturalLogoPolarMode>('light')
  const [showGrid, setShowGrid] = createSignal(true)

  const currentPolar = () => props.polarMode ?? innerPolar()
  const switchPolar = (mode: CulturalLogoPolarMode) => {
    setInnerPolar(mode)
    props.onPolarModeChange?.(mode)
  }

  const canvasBgClass = () => {
    const mode = currentPolar()
    if (mode === 'dark') return 'bg-[#111827] text-white'
    if (mode === 'cinnabar') return 'bg-[#fff7f6] text-[var(--brand)]'
    return 'bg-white text-slate-900'
  }

  const gridStyle = () =>
    showGrid()
      ? {
          'background-image':
            currentPolar() === 'dark'
              ? 'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)'
              : 'linear-gradient(to right, rgba(15,23,42,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.05) 1px, transparent 1px)',
          'background-size': '24px 24px',
        }
      : {}

  const content = () => (
    <div
      class={[
        'relative flex flex-col items-center justify-center w-full aspect-square max-h-[380px] rounded-xl border border-slate-200 overflow-hidden transition-colors duration-200 select-none',
        canvasBgClass(),
        props.class || '',
      ].join(' ')}
      style={gridStyle()}
    >
      {/* 十字参考中轴线 */}
      <Show when={showGrid()}>
        <div class="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-current opacity-10" />
        <div class="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-current opacity-10" />
      </Show>

      {/* 付费态：纯净矢量 SVG 展示 */}
      <Show when={props.svgMarkup && !props.previewImageUrl}>
        <div
          class="w-[68%] h-[68%] flex items-center justify-center transition-all duration-300 [&>svg]:w-full [&>svg]:h-full [&>svg]:drop-shadow-sm"
          style={currentPolar() === 'dark' ? { filter: 'invert(1) brightness(1.05)' } : undefined}
          innerHTML={props.svgMarkup || ''}
        />
      </Show>

      {/* 未付费预览态：后端渲染低清带底纹栅格图 */}
      <Show when={props.previewImageUrl}>
        <img
          src={props.previewImageUrl || ''}
          alt={props.title || '合字造物预览'}
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          class="w-[68%] h-[68%] object-contain pointer-events-none select-none"
        />
      </Show>

      {/* 空态占位 */}
      <Show when={!props.svgMarkup && !props.previewImageUrl}>
        <div class="flex flex-col items-center gap-2 opacity-50">
          <span class="i-carbon-grid text-3xl" />
          <span class="text-xs">输入品牌汉字生成东方藏字标志</span>
        </div>
      </Show>

      {/* 底部落款标题 */}
      <Show when={props.title || props.hiddenText}>
        <div class="mt-2 flex items-center gap-2 text-xs tracking-[0.22em] opacity-80 font-medium">
          <span>{props.title}</span>
          <Show when={props.hiddenText}>
            <span class="px-1.5 py-0.5 rounded bg-[var(--brand-10)] text-[var(--brand)] text-[10px] tracking-normal">
              内藏「{props.hiddenText}」
            </span>
          </Show>
        </div>
      </Show>
    </div>
  )

  return (
    <div class="flex flex-col gap-3 w-full">
      <Show when={props.showToolbar !== false}>
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-1.5">
            <Button
              size="sm"
              variant={currentPolar() === 'light' ? 'primary' : 'outline'}
              onClick={() => switchPolar('light')}
            >
              白底墨字
            </Button>
            <Button
              size="sm"
              variant={currentPolar() === 'dark' ? 'primary' : 'outline'}
              onClick={() => switchPolar('dark')}
            >
              阴阳反白
            </Button>
            <Button
              size="sm"
              variant={currentPolar() === 'cinnabar' ? 'primary' : 'outline'}
              onClick={() => switchPolar('cinnabar')}
            >
              朱砂印染
            </Button>
          </div>
          <Button
            size="sm"
            variant={showGrid() ? 'secondary' : 'ghost'}
            onClick={() => setShowGrid(!showGrid())}
          >
            <span class="i-carbon-grid mr-1" />
            辅助网格
          </Button>
        </div>
      </Show>

      <Show when={props.watermarkText} fallback={content()}>
        <Watermark
          text={props.watermarkText || '合字造物 · 授权预览'}
          fontSize={13}
          gap={[84, 72]}
          opacity={0.14}
        >
          {content()}
        </Watermark>
      </Show>
    </div>
  )
}
