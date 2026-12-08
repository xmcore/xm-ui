/**
 * RemoteStarMapDemo — 生态复用演示沙盒（假节点 + 可点飞线，无业务请求）
 * 门户 / xm-ui 展厅 / 其他产品直接引用，禁止再抄一套地球
 */
import { createSignal, Show } from 'solid-js'
import { Button } from '../../Button'
import { RemoteGlobe } from './RemoteGlobe'
import { RemoteStarMapHud } from './RemoteStarMapHud'
import { useNerveSessionVisual } from './useNerveSessionVisual'
import { qualityFromRtt, qualityLabel } from './qualityFromRtt'
import type { AssistVisualMode, GlobePowerMode, NerveQuality, StarMapPresenceNode } from './types'

const DEMO_NODES: StarMapPresenceNode[] = [
  {
    id: 'self',
    label: '本机',
    lat: 39.9,
    lng: 116.4,
    isCurrent: true,
    isOnline: true,
    city: '北京',
  },
  {
    id: 'peer-sh',
    label: '上海工位',
    lat: 31.2,
    lng: 121.5,
    isOnline: true,
    city: '上海',
  },
  {
    id: 'peer-gz',
    label: '广州节点',
    lat: 23.1,
    lng: 113.3,
    isOnline: true,
    city: '广州',
  },
  {
    id: 'peer-lan',
    label: '近场设备',
    lat: 39.95,
    lng: 116.45,
    isOnline: true,
    isLan: true,
    city: '局域网',
  },
]

export interface RemoteStarMapDemoProps {
  brandColor?: string
  class?: string
  /** 隐藏星控台，仅展示地球 */
  hideHud?: boolean
  /** 初始功耗模式 */
  initialPowerMode?: GlobePowerMode
  heightClass?: string
}

export function RemoteStarMapDemo(props: RemoteStarMapDemoProps) {
  const [mode, setMode] = createSignal<AssistVisualMode>('idle')
  const [toId, setToId] = createSignal<string | undefined>()
  const [rtt, setRtt] = createSignal(48)
  const [powerMode, setPowerMode] = createSignal<GlobePowerMode>(props.initialPowerMode || 'full')
  const [forceFlat, setForceFlat] = createSignal(false)
  const [draftHint, setDraftHint] = createSignal('')

  const quality = (): NerveQuality => qualityFromRtt(rtt())

  const visual = useNerveSessionVisual({
    mode,
    fromId: () => 'self',
    toId,
    quality,
  })

  const connectTo = async (id: string) => {
    if (id === 'self') return
    setToId(id)
    setMode('connecting')
    setDraftHint(id)
    await new Promise((r) => setTimeout(r, 950))
    setMode('connected')
    if (id.startsWith('peer-lan') || id.includes('lan')) setRtt(12)
    else setRtt(48 + Math.floor(Math.random() * 160))
  }

  const disconnect = async () => {
    visual.triggerDisconnectVisual()
    await new Promise((r) => setTimeout(r, 750))
    setMode('idle')
    setToId(undefined)
    setDraftHint('')
  }

  return (
    <div class={['flex flex-col gap-3 w-full', props.class].filter(Boolean).join(' ')}>
      <Show when={!props.hideHud}>
        <RemoteStarMapHud
          mode={mode()}
          statusText={
            mode() === 'connecting'
              ? '演示：网线飞出中…'
              : mode() === 'connected'
                ? `演示已接通 · ${qualityLabel(quality())} · ${rtt()}ms`
                : '演示待命 · 点击地球节点或发起连接'
          }
          statusOnline={true}
          inviteCode={mode() === 'hosting' ? '888 666 000' : undefined}
          onConnectCode={(code) => connectTo(code.length >= 6 ? 'peer-sh' : 'peer-gz')}
          onGenerateHostCode={() => setMode('hosting')}
          onDisconnect={disconnect}
        />
      </Show>

      <div class="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => connectTo('peer-sh')}>
          飞线上海
        </Button>
        <Button size="sm" variant="outline" onClick={() => connectTo('peer-lan')}>
          近场直连
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setPowerMode(powerMode() === 'eco' ? 'full' : 'eco')}
        >
          {powerMode() === 'eco' ? '切回高品质' : '节能模式'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => setForceFlat(!forceFlat())}>
          {forceFlat() ? '3D 地球' : '2D 降级'}
        </Button>
        <Show when={draftHint()}>
          <span class="text-[10px] text-slate-400 font-mono">target: {draftHint()}</span>
        </Show>
      </div>

      <RemoteGlobe
        class={props.heightClass || 'min-h-[280px] h-[320px] rounded-xl border border-slate-200'}
        nodes={DEMO_NODES}
        nerve={visual.nerve()}
        brandColor={props.brandColor || '#0ea5e9'}
        powerMode={powerMode()}
        forceFlat={forceFlat()}
        onNodeClick={(id) => void connectTo(id)}
      />
    </div>
  )
}
