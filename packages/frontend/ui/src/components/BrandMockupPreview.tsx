import { Show, createSignal } from 'solid-js'
import { Button } from './Button'

export type MockupSceneType = 'signboard' | 'teabox' | 'card' | 'appicon'

export interface BrandMockupPreviewProps {
  /** 品牌名称 */
  brandName: string
  /** 英文/拼音副标 */
  subTitle?: string
  /** 矢量 SVG 或预览图 URL */
  svgMarkup?: string | null
  imageUrl?: string | null
  class?: string
}

const SCENES: { key: MockupSceneType; label: string; icon: string }[] = [
  { key: 'signboard', label: '民宿门牌', icon: 'i-carbon-store' },
  { key: 'teabox', label: '礼盒烫金', icon: 'i-carbon-gift' },
  { key: 'card', label: '东方名片', icon: 'i-carbon-identification' },
  { key: 'appicon', label: '桌面图标', icon: 'i-carbon-application' },
]

/**
 * BrandMockupPreview — 品牌实景贴图预览器（门牌/礼盒/名片/桌面图标）
 */
export function BrandMockupPreview(props: BrandMockupPreviewProps) {
  const [scene, setScene] = createSignal<MockupSceneType>('signboard')

  const LogoGraphic = (extraClass = '') => (
    <Show
      when={props.svgMarkup && !props.imageUrl}
      fallback={
        <Show when={props.imageUrl}>
          <img
            src={props.imageUrl || ''}
            alt={props.brandName}
            draggable={false}
            class={`object-contain pointer-events-none ${extraClass}`}
          />
        </Show>
      }
    >
      <div class={`flex items-center justify-center [&>svg]:w-full [&>svg]:h-full ${extraClass}`} innerHTML={props.svgMarkup || ''} />
    </Show>
  )

  return (
    <div class={['flex flex-col gap-3 w-full', props.class || ''].join(' ')}>
      <div class="flex flex-wrap items-center gap-1.5">
        {SCENES.map((item) => (
          <Button
            size="sm"
            variant={scene() === item.key ? 'primary' : 'outline'}
            onClick={() => setScene(item.key)}
          >
            <span class={`${item.icon} mr-1`} />
            {item.label}
          </Button>
        ))}
      </div>

      {/* 场景 1：民宿/茶室石墙门牌 */}
      <Show when={scene() === 'signboard'}>
        <div class="relative w-full h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#e7e5e4] via-[#d6d3d1] to-[#a8a29e] flex items-center justify-center p-6">
          <div class="w-44 h-44 rounded-md bg-[#292524] shadow-2xl border border-[#44403c] flex flex-col items-center justify-center gap-2.5 p-4 text-[#f5f5f4]">
            <div class="w-20 h-20 invert brightness-110">{LogoGraphic('w-full h-full')}</div>
            <div class="text-xs tracking-[0.3em] font-semibold">{props.brandName}</div>
            <Show when={props.subTitle}>
              <div class="text-[9px] tracking-[0.2em] opacity-60 uppercase">{props.subTitle}</div>
            </Show>
          </div>
        </div>
      </Show>

      {/* 场景 2：茶盒/文创烫金礼盒 */}
      <Show when={scene() === 'teabox'}>
        <div class="relative w-full h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-[#fef2f2] to-[#f8fafc] flex items-center justify-center p-6">
          <div class="w-52 h-40 rounded-lg bg-[#7f1d1d] shadow-xl border border-[#991b1b] flex flex-col items-center justify-center gap-2 p-4 text-[#fef3c7]">
            <div class="w-16 h-16 brightness-150 saturate-50">{LogoGraphic('w-full h-full')}</div>
            <div class="text-sm tracking-[0.35em] font-bold text-[#fde68a]">{props.brandName}</div>
            <div class="w-10 h-px bg-[rgba(253,230,138,0.4)]" />
          </div>
        </div>
      </Show>

      {/* 场景 3：东方极简名片 */}
      <Show when={scene() === 'card'}>
        <div class="relative w-full h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-[#f1f5f9] flex items-center justify-center p-6">
          <div class="w-64 h-36 rounded-lg bg-white shadow-lg border border-slate-200 flex items-center justify-between px-6 py-4">
            <div class="flex flex-col gap-1">
              <div class="text-sm font-bold text-slate-900 tracking-widest">{props.brandName}</div>
              <div class="text-[10px] text-slate-400 tracking-wider">{props.subTitle || '东方品牌美学'}</div>
              <div class="mt-3 text-[10px] text-slate-500">主理人 · 品牌定制</div>
            </div>
            <div class="w-16 h-16 shrink-0">{LogoGraphic('w-full h-full')}</div>
          </div>
        </div>
      </Show>

      {/* 场景 4：1024×1024 桌面应用图标 */}
      <Show when={scene() === 'appicon'}>
        <div class="relative w-full h-[240px] rounded-xl overflow-hidden border border-slate-200 bg-[#f8fafc] flex flex-col items-center justify-center gap-3 p-6">
          <div class="w-24 h-24 rounded-[22px] bg-white shadow-xl border border-[#e2e8f0] flex items-center justify-center p-3">
            {LogoGraphic('w-full h-full')}
          </div>
          <span class="text-xs font-medium text-slate-600">{props.brandName} · 桌面端标准圆角图标</span>
        </div>
      </Show>
    </div>
  )
}
