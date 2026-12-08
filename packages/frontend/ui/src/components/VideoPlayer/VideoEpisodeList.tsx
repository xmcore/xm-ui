/**
 * VideoEpisodeList.tsx — 通用剧集列表（序号 / 当前高亮 / 格式徽章）
 */

import { Component, Show, For, createEffect } from 'solid-js'
import { formatMediaFileName } from '@xmcore/utils'
import type { VideoEpisodeListData } from './VideoEpisodeTypes'

function safeEpisodeLabel(name?: string, path?: string): string {
  let raw = (name || '').trim() || (path || '').replace(/\\/g, '/').split('/').pop() || ''
  try {
    if (/%[0-9a-fA-F]{2}/.test(raw)) raw = decodeURIComponent(raw)
  } catch { /* ignore */ }
  if (raw.includes('/') || raw.includes('\\')) {
    raw = raw.replace(/\\/g, '/').split('/').pop() || raw
  }
  return formatMediaFileName(raw) || raw
}

export interface VideoEpisodeListProps {
  episodeList: VideoEpisodeListData
  onSelect: (path: string) => void
  /** 列表可见时自动滚到当前集 */
  autoScrollCurrent?: boolean
  class?: string
}

export const VideoEpisodeList: Component<VideoEpisodeListProps> = (props) => {
  let listRef: HTMLDivElement | undefined
  const episodes = () => props.episodeList?.episodes || []
  const norm = (p: string) => p.replace(/\\/g, '/').toLowerCase()
  const leaf = (p: string) => (p.replace(/\\/g, '/').split('/').pop() || p).toLowerCase()
  const currentPath = () => {
    const list = props.episodeList
    if (!list?.episodes?.length) return ''
    const hint = (list.currentPath || '').trim()
    if (hint) {
      const byFull = list.episodes.find((e) => norm(e.path) === norm(hint))
      if (byFull) return byFull.path
      const byLeaf = list.episodes.find((e) => leaf(e.path) === leaf(hint))
      if (byLeaf) return byLeaf.path
    }
    const idx = list.currentIndex
    if (idx >= 0 && idx < list.episodes.length) return list.episodes[idx].path
    return ''
  }

  /** 仅在列表容器内滚动，避免 scrollIntoView 撑开播放器外层布局 */
  const scrollCurrentInList = () => {
    const root = listRef
    if (!root) return
    const active = root.querySelector('[data-episode-current="1"]') as HTMLElement | null
    if (!active) return
    const itemTop = active.offsetTop
    const itemBottom = itemTop + active.offsetHeight
    const viewTop = root.scrollTop
    const viewBottom = viewTop + root.clientHeight
    if (itemTop < viewTop) root.scrollTop = itemTop
    else if (itemBottom > viewBottom) root.scrollTop = itemBottom - root.clientHeight
  }

  createEffect(
    () =>
      [props.autoScrollCurrent !== false, props.episodeList?.currentIndex, currentPath()] as const,
    ([auto]) => {
      if (!auto || !currentPath()) return
      const t = setTimeout(scrollCurrentInList, 80)
      return () => clearTimeout(t)
    },
  )

  return (
    <div
      ref={listRef}
      data-xm-episode-list=""
      class={`flex-1 min-h-0 max-h-full overflow-y-auto overflow-x-hidden overscroll-contain xm-scrollbar ${props.class || ''}`}
    >
      <For keyed={false} each={episodes()}>
        {(ep) => {
          const isCurrent = () => ep().path === currentPath()
          const idx = () => episodes().findIndex((e) => e.path === ep().path)
          const label = () => safeEpisodeLabel(ep().name, ep().path)
          return (
            <div
              data-episode-current={isCurrent() ? '1' : '0'}
              class={[
                'flex items-center gap-2 px-2.5 py-[7px] w-full box-border cursor-pointer transition-colors border-l-[3px] border-transparent select-none',
                {
                  'bg-[rgba(var(--brand-rgb),0.15)] border-l-[var(--brand)] text-[var(--brand)]': isCurrent(),
                  'text-[rgba(255,255,255,0.65)] hover:bg-[rgba(255,255,255,0.08)] hover:text-white': !isCurrent(),
                },
              ]}
              onClick={(e) => {
                e.stopPropagation()
                props.onSelect(ep().path)
              }}
              title={label()}
            >
              <div class="shrink-0 w-5 flex items-center justify-center">
                <Show
                  when={isCurrent()}
                  fallback={
                    <span class="text-[11px] text-[rgba(255,255,255,0.4)] font-mono w-[18px] text-center">
                      {String(Math.max(idx(), 0) + 1).padStart(2, '0')}
                    </span>
                  }
                >
                  <span class="i-carbon-play-filled-alt text-[var(--brand)] text-xs" />
                </Show>
              </div>
              <span
                class={[
                  'flex-1 min-w-0 text-xs truncate leading-snug',
                  { 'font-semibold text-[var(--brand)]': isCurrent(), 'text-[rgba(255,255,255,0.85)]': !isCurrent() },
                ]}
              >
                {label()}
              </span>
              <Show when={ep().extension}>
                <span class="text-[9px] font-mono uppercase text-[rgba(255,255,255,0.45)] bg-[rgba(255,255,255,0.06)] px-1 py-px rounded shrink-0">
                  {ep().extension}
                </span>
              </Show>
            </div>
          )
        }}
      </For>
    </div>
  )
}
