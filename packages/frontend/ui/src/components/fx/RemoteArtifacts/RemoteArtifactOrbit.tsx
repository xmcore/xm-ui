/**
 * 桌面悬浮三法宝参数：无底板。
 * 圆圈与扇环来自公共 `RadialOrbit`，画面 / 声音 / 隐身沿轨道排列。
 */
import { Show } from '../../../utils/solidCompat'
import { RadialArcNode, RadialOrbitGlass } from '../../RadialOrbit/RadialOrbitGlass'
import { RangeSlider } from '../../RangeSlider'
import { Switch } from '../../Switch'
import type { RemoteQualityLevel } from './types'

export interface RemoteArtifactOrbitProps {
  class?: string
  quality: RemoteQualityLevel
  onQuality: (q: RemoteQualityLevel) => void
  audioEnabled: boolean
  onAudioToggle: (on: boolean) => void
  volume: number
  onVolume: (v: number) => void
  veilEnabled: boolean
  onVeilToggle: (on: boolean) => void
}

const QUALITY_OPTIONS: { value: RemoteQualityLevel; label: string }[] = [
  { value: 'smooth', label: '流畅' },
  { value: 'balanced', label: '均衡' },
  { value: 'hd', label: '高清' },
  { value: 'lossless', label: '无损' },
]

const RINGS = [94, 82, 70, 58]
const PICTURE = { outer: 94, inner: 82, from: -148, sweep: 116 }
const SOUND = { outer: 82, inner: 70, from: -8, sweep: 70 }
const VEIL = { outer: 70, inner: 58, from: 116, sweep: 68 }
const mid = (band: { outer: number; inner: number }) => (band.outer + band.inner) / 2

export function RemoteArtifactOrbit(props: RemoteArtifactOrbitProps) {
  const soundSweep = () => (props.audioEnabled ? 100 : SOUND.sweep)

  return (
    <div class={['pointer-events-none absolute inset-0', props.class].filter(Boolean).join(' ')}>
      <RadialOrbitGlass
        rings={RINGS}
        sectors={[
          { outer: PICTURE.outer, inner: PICTURE.inner, from: PICTURE.from, sweep: PICTURE.sweep },
          { outer: SOUND.outer, inner: SOUND.inner, from: SOUND.from, sweep: soundSweep() },
          { outer: VEIL.outer, inner: VEIL.inner, from: VEIL.from, sweep: VEIL.sweep },
        ]}
      />

      <RadialArcNode angle={-136} diameter={mid(PICTURE)}>
        <span class="flex items-center gap-1 text-xs font-bold text-slate-800">
          <span class="i-carbon-view text-sm text-[var(--brand)]" />画面
        </span>
      </RadialArcNode>
      {QUALITY_OPTIONS.map((opt, index) => {
        const angle = -114 + index * 22
        const on = () => props.quality === opt.value
        return (
          <RadialArcNode angle={angle} diameter={mid(PICTURE)}>
            <button
              type="button"
              class={[
                'h-7 min-w-[3.1rem] rounded-full px-2.5 text-xs font-bold transition-colors',
                on()
                  ? 'bg-[var(--brand)] text-white shadow-[0_6px_16px_rgba(15,23,42,0.18)]'
                  : 'bg-[rgba(255,255,255,0.25)] text-slate-800 backdrop-blur-md hover:bg-[rgba(255,255,255,0.45)]',
              ].join(' ')}
              onClick={() => props.onQuality(opt.value)}
            >
              {opt.label}
            </button>
          </RadialArcNode>
        )
      })}

      <RadialArcNode angle={14} diameter={mid(SOUND)}>
        <span class="i-carbon-volume-up-filled text-sm text-[var(--brand)]" />
      </RadialArcNode>
      <RadialArcNode angle={30} diameter={mid(SOUND)}>
        <span class="text-xs font-bold text-slate-800">声音</span>
      </RadialArcNode>
      <RadialArcNode angle={48} diameter={mid(SOUND)}>
        <Switch value={props.audioEnabled} onChange={(on) => props.onAudioToggle(on)} />
      </RadialArcNode>
      <Show when={props.audioEnabled}>
        <RadialArcNode angle={72} diameter={mid(SOUND)}>
          <div class="w-16">
            <RangeSlider
              size="sm"
              min={0}
              max={100}
              value={Math.round(props.volume * 100)}
              valueFormat={(v) => `${v}%`}
              onChange={(v) => props.onVolume(v / 100)}
            />
          </div>
        </RadialArcNode>
      </Show>

      <RadialArcNode angle={134} diameter={mid(VEIL)}>
        <span class="i-carbon-view-off text-sm text-[var(--brand)]" />
      </RadialArcNode>
      <RadialArcNode angle={150} diameter={mid(VEIL)}>
        <span class="text-xs font-bold text-slate-800">隐身</span>
      </RadialArcNode>
      <RadialArcNode angle={168} diameter={mid(VEIL)}>
        <Switch value={props.veilEnabled} onChange={(on) => props.onVeilToggle(on)} />
      </RadialArcNode>
    </div>
  )
}
