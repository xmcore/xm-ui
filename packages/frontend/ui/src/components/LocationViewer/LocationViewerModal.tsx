import { createSignal, createEffect, Show } from '../../utils/solidCompat'
import { Dialog } from '../Dialog'
import { Button } from '../Button'
import { toast } from '../Toast'
import { TiangongMap } from '../TiangongMap'
import { TiangongMarker } from '../TiangongMap/TiangongMarker'
import type { LocationViewerModalProps } from './types'
import { writeSystemClipboardText } from '@xmcore/utils'

export function LocationViewerModal(props: LocationViewerModalProps) {
  const [center, setCenter] = createSignal<[number, number]>([116.4074, 39.9042])
  const [zoom, setZoom] = createSignal(11)

  createEffect(
    () => props.location,
    (loc) => {
      if (loc && loc.longitude && loc.latitude) {
        setCenter([loc.longitude, loc.latitude])
        setZoom(12)
      } else {
        setCenter([116.4074, 39.9042])
        setZoom(4)
      }
    },
  )

  const copyCoordinates = async () => {
    const loc = props.location
    if (!loc?.longitude || !loc?.latitude) {
      toast.warning('暂无有效经纬度坐标')
      return
    }
    const text = `${loc.longitude}, ${loc.latitude}`
    try {
    await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      toast.success(`坐标已复制: ${text}`)
    } catch {
      toast.info(`经纬度: ${text}`)
    }
  }

  const openExternalMap = () => {
    const loc = props.location
    if (!loc?.longitude || !loc?.latitude) return
    const url = `https://uri.amap.com/marker?position=${loc.longitude},${loc.latitude}&name=${encodeURIComponent(
      loc.location_name || loc.city || '定位点',
    )}`
    window.open(url, '_blank')
  }

  const titleText = () => props.title || props.location?.title || '地理位置查看与研判'

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title={titleText()}
      width="720px"
      cancelText="关闭"
      footer={
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={copyCoordinates}
              disabled={!props.location?.longitude}
            >
              <span class="i-carbon-copy mr-1 text-xs" />
              复制坐标
            </Button>
            <Show when={props.location?.longitude && props.location?.latitude}>
              <Button size="sm" variant="secondary" onClick={openExternalMap}>
                <span class="i-carbon-launch mr-1 text-xs" />
                高德地图查看
              </Button>
            </Show>
          </div>
          <Button size="sm" variant="primary" onClick={props.onClose}>
            完成
          </Button>
        </div>
      }
    >
      <div class="space-y-4">
        {/* 地图视窗容器 */}
        <div class="relative w-full h-[360px] rounded-xl overflow-hidden border border-[rgba(0,0,0,0.08)] bg-[#f3f4f6] shadow-inner">
          <TiangongMap center={center()} zoom={zoom()} theme="light">
            <Show when={props.location?.longitude && props.location?.latitude}>
              <TiangongMarker
                coordinate={[props.location!.longitude!, props.location!.latitude!]}
                color="var(--brand, #2563eb)"
              />
            </Show>
          </TiangongMap>

          {/* 右上角快捷缩放与定位信息浮层 */}
          <div class="absolute top-3 right-3 z-20 flex flex-col gap-1.5 pointer-events-auto">
            <div class="px-2.5 py-1.5 rounded-lg bg-[rgba(255,255,255,0.92)] border border-[rgba(0,0,0,0.08)] shadow-md text-xs font-mono text-[var(--text-main,#1f2937)] flex items-center gap-1.5">
              <span class="i-carbon-compass text-[var(--brand)]" />
              <span>
                {props.location?.longitude ? props.location.longitude.toFixed(4) : '—'}°E,{' '}
                {props.location?.latitude ? props.location.latitude.toFixed(4) : '—'}°N
              </span>
            </div>
          </div>
        </div>

        {/* 结构化位置详情元数据卡片 */}
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3 rounded-lg bg-[var(--bg-sub,#f9fafb)] border border-[rgba(0,0,0,0.06)]">
            <div class="text-[11px] text-[var(--text-muted,#9ca3af)] mb-1">综合位置</div>
            <div class="text-xs font-semibold text-[var(--text-main,#1f2937)] truncate">
              {props.location?.location_name || '未知位置'}
            </div>
          </div>

          <div class="p-3 rounded-lg bg-[var(--bg-sub,#f9fafb)] border border-[rgba(0,0,0,0.06)]">
            <div class="text-[11px] text-[var(--text-muted,#9ca3af)] mb-1">省市行政区</div>
            <div class="text-xs font-semibold text-[var(--text-main,#1f2937)] truncate">
              {[props.location?.province, props.location?.city].filter(Boolean).join(' ') || '—'}
            </div>
          </div>

          <div class="p-3 rounded-lg bg-[var(--bg-sub,#f9fafb)] border border-[rgba(0,0,0,0.06)]">
            <div class="text-[11px] text-[var(--text-muted,#9ca3af)] mb-1">客户端 IP</div>
            <div class="text-xs font-mono font-semibold text-[var(--text-main,#1f2937)] truncate">
              {props.location?.ip || '—'}
            </div>
          </div>

          <div class="p-3 rounded-lg bg-[var(--bg-sub,#f9fafb)] border border-[rgba(0,0,0,0.06)]">
            <div class="text-[11px] text-[var(--text-muted,#9ca3af)] mb-1">国家 / 区域</div>
            <div class="text-xs font-semibold text-[var(--text-main,#1f2937)] truncate">
              {props.location?.country || '中国'}
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  )
}
export default LocationViewerModal
