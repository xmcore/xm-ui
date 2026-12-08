import { For, Show, createSignal } from 'solid-js'
import { Button } from '../Button'
import { Image } from '../Image'
import { SegmentedControl } from '../SegmentedControl'
import { toast } from '../Toast'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface OcrOverlayBlock {
  text: string
  translatedText?: string
  box?: { x: number; y: number; width: number; height: number }
}

export interface OcrOverlayPreviewProps {
  imageSrc: string
  imageWidth: number
  imageHeight: number
  blocks: OcrOverlayBlock[]
  onPinToDesktop?: () => void
}

export function OcrOverlayPreview(props: OcrOverlayPreviewProps) {
  const [mode, setMode] = createSignal<'overlay' | 'original'>('overlay')
  const [activeIndex, setActiveIndex] = createSignal<number | null>(null)

  const handleCopyBlock = async (text: string) => {
    const ok = await writeSystemClipboardText(text)
    if (ok) toast.success('已复制选区译文')
  }

  return (
    <div class="flex flex-col gap-3 w-full">
      <div class="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#e5e7eb]">
        <SegmentedControl
          size="sm"
          value={mode()}
          onChange={(v) => setMode(v as 'overlay' | 'original')}
          options={[
            { label: '原位译文覆盖', value: 'overlay' },
            { label: '原始截图', value: 'original' },
          ]}
        />
        <div class="flex items-center gap-2">
          <span class="text-xs text-[#6b7280]">共 {props.blocks.length} 个文本区域</span>
          <Show when={props.onPinToDesktop}>
            <Button size="sm" variant="soft" onClick={() => props.onPinToDesktop?.()}>
              <span class="i-carbon-pin mr-1" />
              桌面贴图对照
            </Button>
          </Show>
        </div>
      </div>

      <div class="relative w-full overflow-auto rounded-xl border border-[#e5e7eb] bg-[#f9fafb] flex items-center justify-center p-2">
        <div
          class="relative inline-block max-w-full"
          style={{
            'aspect-ratio': `${Math.max(1, props.imageWidth)} / ${Math.max(1, props.imageHeight)}`,
          }}
        >
          <Image
            src={props.imageSrc}
            alt="OCR 预览"
            fit="contain"
            offlineCache={false}
            class="block max-w-full max-h-[420px] rounded-lg select-none"
            imageClass="block max-w-full max-h-[420px] rounded-lg select-none"
          />

          <Show when={mode() === 'overlay' && props.imageWidth > 0 && props.imageHeight > 0}>
            <For keyed={false} each={props.blocks}>
              {(block, idx) => {
                const box = () => block().box
                const leftPct = () => ((box()?.x || 0) / props.imageWidth) * 100
                const topPct = () => ((box()?.y || 0) / props.imageHeight) * 100
                const widthPct = () => ((box()?.width || 0) / props.imageWidth) * 100
                const heightPct = () => ((box()?.height || 0) / props.imageHeight) * 100
                const display = () => block().translatedText || block().text

                return (
                  <Show when={box() && (box()?.width || 0) > 0}>
                    <div
                      class={[
                        'absolute rounded px-1 flex items-center cursor-pointer transition-all overflow-hidden text-[11px] leading-tight shadow-sm',
                        activeIndex() === idx
                          ? 'bg-[var(--brand)] text-white z-20 ring-2 ring-[var(--brand)]'
                          : 'bg-[rgba(255,255,255,0.95)] text-[#111827] border border-[rgba(var(--brand-rgb),0.35)] hover:border-[var(--brand)] z-10',
                      ]}
                      style={{
                        left: `${leftPct()}%`,
                        top: `${topPct()}%`,
                        'min-width': `${widthPct()}%`,
                        'min-height': `${heightPct()}%`,
                      }}
                      title={`${block().text}\n点击复制译文`}
                      onClick={() => {
                        setActiveIndex(idx)
                        handleCopyBlock(display())
                      }}
                    >
                      <span class="truncate font-medium">{display()}</span>
                    </div>
                  </Show>
                )
              }}
            </For>
          </Show>
        </div>
      </div>
    </div>
  )
}
