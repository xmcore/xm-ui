/**
 * FinderReportTable.tsx
 * 视频号精细运营互动明细台账与商业化数据报表
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import { For, Show } from '../../utils/solidCompat';
import { Button } from '../Button';
import { Input } from '../Input';
import type { FinderActionRecord } from './types';

export interface FinderReportTableProps {
  records: FinderActionRecord[];
  total: number;
  page: number;
  pageSize: number;
  loading?: boolean;
  actionFilter?: string;
  keyword?: string;
  onPageChange?: (page: number) => void;
  onActionFilterChange?: (action: string) => void;
  onSearchChange?: (kw: string) => void;
  onRefresh?: () => void;
  class?: string;
}

export function FinderReportTable(props: FinderReportTableProps) {
  const totalPages = () => Math.max(1, Math.ceil(props.total / (props.pageSize || 20)));

  const formatTs = (ts: number) => {
    if (!ts) return '-';
    const d = new Date(ts * 1000);
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
    return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  };

  const getActionBadge = (type: string) => {
    switch (type) {
      case 'like':
        return { label: '点赞支持', cls: 'bg-rose-50 text-rose-600 dark:bg-rose-950 dark:text-rose-400 border-rose-200 dark:border-rose-900' };
      case 'comment':
        return { label: '高情商评论', cls: 'bg-emerald-50 text-[var(--brand)] dark:bg-emerald-950 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900' };
      case 'favorite':
        return { label: '星标收藏', cls: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 border-amber-200 dark:border-amber-900' };
      default:
        return { label: type || '其他', cls: 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border-gray-200 dark:border-gray-700' };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return { label: '成功生效', cls: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950' };
      case 'skipped':
        return { label: '风控避让', cls: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950' };
      default:
        return { label: '异常中断', cls: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950' };
    }
  };

  return (
    <div class={`rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden select-none ${props.class || ''}`}>
      {/* 顶部搜索与过滤工具栏 */}
      <div class="p-3.5 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg text-xs">
          {(['all', 'like', 'comment', 'favorite'] as const).map((act) => (
            <button
              type="button"
              onClick={() => props.onActionFilterChange?.(act)}
              class={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer border-none ${
                (props.actionFilter || 'all') === act
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-xs'
                  : 'bg-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {act === 'all' ? '全部行为' : act === 'like' ? '点赞' : act === 'comment' ? '评论' : '收藏'}
            </button>
          ))}
        </div>

        <div class="flex items-center gap-2 w-full sm:w-auto">
          <div class="flex-1 sm:w-64">
            <Input
              prefixIcon="i-carbon-search"
              placeholder="搜索博主昵称 / 文案 / 好友..."
              value={props.keyword || ''}
              onInput={(val: string) => props.onSearchChange?.(val)}
              clearable
            />
          </div>

          <Show when={props.onRefresh}>
            <Button
              variant="secondary"
              size="sm"
              icon="i-carbon-renew"
              onClick={props.onRefresh}
              title="刷新台账"
            />
          </Show>
        </div>
      </div>

      {/* 报表主体表格 */}
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-850 text-gray-500 dark:text-gray-400 font-medium">
              <th class="py-2.5 px-3.5">传播链好友</th>
              <th class="py-2.5 px-3.5">视频号博主</th>
              <th class="py-2.5 px-3.5">视频摘要与编码</th>
              <th class="py-2.5 px-3.5">矩阵行为 / 语料</th>
              <th class="py-2.5 px-3.5">完播时长</th>
              <th class="py-2.5 px-3.5">执行状态</th>
              <th class="py-2.5 px-3.5 text-right">时间</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-200">
            <Show when={props.records.length > 0} fallback={
              <tr>
                <td colspan="7" class="py-12 text-center text-gray-400 dark:text-gray-500">
                  <div class="flex flex-col items-center justify-center gap-2">
                    <span class="i-carbon-document-blank text-3xl text-gray-300 dark:text-gray-600" />
                    <span>暂无视频号互动台账记录</span>
                  </div>
                </td>
              </tr>
            }>
              <For keyed={false} each={props.records}>
                {(record) => {
                  const badge = getActionBadge(record().action_type);
                  const st = getStatusBadge(record().status);
                  return (
                    <tr class="hover:bg-gray-50 dark:hover:bg-gray-850 transition-colors">
                      {/* 好友 */}
                      <td class="py-3 px-3.5">
                        <div class="font-medium text-gray-900 dark:text-white max-w-[100px] truncate" title={record().friend_nickname}>
                          {record().friend_nickname || '未知好友'}
                        </div>
                        <div class="text-[10px] text-gray-400 font-mono max-w-[100px] truncate">
                          {record().friend_wxid || '-'}
                        </div>
                      </td>

                      {/* 博主 */}
                      <td class="py-3 px-3.5">
                        <div class="flex items-center gap-2">
                          <Show when={record().finder_avatar} fallback={
                            <div class="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 flex items-center justify-center text-[10px] font-bold">
                              {(record().finder_nickname || 'V')[0]}
                            </div>
                          }>
                            <img src={record().finder_avatar} alt="" class="w-6 h-6 rounded-full object-cover border border-gray-200 dark:border-gray-700" />
                          </Show>
                          <div>
                            <div class="font-semibold text-gray-900 dark:text-white max-w-[120px] truncate" title={record().finder_nickname}>
                              {record().finder_nickname || '匿名博主'}
                            </div>
                            <div class="text-[10px] text-gray-400 max-w-[120px] truncate font-mono">
                              @{record().finder_username || '-'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 视频文案与 OID */}
                      <td class="py-3 px-3.5 max-w-[180px]">
                        <p class="truncate text-gray-800 dark:text-gray-200" title={record().video_desc}>
                          {record().video_desc || '（无文案标题）'}
                        </p>
                        <div class="text-[10px] text-gray-400 font-mono truncate" title={record().finder_object_id}>
                          OID: {record().finder_oid_b64 || record().finder_object_id}
                        </div>
                      </td>

                      {/* 动作与评论语料 */}
                      <td class="py-3 px-3.5">
                        <span class={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium border ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <Show when={record().comment_text}>
                          <p class="mt-1 text-[11px] text-gray-600 dark:text-gray-300 max-w-[180px] truncate italic" title={record().comment_text}>
                            “{record().comment_text}”
                          </p>
                        </Show>
                      </td>

                      {/* 完播时长 */}
                      <td class="py-3 px-3.5 text-gray-500 font-mono">
                        {record().duration_watched > 0 ? `${record().duration_watched}s` : '即时'}
                      </td>

                      {/* 状态 */}
                      <td class="py-3 px-3.5">
                        <span class={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${st.cls}`}>
                          {st.label}
                        </span>
                        <Show when={record().error_msg}>
                          <p class="text-[10px] text-rose-500 truncate max-w-[100px]" title={record().error_msg}>
                            {record().error_msg}
                          </p>
                        </Show>
                      </td>

                      {/* 时间 */}
                      <td class="py-3 px-3.5 text-right font-mono text-[11px] text-gray-400 whitespace-nowrap">
                        {formatTs(record().created_at)}
                      </td>
                    </tr>
                  );
                }}
              </For>
            </Show>
          </tbody>
        </table>
      </div>

      {/* 底部轻量分页器 */}
      <div class="p-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>
          共 <b class="text-gray-900 dark:text-white">{props.total}</b> 条记录 (第 {props.page} / {totalPages()} 页)
        </span>
        <div class="flex items-center gap-2">
          <Button
            variant="secondary"
            size="xs"
            disabled={props.page <= 1}
            onClick={() => props.onPageChange?.(props.page - 1)}
          >
            上一页
          </Button>
          <Button
            variant="secondary"
            size="xs"
            disabled={props.page >= totalPages()}
            onClick={() => props.onPageChange?.(props.page + 1)}
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  );
}
