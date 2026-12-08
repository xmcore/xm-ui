import { createSignal, createMemo, onSettled, For, Dynamic, type Component } from '../../utils/solidCompat';
import { VinylDisc } from '../NowPlaying/VinylDisc';
import { useArtistOrbitMath } from './useArtistOrbitMath';
import './artist-stats-chart.css'

export interface ArtistStatsChartProps {
  tracks: any[]
  mode?: 'artist' | 'track_frequency'
  filterArtist?: string | null
  onFilterChange?: (artistName: string | null) => void
  currentPlayingArtist?: string | null
  currentPlayingTrackId?: string | null
  currentPlayingTrackTitle?: string | null
  isPlaying?: boolean
  onPlayTrack?: (track: any, trackList: any[]) => void
  onTogglePlay?: () => void
  artistCovers?: Map<string, string>
  class?: string
  VinylDiscComponent?: Component<any>
  getFallbackCoverUrl?: (track: any) => string
}

export function ArtistStatsChart(props: ArtistStatsChartProps) {
  let containerRef: HTMLDivElement | undefined
  const [containerWidth, setContainerWidth] = createSignal(320)
  const [containerHeight, setContainerHeight] = createSignal(160)
  const safeTracks = createMemo(() => Array.isArray(props.tracks) ? props.tracks : [])

  const {
    curvePathD,
    orbitNodes,
    handlePointerDown,
    handleWheel,
    getDragDist,
  } = useArtistOrbitMath({
    safeTracks,
    containerWidth,
    containerHeight,
    mode: () => props.mode,
  })

  onSettled(() => {
    if (containerRef) {
      const rect = containerRef.getBoundingClientRect()
      if (rect.width > 0) setContainerWidth(rect.width)
      if (rect.height > 0) setContainerHeight(rect.height)

      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width > 0) setContainerWidth(entry.contentRect.width)
          if (entry.contentRect.height > 0) setContainerHeight(entry.contentRect.height)
        }
      })
      observer.observe(containerRef)

      const onWheelCapture = (e: WheelEvent) => {
        e.preventDefault()
        e.stopPropagation()
        handleWheel(e)
      }
      const onPointerDownCapture = (e: PointerEvent) => {
        handlePointerDown(e)
      }

      containerRef.addEventListener('wheel', onWheelCapture, { passive: false, capture: true })
      containerRef.addEventListener('pointerdown', onPointerDownCapture, { capture: true })

      return () => {
        observer.disconnect()
        if (containerRef) {
          containerRef.removeEventListener('wheel', onWheelCapture, { capture: true } as any)
          containerRef.removeEventListener('pointerdown', onPointerDownCapture, { capture: true } as any)
        }
      }
    }
  })

  const handleNodeClick = (e: MouseEvent, node: any) => {
    e.stopPropagation()
    if (getDragDist() > 6) return
    if (props.mode === 'track_frequency') {
      if (props.onPlayTrack && node.sampleTrack) {
        props.onPlayTrack(node.sampleTrack, props.tracks)
      }
    } else {
      if (props.onFilterChange) {
        props.onFilterChange(props.filterArtist === node.name ? null : node.name)
      }
    }
  }

  return (
    <div 
      ref={containerRef}
      class={`vinyl-constellation-container ${props.class || ''}`}
      onPointerDown={handlePointerDown}
      onWheel={handleWheel}
    >
      <svg width="100%" height="100%" class="absolute inset-0 pointer-events-none z-0 overflow-visible">
        <defs>
          <linearGradient id="constellation-laser-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#00e5ff" stop-opacity="0.15" />
            <stop offset="25%" stop-color="#00e5ff" stop-opacity="0.8" />
            <stop offset="50%" stop-color="#3b82f6" stop-opacity="0.95" />
            <stop offset="75%" stop-color="#a78bfa" stop-opacity="0.8" />
            <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.15" />
          </linearGradient>
        </defs>

        <path d={curvePathD()} class="orbit-ellipse-bg" />
        <path d={curvePathD()} class="orbit-connect-line" />

        <For each={orbitNodes()} keyed={false}>
          {(node) => (
            <circle
              cx={node().x}
              cy={node().y}
              r={props.filterArtist === node().name ? 3.5 : 2}
              fill={props.filterArtist === node().name ? '#00e5ff' : 'rgba(0, 229, 255, 0.4)'}
              class="orbit-line-node-dot"
            />
          )}
        </For>
      </svg>

      <For each={orbitNodes()} keyed={false}>
        {(node) => {
          const isPlayingThis = createMemo(() => {
            if (!props.isPlaying) return false
            const cur = node()
            if (props.mode === 'track_frequency') {
              return (props.currentPlayingTrackId && (props.currentPlayingTrackId === cur.sampleTrack?.id || props.currentPlayingTrackId === cur.id)) ||
                (props.currentPlayingTrackTitle && props.currentPlayingTrackTitle === cur.name)
            }
            return props.currentPlayingArtist === cur.name
          })

          const isActive = createMemo(() => props.filterArtist === node().name || isPlayingThis());
          // 悬停高亮改由 CSS :hover 完成，禁止 mouseenter 写 Signal（鼠移过星座会打满主线程）
          const showTag = createMemo(() => {
            const cur = node();
            return cur.isCenter || cur.isFront || isActive();
          });

          const nodeScale = createMemo(() => {
            const cur = node();
            if (isActive()) return cur.scale * 1.30
            return cur.scale
          });

          return (
            <div
              class={`orbit-node ${node().isCenter ? 'orbit-node-center' : ''} ${isActive() ? 'orbit-node-active' : ''}`}
              style={{
                transform: `translate3d(${node().x.toFixed(1)}px, ${node().y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${nodeScale().toFixed(2)})`,
                'z-index': isActive() ? 50 : node().zIndex,
                opacity: node().opacity,
                cursor: props.mode === 'track_frequency' ? 'pointer' : undefined
              }}
              onClick={(e) => handleNodeClick(e, node())}
              title={props.mode === 'track_frequency' ? `${node().name}${node().subText ? ` - ${node().subText}` : ''} (已播放 ${node().count} 次)` : `${node().name} (${node().count} 首曲目)`}
            >
              <div class="orbit-disc-roll-wrapper" style={{ transform: `rotate(${node().rollAngle.toFixed(1)}deg)` }}>
                <Dynamic
                  component={props.VinylDiscComponent || VinylDisc}
                  track={node().sampleTrack}
                  fallbackCoverUrl={props.getFallbackCoverUrl ? props.getFallbackCoverUrl(node().sampleTrack) : undefined}
                  isPlaying={isPlayingThis()}
                  size={node().discSize}
                  interactive={true}
                  active={isActive()}
                />
              </div>

              <span class={`orbit-artist-tag ${showTag() ? '' : 'orbit-artist-tag-hidden'}`}>
                <span class="orbit-artist-name">{node().name}</span>
                <span class="orbit-artist-count">· {node().count}{node().unit || '首'}</span>
              </span>
            </div>
          )
        }}
      </For>
    </div>
  )
}
