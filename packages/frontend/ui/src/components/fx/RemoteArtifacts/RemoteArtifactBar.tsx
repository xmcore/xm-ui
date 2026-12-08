/**
 * RemoteArtifactBar — 会话内三法宝紧凑控制栏。
 * 深空舞台浮层默认半透明毛玻璃；embedded 工具栏默认实心底以免浅色工区发灰。
 * 千里眼画质 · 顺风耳声音/音量 · 照妖镜隐身，直接绑定远控真实能力。
 */
import { createSignal, Show } from '../../../utils/solidCompat'
import { SegmentedControl } from '../../SegmentedControl'
import { RangeSlider } from '../../RangeSlider'
import { Switch } from '../../Switch'
import { Button } from '../../Button'
import { IconButton } from '../../IconButton'
import { Tooltip } from '../../Tooltip'
import type { RemoteQualityLevel } from './types'

interface AudioStateLite {
  enabled: boolean
  error?: string
}
interface VeilStateLite {
  active: boolean
  reason?: 'ok' | 'denied' | 'unsupported' | 'error'
}

export interface RemoteArtifactBarProps {
  class?: string
  /** 会话工作台：默认可收起，避免挡住远端画面 */
  collapsible?: boolean
  /** 与 collapsible 联用，默认 true = 初始收起 */
  defaultCollapsed?: boolean
  /** 嵌入工具栏下拉：只渲染参数区，无浮动胶囊 */
  embedded?: boolean
  /** 深空浮层毛玻璃；默认非 embedded 为 true */
  glass?: boolean
  disabled?: boolean
  isLan?: boolean
  quality: RemoteQualityLevel
  onQuality: (q: RemoteQualityLevel) => void
  audioEnabled: boolean
  onAudioToggle: (on: boolean) => void
  volume: number
  onVolume: (v: number) => void
  audioState?: AudioStateLite
  veilEnabled: boolean
  onVeilToggle: (on: boolean) => void
  veilState?: VeilStateLite
}

const QUALITY_OPTIONS = [
  { value: 'smooth', label: '流畅' },
  { value: 'balanced', label: '均衡' },
  { value: 'hd', label: '高清' },
  { value: 'lossless', label: '无损' },
]

