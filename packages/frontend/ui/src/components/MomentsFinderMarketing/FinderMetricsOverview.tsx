/**
 * FinderMetricsOverview.tsx
 * 视频号精细运营大盘概览与核心指标看板
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import type { FinderSummaryMetrics, FinderMarketingConfig } from './types';

export interface FinderMetricsOverviewProps {
  metrics: FinderSummaryMetrics;
  config?: FinderMarketingConfig;
  class?: string;
  onOpenSettings?: () => void;
}

export function FinderMetricsOverview(props: FinderMetricsOverviewProps) {
  const dailyLimit = () => props.config?.daily_limit || 30;
  const todayProgress = () => {
    const limit = dailyLimit();
    if (limit <= 0) return 0;
    return Math.min(100, Math.round((props.metrics.today_actions / limit) * 100));
  };

  const likeRatio = () => {
    const total = props.metrics.total_actions;
    if (total <= 0) return 0;
    return Math.round((props.metrics.like_count / total) * 100);
  };

  const commentRatio = () => {
    const total = props.metrics.total_actions;
    if (total <= 0) return 0;
    return Math.round((props.metrics.comment_count / total) * 100);
  };

  const favoriteRatio = () => {
    const total = props.metrics.total_actions;
    if (total <= 0) return 0;
    return Math.round((props.metrics.favorite_count / total) * 100);
  };

  return (
    <div class={`select-none ${props.class || ''}`}>
      {/* 4 大核心指标卡栅格 */}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 卡片 1: 今日互动限额 */}
        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden group hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-gray-500 dark:text-gray-400">今日互动限额</span>
              <span
                class={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                  todayProgress() >= 100
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                }`}
              >
                {todayProgress() >= 100 ? '已熔断' : '安全运行中'}
              </span>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {props.metrics.today_actions}
              </span>
              <span class="text-xs text-gray-400">/ {dailyLimit()} 次上限</span>
            </div>
          </div>
          <div class="mt-3 space-y-1.5">
            <div class="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
              <div
                class={`h-full rounded-full transition-all duration-500 ${
                  todayProgress() >= 100 ? 'bg-rose-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${todayProgress()}%` }}
              />
            </div>
            <div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 pt-0.5">
              <span>消耗进度</span>
              <span>{todayProgress()}%</span>
            </div>
          </div>
        </div>

        {/* 卡片 2: 累计矩阵互动（内置动作分布三色比例条与图例融合） */}
        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden group hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-gray-500 dark:text-gray-400">累计矩阵互动</span>
              <div class="w-7 h-7 rounded-lg bg-[var(--brand-10)] flex items-center justify-center text-[var(--brand)]">
                <span class="i-carbon-flash text-base" />
              </div>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {props.metrics.total_actions}
              </span>
              <span class="text-xs text-gray-400">次有效动作</span>
            </div>
          </div>

          <div class="mt-3 space-y-1.5">
            {/* 动作分布三色比例条 */}
            <div
              class="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden flex"
              title={`点赞: ${props.metrics.like_count} (${likeRatio()}%), 评论: ${props.metrics.comment_count} (${commentRatio()}%), 收藏: ${props.metrics.favorite_count} (${favoriteRatio()}%)`}
            >
              <div style={{ width: `${likeRatio()}%` }} class="bg-rose-500 h-full transition-all" />
              <div style={{ width: `${commentRatio()}%` }} class="bg-[var(--brand)] h-full transition-all" />
              <div style={{ width: `${favoriteRatio()}%` }} class="bg-amber-500 h-full transition-all" />
            </div>

            {/* 融合呈现动作分布：点赞、高情商评论、星标收藏 */}
            <div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 pt-0.5">
              <span class="flex items-center gap-1" title={`点赞支持: ${props.metrics.like_count} 次`}>
                <span class="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                <span>赞 {props.metrics.like_count}</span>
              </span>
              <span class="flex items-center gap-1" title={`高情商评论: ${props.metrics.comment_count} 次`}>
                <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] shrink-0" />
                <span>评 {props.metrics.comment_count}</span>
              </span>
              <span class="flex items-center gap-1" title={`星标收藏: ${props.metrics.favorite_count} 次`}>
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>藏 {props.metrics.favorite_count}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 卡片 3: 渗透视频号博主 */}
        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden group hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-gray-500 dark:text-gray-400">渗透视频号博主</span>
              <div class="w-7 h-7 rounded-lg bg-purple-50 dark:bg-purple-950 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <span class="i-carbon-user-multiple text-base" />
              </div>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                {props.metrics.unique_creators}
              </span>
              <span class="text-xs text-gray-400">位独立创作者</span>
            </div>
          </div>
          <div class="mt-3 pt-2 text-[11px] text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1.5">
            <span class="i-carbon-network-4 text-[var(--brand)] shrink-0" />
            <span class="truncate">朋友圈传播链好友精准引流</span>
          </div>
        </div>

        {/* 卡片 4: 风控护航成功率 */}
        <div class="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm relative overflow-hidden group hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-gray-500 dark:text-gray-400">风控护航成功率</span>
              <div class="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <span class="i-carbon-security text-base" />
              </div>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span class="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
                {props.metrics.success_rate.toFixed(1)}%
              </span>
              <span class="text-xs text-gray-400">合规执行率</span>
            </div>
          </div>
          <div class="mt-3 pt-2 text-[11px] text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 flex items-center gap-1.5">
            <span class="i-carbon-checkmark-filled text-emerald-500 shrink-0" />
            <span class="truncate">毫秒级防封抖动与完播模拟</span>
          </div>
        </div>
      </div>
    </div>
  );
}
