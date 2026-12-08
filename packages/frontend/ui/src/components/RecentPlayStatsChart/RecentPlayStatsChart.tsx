import { createEffect, createSignal, createMemo, untrack, Show, For, Dynamic, type Component, createTrackedEffect } from '../../utils/solidCompat';
import { VinylDisc as DefaultVinylDisc } from '../NowPlaying/VinylDisc';
import { useRecentPodiumMath } from './useRecentPodiumMath';
import './recent-play-stats-chart.css'

export interface RecentPlayStatsChartProps {
  tracks: any[]
  currentTrackId?: string | null
  isPlaying?: boolean
  onPlayTrack?: (track: any, trackList: any[]) => void
  onTogglePlay?: () => void
  VinylDiscComponent?: Component<any>
}

interface ItemData {
  id: string
  title: string
  subtitle: string
  badgeText: string
  count: number
  track: any
}

export function RecentPlayStatsChart(props: RecentPlayStatsChartProps) {
  const [sortedItems, setSortedItems] = createSignal<ItemData[]>([])

  const safeTracks = createMemo(() => (Array.isArray(props.tracks) ? props.tracks : []))

  let lastTracksLen = 0
  createTrackedEffect(() => {
    const list = safeTracks()
    if (list.length !== lastTracksLen || untrack(() => sortedItems().length) === 0) {
      lastTracksLen = list.length
      const unique = Array.from(new Map(list.map((t) => [t.id, t])).values())
      let counts: Record<string, number> = {}
      try {
        counts = JSON.parse(localStorage.getItem('xm_music_play_counts') || '{}')
      } catch (e) {}

      let hasData = false
      const raw = unique.map((t) => {
        const cnt = t.playCount ?? counts[t.id] ?? 0
        if (cnt > 0) hasData = true
        return { track: t, count: cnt, playedAt: t.playedAt || 0 }
      })

      if (!hasData) {
        raw
          .sort((a, b) => b.playedAt - a.playedAt)
          .forEach((item, index) => {
            if (item.playedAt > 0) item.count = Math.max(1, 10 - index)
          })
      }

      const items: ItemData[] = raw
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count || b.playedAt - a.playedAt)
        .slice(0, 10)
        .map((item, index) => ({
          id: item.track.id,
          title: item.track.title || '未知曲目',
          subtitle: item.track.artist || '未知歌手',
          badgeText:
            index === 0
              ? `TOP 1 (${item.count}次)`
              : index === 1
              ? `TOP 2 (${item.count}次)`
              : index === 2
              ? `TOP 3 (${item.count}次)`
              : `NO.${index + 1} (${item.count}次)`,
          count: item.count,
          track: item.track,
        }))

      setSortedItems(items)
    }
  })

  const itemWidth = 90
  const itemGap = 20

  const {
    setScrollContainerRef,
    setDiscRef,
    paddingVal,
    setScrollLeft,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    getItemScale,
    activeIndex,
    svgPath,
    totalWidth,
  } = useRecentPodiumMath({
    sortedItems,
    itemWidth,
    itemGap,
  })

  const handleItemClick = (item: ItemData) => {
    if (props.currentTrackId === item.track.id && props.onTogglePlay) {
      props.onTogglePlay()
    } else if (props.onPlayTrack) {
      props.onPlayTrack(item.track, safeTracks())
    }
  }

  const Disc = () => props.VinylDiscComponent || DefaultVinylDisc

  return (
    <div class="recent-podium-container">
      <div
        ref={(el) => setScrollContainerRef(el)}
        class="recent-scroll-wrap"
        onScroll={(e) => setScrollLeft((e.currentTarget as HTMLDivElement).scrollLeft)}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div
          style={{
            display: 'flex',
            'align-items': 'center',
            gap: `${itemGap}px`,
            'padding-left': `${paddingVal()}px`,
            'padding-right': `${paddingVal()}px`,
            'box-sizing': 'content-box',
            height: '168px',
            position: 'relative',
          }}
        >
          <Show when={sortedItems().length > 0}>
            <svg
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${totalWidth()}px`,
                height: '168px',
                'pointer-events': 'none',
                'z-index': 0,
                overflow: 'visible',
              }}
            >
              <defs>
                <linearGradient id="podium-laser-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.5" />
                  <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.5" />
                </linearGradient>
                <filter id="podium-laser-feather" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="1.0" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path d={svgPath()} class="podium-flow-line-bg" />
              <path
                d={svgPath()}
                class="podium-flow-line-laser"
                stroke-linecap="round"
                style={{ opacity: 0.5, 'stroke-width': '2.2px', filter: 'blur(1.5px)' }}
              />
              <path
                d={svgPath()}
                class="podium-flow-line-laser"
                stroke-linecap="round"
                filter="url(#podium-laser-feather)"
                style={{ opacity: 0.75, 'stroke-width': '1.8px' }}
              />
            </svg>
          </Show>

          <For keyed={false} each={sortedItems()}>
            {(item, index) => {
              const scale = createMemo(() => getItemScale(index));
              const isActive = createMemo(() => index === activeIndex() || (props.isPlaying && props.currentTrackId === item().track.id));
              const isPlayingThis = createMemo(() => !!props.isPlaying && props.currentTrackId === item().track.id);
              const row = () => item();
              return (
                <div
                  class="podium-item"
                  style={{
                    transform: `scale(${scale()})`,
                    opacity: isActive() ? 1 : 0.65,
                    width: `${itemWidth}px`,
                    'z-index': isActive() ? 20 : 10 - Math.min(8, Math.abs(index - activeIndex())),
                  }}
                  onClick={() => handleItemClick(row())}
                >
                  <div
                    class={`podium-badge ${
                      index === 0
                        ? 'podium-badge-1st'
                        : index === 1
                        ? 'podium-badge-2nd'
                        : index === 2
                        ? 'podium-badge-3rd'
                        : 'podium-badge-other'
                    }`}
                  >
                    {row().badgeText}
                  </div>

                  <div
                    ref={(el) => setDiscRef(el, index)}
                    class="podium-ring-wrap"
                    style={{
                      width: '54px',
                      height: '54px',
                      display: 'inline-flex',
                      'align-items': 'center',
                      'justify-content': 'center',
                    }}
                  >
                    <Dynamic
                      component={Disc()}
                      track={row().track}
                      isPlaying={isPlayingThis()}
                      size={54}
                      interactive={true}
                      active={isActive()}
                    />
                  </div>

                  <span class="podium-track-title" title={row().title}>
                    {row().title}
                  </span>
                  <span class="podium-track-artist" title={row().subtitle}>
                    {row().subtitle}
                  </span>
                </div>
              )
            }}
          </For>
        </div>
      </div>
    </div>
  )
}
