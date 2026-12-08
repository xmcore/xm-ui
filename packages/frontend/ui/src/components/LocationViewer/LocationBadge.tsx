import { Show } from '../../utils/solidCompat'
import { Tooltip } from '../Tooltip'
import type { LocationBadgeProps, LocationData } from './types'

export function LocationBadge(props: LocationBadgeProps) {
  const getDisplayText = () => {
    if (props.text) return props.text
    const loc = props.location
    if (!loc) return '未知地点'

    if (loc.city && loc.province) {
      if (loc.province === loc.city) {
        return loc.city
      }
      return `${loc.province.replace('省', '')} ${loc.city}`
    }
    if (loc.location_name) {
      return loc.location_name.replace(/^中国·/, '').replace(/·/g, ' ')
    }
    if (loc.province) return loc.province
    if (loc.country) return loc.country
    return '未知地点'
  }

  const getFullTooltip = () => {
    const loc = props.location
    if (!loc) return '暂无详细地理信息'
    const parts: string[] = []
    if (loc.location_name) parts.push(`位置: ${loc.location_name}`)
    if (loc.longitude && loc.latitude) {
      parts.push(`坐标: ${loc.longitude.toFixed(4)}, ${loc.latitude.toFixed(4)}`)
    }
    if (loc.ip) parts.push(`IP: ${loc.ip}`)
    return parts.join(' | ') || '未知位置'
  }

  const handleClick = (e: MouseEvent) => {
    e.stopPropagation()
    if (props.location && props.onClickMap) {
      props.onClickMap(props.location)
    }
  }

  const hasCoords = () => Boolean(props.location?.longitude && props.location?.latitude)

  return (
    <Tooltip content={getFullTooltip()}>
      <span
        onClick={handleClick}
        class={[
          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-normal transition-all select-none',
          'bg-[var(--bg-card,#ffffff)] border border-[rgba(0,0,0,0.08)] text-[var(--text-main,#1f2937)]',
          hasCoords() && props.onClickMap
            ? 'cursor-pointer hover:border-[var(--brand)] hover:text-[var(--brand)] hover:bg-[var(--brand-10)] shadow-xs'
            : '',
          props.class || '',
        ]}
      >
        <span
          class={[
            'w-3.5 h-3.5 shrink-0',
            hasCoords()
              ? 'i-carbon-location-filled text-[var(--brand,#2563eb)]'
              : 'i-carbon-location text-[var(--text-muted,#9ca3af)]',
          ]}
        />
        <span class="truncate max-w-[140px]">{getDisplayText()}</span>
        <Show when={hasCoords() && props.onClickMap}>
          <span class="i-carbon-chevron-right w-3 h-3 opacity-40 shrink-0" />
        </Show>
      </span>
    </Tooltip>
  )
}
export default LocationBadge
