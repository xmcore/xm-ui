/**
 * VideoEpisodeDrawer.tsx — 右侧 hover 剧集抽屉（某内部产品 成熟交互沉淀）
 * 收起时仅中部小三角热区可触发；展开后才铺满右侧，绝不挡右上角关闭
 */

import { Component, Show, createSignal, onCleanup } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useMobile } from '@xmcore/utils'
import { KeepAlive } from '../Tabs'
import { Button } from '../Button'
import { VideoEpisodeList } from './VideoEpisodeList'
import type { VideoEpisodeListData } from './VideoEpisodeTypes'

export interface VideoEpisodeDrawerExtraTab {
  key: string
  label: string
  icon?: string
  children: () => JSX.Element
}

export interface VideoEpisodeDrawerProps {
  episodeList: VideoEpisodeListData
  onSelect: (path: string) => void
  /** 指示器跟随控制条显隐；默认 true */
  indicatorVisible?: boolean
  onIndicatorMouseEnter?: () => void
  onIndicatorMouseLeave?: () => void
  /** hover 展开/收起时回调（供宿主隐藏右上角外部打开/关闭，避免重叠） */
  onExpandChange?: (expanded: boolean) => void
  /** 可选第二 Tab（如 某内部产品 收藏） */
  extraTab?: VideoEpisodeDrawerExtraTab
  class?: string
}

export const VideoEpisodeDrawer: Component<VideoEpisodeDrawerProps> = (props) => {
  const isMobile = useMobile()
  const [tab, setTab] = createSignal<'episodes' | string>('episodes')
  const [expanded, setExpanded] = createSignal(false)
  const count = () => props.episodeList?.episodes?.length || 0
  let leaveTimer: ReturnType<typeof setTimeout> | undefined

  const openDrawer = () => {
    if (leaveTimer) {
      clearTimeout(leaveTimer)
      leaveTimer = undefined
    }
    if (!expanded()) {
      setExpanded(true)
      props.onExpandChange?.(true)
    }
    props.onIndicatorMouseEnter?.()
  }

  const scheduleClose = () => {
    if (isMobile()) return
    if (leaveTimer) clearTimeout(leaveTimer)
    leaveTimer = setTimeout(() => {
      setExpanded(false)
      props.onExpandChange?.(false)
      props.onIndicatorMouseLeave?.()
      leaveTimer = undefined
    }, 120)
  }

  const closeDrawer = () => {
    if (leaveTimer) clearTimeout(leaveTimer)
    setExpanded(false)
    props.onExpandChange?.(false)
    props.onIndicatorMouseLeave?.()
  }

  const toggleDrawer = (e: MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
    if (expanded()) closeDrawer()
    else openDrawer()
  }

  onCleanup(() => {
    if (leaveTimer) clearTimeout(leaveTimer)
  })

  return (
    <div
      data-xm-episode-drawer=""
      class={[
        'absolute inset-y-0 right-0 z-[55] h-full max-h-full overflow-visible pointer-events-none',
        props.class || '',
      ]}
    >
      {/* 收起热区：仅竖向居中小块，不占右上/右下 */}
      <Show when={!expanded()}>
        <div
          class="group/episode-handle absolute right-0 top-1/2 -translate-y-1/2 z-[2] w-11 h-[52px] pointer-events-auto"
          onMouseEnter={() => {
            if (!isMobile()) openDrawer()
          }}
          onClick={toggleDrawer}
          title="播放列表与收藏"
        >
          <div
            class={[
              'absolute inset-0 flex items-center justify-end pr-0.5 pointer-events-none',
              'text-white transition-opacity duration-150',
              {
                'opacity-100': props.indicatorVisible !== false,
                'opacity-45': props.indicatorVisible === false,
              },
            ]}
          >
            <span
              class={[
                'sidebar-indicator-icon flex items-center justify-center',
                'text-[rgba(255,255,255,0.82)]',
                'group-hover/episode-handle:-translate-x-0.5 group-hover/episode-handle:scale-110 group-hover/episode-handle:text-white',
                'transition-[transform,color] duration-200',
              ]}
            >
              <span class="i-carbon-chevron-left text-base drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]" />
            </span>
          </div>
        </div>
      </Show>

      {/* 展开面板：铺满右侧；移动端点击抽屉外透明遮罩自动关闭 */}
      <Show when={expanded()}>
        <Show when={isMobile()}>
          <div
            class="fixed inset-0 z-[2] pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation()
              closeDrawer()
            }}
          />
        </Show>
        <div
          class={[
            'absolute inset-y-0 right-0 z-[3] w-[min(240px,78vw)] max-h-full pointer-events-auto',
            'flex flex-col min-h-0 overflow-hidden',
            'bg-[rgba(0,0,0,0.72)] border-l border-[rgba(255,255,255,0.12)]',
          ]}
          onMouseEnter={() => {
            if (!isMobile()) openDrawer()
          }}
          onMouseLeave={scheduleClose}
          onClick={(e) => e.stopPropagation()}
        >
          <div class="flex items-center p-2 border-b border-[rgba(255,255,255,0.1)] bg-[rgba(0,0,0,0.4)] shrink-0 gap-2">
            <div class="flex items-center gap-1.5 flex-1 min-w-0 bg-[rgba(255,255,255,0.06)] p-0.5 rounded-lg border border-[rgba(255,255,255,0.06)]">
              <Button
                size="sm"
                variant={tab() === 'episodes' ? 'primary' : 'ghost'}
                class={`flex-1 !justify-center !gap-1.5 !py-1.5 !text-xs ${tab() === 'episodes' ? '' : '!text-[rgba(255,255,255,0.72)] hover:!text-white !bg-transparent hover:!bg-[rgba(255,255,255,0.08)]'}`}
                onClick={() => setTab('episodes')}
              >
                <span class="i-carbon-list text-sm" />
                <span>列表</span>
                <Show when={count() > 0}>
                  <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-[rgba(255,255,255,0.2)] font-mono leading-none">
                    {count()}
                  </span>
                </Show>
              </Button>
              <Show when={props.extraTab}>
                {(extra) => (
                  <Button
                    size="sm"
                    variant={tab() === extra().key ? 'primary' : 'ghost'}
                    class={`flex-1 !justify-center !gap-1.5 !py-1.5 !text-xs ${tab() === extra().key ? '' : '!text-[rgba(255,255,255,0.72)] hover:!text-white !bg-transparent hover:!bg-[rgba(255,255,255,0.08)]'}`}
                    onClick={() => setTab(extra().key)}
                  >
                    <span class={`${extra().icon || 'i-carbon-favorite'} text-sm`} />
                    <span>{extra().label}</span>
                  </Button>
                )}
              </Show>
            </div>
          </div>

          <div class="flex-1 min-h-0 max-h-full overflow-hidden flex flex-col w-full">
            <KeepAlive
              activeKey={tab()}
              class="flex-1 min-h-0 h-full max-h-full overflow-hidden flex flex-col"
              items={[
                {
                  key: 'episodes',
                  children: () => (
                    <VideoEpisodeList
                      episodeList={props.episodeList}
                      onSelect={props.onSelect}
                      autoScrollCurrent={tab() === 'episodes'}
                    />
                  ),
                },
                ...(props.extraTab
                  ? [
                      {
                        key: props.extraTab.key,
                        children: props.extraTab.children,
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </div>
      </Show>
    </div>
  )
}
