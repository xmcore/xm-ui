/**
 * VideoCardDetachSlot — 给 `<VideoCard>` 接上唱片同源的长按拖到桌面（桌面为小窗视频）。
 * 依赖产品已调用 `installVinylDesktopDetach()`，未安装时透明透传。
 */
import { Show, createEffect, type JSX } from '../../utils/solidCompat'
import { useVinylDetach } from '../NowPlaying/useVinylDetach'
import type { VinylDetachPayload } from '../NowPlaying/vinylDetach'
import { VideoCardDetachGhost } from './VideoCardDetachGhost'
import './video-card-detach.css'

export interface VideoCardDetachSlotProps {
  appearance: () => Omit<VinylDetachPayload, 'actions'>
  enabled?: boolean
  onClick?: () => void
  onDblClick?: () => void
  recallOnItemChange?: boolean
  class?: string
  style?: JSX.CSSProperties
  children: JSX.Element
}

export function VideoCardDetachSlot(props: VideoCardDetachSlotProps) {
  let wrapperRef: HTMLDivElement | undefined
  let innerRef: HTMLDivElement | undefined

  const forward = (type: 'click' | 'dblclick') =>
    innerRef?.firstElementChild?.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }))

  const detach = useVinylDetach({
    enabled: () => props.enabled !== false,
    getElement: () => wrapperRef,
    actions: () => [],
    onClick: () => (props.onClick ? props.onClick() : forward('click')),
    onDblClick: () => (props.onDblClick ? props.onDblClick() : forward('dblclick')),
    getAppearance: () => props.appearance(),
  })

  let lastId: string | undefined
  let awaySinceId: string | undefined
  createEffect(
    () => ({ id: props.appearance().id, ph: detach.showPlaceholder(), away: detach.away() }),
    ({ id, ph, away }) => {
      if (away) {
        if (awaySinceId === undefined && id) awaySinceId = id
      } else {
        awaySinceId = undefined
      }
      const changed = lastId !== undefined && id !== lastId
      lastId = id
      if (changed && away && props.recallOnItemChange === true) {
        if (awaySinceId && id !== awaySinceId) return
        detach.recall()
      }
    },
  )

  const lifted = () => detach.state() === 'armed' || detach.state() === 'pending'

  return (
    <div
      ref={wrapperRef}
      onPointerDown={detach.onPointerDown}
      class={[
        'video-card-detach-slot w-full h-full',
        detach.enabled() ? 'no-drag' : '',
        lifted() ? 'is-detach-armed' : '',
        props.class,
      ]}
      style={{
        ...props.style,
        translate: detach.state() === 'pending' ? `${detach.offset().x}px ${detach.offset().y}px` : undefined,
      }}
    >
      <Show when={detach.showPlaceholder()}>
        <VideoCardDetachGhost onRecall={detach.recall} />
      </Show>
      <div ref={innerRef} class="w-full h-full" style={{ visibility: detach.showPlaceholder() ? 'hidden' : undefined }}>
        {props.children}
      </div>
    </div>
  )
}