export function RemoteArtifactBar(props: RemoteArtifactBarProps) {
  const collapsible = () => props.collapsible === true
  const [expanded, setExpanded] = createSignal(
    collapsible() ? !(props.defaultCollapsed ?? true) : true,
  )
  const embedded = () => props.embedded === true
  const glassSurface = () => props.glass ?? true
  const showPanel = () => embedded() || !collapsible() || expanded()

  const surfaceShell = () =>
    glassSurface()
      ? 'border border-[rgba(255,255,255,0.28)] bg-[rgba(15,23,42,0.42)] backdrop-blur-2xl backdrop-saturate-150 shadow-[0_18px_42px_rgba(15,23,42,0.28)]'
      : 'border border-[rgba(255,255,255,0.1)] bg-[rgba(10,12,22,0.92)] shadow-2xl'

  const veilHint = () => {
    const r = props.veilState?.reason
    if (r === 'denied') return '需开通专业版隐私面纱'
    if (r === 'unsupported' || r === 'error') return '对方端暂不支持隐身'
    if (props.veilState?.active) return '对方已看不到你的操作'
    return '远程操作对方可见'
  }
  const audioHint = () => {
    if (props.isLan) return '局域网直连暂不支持声音'
    if (props.audioState?.error) return '对方端无法采集声音'
    if (props.audioEnabled && props.audioState?.enabled) return '正在聆听对方系统声音'
    return '开启后可听到对方声音'
  }

  const statusPill = () => {
    const q = QUALITY_OPTIONS.find((o) => o.value === props.quality)?.label ?? '均衡'
    return `${q} · 声${props.audioEnabled ? '开' : '关'} · 隐${props.veilEnabled ? '开' : '关'}`
  }

  return (
    <div
      class={[
        showPanel()
          ? 'w-64 max-w-[min(16rem,calc(100vw-1.5rem))] min-w-0 p-3 flex flex-col gap-3'
          : 'w-auto max-w-none p-1.5 flex flex-row items-center gap-1',
        'overflow-hidden rounded-2xl text-[rgba(255,255,255,0.9)]',
        surfaceShell(),
        props.disabled ? 'opacity-60 pointer-events-none' : '',
        props.class,
      ].filter(Boolean).join(' ')}
    >
      <Show when={!embedded()}>
      <Show
        when={showPanel()}
        fallback={
          <>
            <Tooltip content="展开三法宝（画质 / 声音 / 隐身）">
              <Button
                size="sm"
                variant="ghost"
                class="!h-8 !px-2 !text-xs !font-medium !text-[rgba(255,255,255,0.85)] hover:!bg-[rgba(255,255,255,0.06)]"
                onClick={() => setExpanded(true)}
              >
                <span class="i-carbon-3d-mpr-toggle text-sm text-[var(--brand)] mr-1.5" />
                <span>三法宝</span>
                <span class="ml-1.5 text-[10px] font-normal text-[rgba(255,255,255,0.45)]">{statusPill()}</span>
              </Button>
            </Tooltip>
            <IconButton
              size="sm"
              variant="ghost"
              class="!h-7 !w-7 !text-[rgba(255,255,255,0.6)] hover:!text-white"
              onClick={() => setExpanded(true)}
              icon="i-carbon-chevron-down"
            />
          </>
        }
      >
        <div class="flex items-center justify-between gap-2 -mt-0.5 mb-0.5">
          <span class="text-[11px] font-bold text-[rgba(255,255,255,0.55)]">三法宝</span>
          <Show when={collapsible()}>
            <Tooltip content="收起面板，减少遮挡">
              <IconButton
                size="sm"
                variant="ghost"
                class="!h-7 !w-7 !text-[rgba(255,255,255,0.6)] hover:!text-white"
                onClick={() => setExpanded(false)}
                icon="i-carbon-chevron-up"
              />
            </Tooltip>
          </Show>
        </div>
      </Show>
      </Show>

      <Show when={showPanel()}>
      {/* 千里眼 */}
      <div class="flex flex-col gap-1.5 min-w-0 w-full">
        <div class="flex items-center gap-1.5 text-xs font-bold">
          <span class="i-carbon-view text-sm text-[var(--brand)]" />画面
        </div>
        <SegmentedControl
          size="sm"
          glass
          theme="dark"
          fullWidth
          class="w-full min-w-0"
          options={QUALITY_OPTIONS}
          value={props.quality}
          onChange={(v) => props.onQuality(v as RemoteQualityLevel)}
        />
      </div>

      {/* 顺风耳 */}
      <div class="flex flex-col gap-1.5 border-t border-[rgba(255,255,255,0.05)] pt-2.5">
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-1.5 text-xs font-bold">
            <span class="i-carbon-volume-up-filled text-sm text-[var(--brand)]" />声音
          </span>
          <Switch
            value={props.audioEnabled}
            disabled={props.isLan}
            onChange={(on) => props.onAudioToggle(on)}
          />
        </div>
        <Show when={props.audioEnabled && !props.isLan}>
          <RangeSlider
            size="sm"
            min={0}
            max={100}
            value={Math.round(props.volume * 100)}
            valueFormat={(v) => `${v}%`}
            onChange={(v) => props.onVolume(v / 100)}
          />
        </Show>
        <span class="text-[10px] text-[rgba(255,255,255,0.45)]">{audioHint()}</span>
      </div>

      {/* 照妖镜 */}
      <div class="flex flex-col gap-1.5 border-t border-[rgba(255,255,255,0.05)] pt-2.5">
        <div class="flex items-center justify-between">
          <span class="flex items-center gap-1.5 text-xs font-bold">
            <span class="i-carbon-view-off text-sm text-[var(--brand)]" />隐身
          </span>
          <Switch
            value={props.veilEnabled}
            disabled={props.isLan}
            onChange={(on) => props.onVeilToggle(on)}
          />
        </div>
        <span class="text-[10px] text-[rgba(255,255,255,0.45)]">{veilHint()}</span>
      </div>
      </Show>
    </div>
  )
}
