/**
 * VideoSkipNotice.tsx — 片头片尾跳过可撤销提示
 *
 * 定位：右上角（避开右上外部打开/关闭、右下控制条、右侧剧集抽屉热区）。
 * 语义：识别过程零参与，但误判时可一键撤销——这是"全自动"必要的后悔药。
 */

import { Show } from 'solid-js';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import type { SkipNotice } from './useCreditsSkipPlayback';

export interface VideoSkipNoticeProps {
  notice: SkipNotice | null;
  onUndo: () => void;
  onDismiss: () => void;
}

function formatSeconds(sec: number): string {
  const total = Math.max(0, Math.round(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m <= 0) return `${s} 秒`;
  return `${m} 分 ${s.toString().padStart(2, '0')} 秒`;
}

export function VideoSkipNotice(props: VideoSkipNoticeProps) {
  const title = () => (props.notice?.kind === 'intro' ? '已智能跳过片头' : '已智能跳过片尾');

  return (
    <Show when={props.notice}>
      {(notice) => (
        <div
          class="absolute top-12 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2.5 px-3 py-2 rounded-lg
                 bg-[rgba(17,24,39,0.88)] border border-[rgba(255,255,255,0.14)]
                 shadow-[0_8px_24px_rgba(0,0,0,0.45)] select-none pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <span class="i-carbon-clean text-base text-[var(--brand,#e11d48)] shrink-0" />
          <div class="flex flex-col gap-0.5 min-w-0">
            <span class="text-xs font-semibold text-white whitespace-nowrap">{title()}</span>
            <span class="text-[11px] text-[rgba(255,255,255,0.62)] whitespace-nowrap">
              跳过 {formatSeconds(notice().seconds)}
            </span>
          </div>
          <Button
            size="sm"
            variant="ghost"
            class="!h-6 !px-2 !text-[11px] !font-medium !text-[var(--brand,#e11d48)] shrink-0"
            onClick={props.onUndo}
          >
            撤销
          </Button>
          <IconButton
            size="sm"
            icon="i-carbon-close"
            iconSize="w-3.5 h-3.5 text-xs"
            variant="ghost"
            tooltip="关闭提示"
            class="!text-[rgba(255,255,255,0.7)] hover:!text-white shrink-0"
            onClick={props.onDismiss}
          />
        </div>
      )}
    </Show>
  );
}
