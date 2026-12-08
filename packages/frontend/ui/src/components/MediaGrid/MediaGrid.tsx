/**
 * MediaGrid — 全局通用高密度影视卡片网格零件
 * 纯数据驱动，内置通用 MediaCard 与骨架屏，统一全平台网格布局
 * ≤ 300 行规范
 */
import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { MediaGridProps } from './types'
import { MediaCard } from '../MediaCard'
import styles from './MediaGrid.module.css'

export function MediaGrid(props: MediaGridProps): JSX.Element {
  const minW = () => props.minItemWidth ?? 155
  const gapVal = () => (typeof props.gap === 'number' ? `${props.gap}px` : props.gap || '16px')

  const gridStyle = (): JSX.CSSProperties => {
    const s: JSX.CSSProperties = { ...(props.style || {}) }
    s['--grid-min-w'] = `${minW()}px`
    s['--grid-gap'] = gapVal()
    if (props.columns) {
      s['grid-template-columns'] = `repeat(${props.columns}, minmax(0, 1fr))`
    }
    return s
  }

  const skeletonList = () => Array.from({ length: props.skeletonCount ?? 12 })

  return (
    <div
      class={[styles.grid, props.class].filter(Boolean).join(' ')}
      style={gridStyle()}
    >
      <For keyed={false} each={props.items}>
        {(item, index) => (
          <Show
            when={props.renderItem}
            fallback={
              <MediaCard
                item={item()}
                onClick={props.onItemClick}
                onHover={props.onItemHover}
              />
            }
          >
            {props.renderItem!(item, index)}
          </Show>
        )}
      </For>

      <Show when={props.loading}>
        <For keyed={false} each={skeletonList()}>
          {() => (
            <div class={styles.skeletonItem}>
              <div class={styles.skeletonShimmer} />
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}
