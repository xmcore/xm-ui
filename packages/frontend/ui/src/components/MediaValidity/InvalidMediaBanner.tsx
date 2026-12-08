/// InvalidMediaBanner — 全生态统一的失效媒体记录提示与一键清理横幅
import { Show } from 'solid-js';
import { Button } from '../Button';

export interface InvalidMediaBannerProps {
  /** 失效记录数量（<= 0 时不渲染） */
  count: number;
  /** 是否正在检测 */
  checking?: boolean;
  /** 当前是否处于仅查看失效记录筛选态 */
  showingInvalidOnly?: boolean;
  /** 切换仅看失效记录 */
  onToggleFilterInvalid?: () => void;
  /** 手动重新检测 */
  onRecheck?: () => void;
  /** 确认一键清理回调 */
  onCleanup: () => void;
  /** 记录名词，默认「记录」（如「播放记录」「收藏」） */
  itemLabel?: string;
  class?: string;
}

export function InvalidMediaBanner(props: InvalidMediaBannerProps) {
  const label = () => props.itemLabel || '记录';

  return (
    <Show when={props.count > 0}>
      <div
        class={[
          'flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-amber-50 border-b border-[rgba(253,230,138,0.8)] text-xs text-amber-900 shrink-0',
          props.class || '',
        ].filter(Boolean).join(' ')}
      >
        <div class="flex items-center gap-2 min-w-0">
          <span class="i-carbon-warning-alt text-sm text-amber-600 shrink-0" />
          <span class="truncate">
            检测到 <strong class="font-semibold text-amber-950">{props.count}</strong> 条{label()}的源文件已不存在（可能已被删除或移动）
          </span>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <Show when={props.onToggleFilterInvalid}>
            <Button
              size="sm"
              variant={props.showingInvalidOnly ? 'primary' : 'outline'}
              onClick={() => props.onToggleFilterInvalid?.()}
            >
              {props.showingInvalidOnly ? '显示全部' : '查看失效'}
            </Button>
          </Show>
          <Show when={props.onRecheck}>
            <Button
              size="sm"
              variant="ghost"
              loading={props.checking}
              icon="i-carbon-renew"
              onClick={() => props.onRecheck?.()}
            >
              重新检测
            </Button>
          </Show>
          <Button
            size="sm"
            variant="danger"
            icon="i-carbon-clean"
            confirmTitle={`确定清理全部 ${props.count} 条失效${label()}？`}
            confirmDescription={`将从当前列表中移除 ${props.count} 条源文件已不存在的${label()}，不会影响磁盘上其他正常文件。`}
            confirmOkText="确认清理"
            confirmCancelText="取消"
            confirmOkVariant="danger"
            onConfirm={props.onCleanup}
          >
            一键清理
          </Button>
        </div>
      </div>
    </Show>
  );
}

export default InvalidMediaBanner;
