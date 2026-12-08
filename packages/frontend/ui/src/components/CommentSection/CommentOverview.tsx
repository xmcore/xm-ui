import { For, Show } from 'solid-js'
import { Rate } from '../Rate'
import type { RatingStatsData } from './types'

export interface CommentOverviewProps {
  stats: RatingStatsData | null
  loading?: boolean
}

export function CommentOverview(props: CommentOverviewProps) {
  const total = () => props.stats?.total_reviews || 0
  const avg = () => (props.stats?.average_rating || 0).toFixed(1)

  const stars = () => {
    const counts = props.stats?.star_counts || {
      star_5: 0,
      star_4: 0,
      star_3: 0,
      star_2: 0,
      star_1: 0,
    }
    const t = Math.max(total(), 1)
    return [
      { star: 5, count: counts.star_5, pct: Math.round((counts.star_5 / t) * 100) },
      { star: 4, count: counts.star_4, pct: Math.round((counts.star_4 / t) * 100) },
      { star: 3, count: counts.star_3, pct: Math.round((counts.star_3 / t) * 100) },
      { star: 2, count: counts.star_2, pct: Math.round((counts.star_2 / t) * 100) },
      { star: 1, count: counts.star_1, pct: Math.round((counts.star_1 / t) * 100) },
    ]
  }

  return (
    <div class="bg-white border border-[#e5e7eb] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center gap-8">
      {/* 左侧大分值展示 */}
      <div class="flex flex-col items-center justify-center min-w-[160px] text-center">
        <div class="text-4xl font-extrabold text-[#111827] tracking-tight leading-none mb-2">
          {avg()}
        </div>
        <div class="mb-1.5">
          <Rate value={props.stats?.average_rating || 0} disabled allowHalf />
        </div>
        <div class="text-xs text-[#6b7280]">
          基于 {total()} 条真实用户评价
        </div>
      </div>

      {/* 中间分割线 */}
      <div class="hidden md:block w-px h-24 bg-[#e5e7eb]" />

      {/* 右侧星级占比条 */}
      <div class="flex-1 w-full flex flex-col gap-2">
        <For keyed={false} each={stars()}>
          {(item) => (
            <div class="flex items-center gap-3 text-xs">
              <span class="w-8 text-[#4b5563] text-right shrink-0 font-medium">
                {item().star} 星
              </span>
              <div class="flex-1 h-2 bg-[#f3f4f6] rounded-full overflow-hidden">
                <div
                  class="h-full bg-[var(--brand,#8b5cf6)] rounded-full transition-all duration-500"
                  style={{ width: `${item().pct}%` }}
                />
              </div>
              <span class="w-10 text-[#9ca3af] text-right shrink-0">
                {item().count}
              </span>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
