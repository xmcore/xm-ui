import type { Component } from 'solid-js';
import { Button, SegmentedControl } from '../../exports/components';
import { formatTimestamp } from './helpers';

export interface CutterHeaderProps {
  start: number;
  duration: number;
  currentTime?: number;
  isPlaying?: boolean;
  format?: 'm4r' | 'mp3';
  onFormatChange?: (format: 'm4r' | 'mp3') => void;
  onTogglePlay?: () => void;
}

export const CutterHeader: Component<CutterHeaderProps> = (props) => {
  return (
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div class="flex items-center gap-1.5 flex-wrap min-w-0">
        <span class="w-2 h-2 rounded-full bg-[var(--brand,#e11d48)] animate-pulse shrink-0" />
        <span class="text-xs font-bold text-gray-800 whitespace-nowrap">截取区间</span>
        <span class="font-mono text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded whitespace-nowrap">
          {formatTimestamp(props.start)} ~ {formatTimestamp(props.start + props.duration)}
        </span>
        <span class="text-[11px] text-gray-400 whitespace-nowrap">
          (共 {props.duration.toFixed(1)} 秒)
        </span>
      </div>

      {/* 格式切换与试听按钮 */}
      <div class="flex items-center gap-2 shrink-0 self-start sm:self-auto">
        <SegmentedControl
          size="sm"
          value={props.format ?? 'm4r'}
          onChange={(val) => props.onFormatChange?.(val as 'm4r' | 'mp3')}
          options={[
            { value: 'm4r', label: 'iOS M4R' },
            { value: 'mp3', label: '安卓 MP3' },
          ]}
        />
        <Button
          size="sm"
          variant={props.isPlaying ? 'primary' : 'outline'}
          onClick={() => props.onTogglePlay?.()}
          class={[
            'text-xs cursor-pointer shrink-0',
            props.isPlaying
              ? 'bg-rose-600 border-rose-600 text-white font-bold'
              : 'text-[var(--brand,#e11d48)] border-rose-200 hover:bg-rose-50'
          ].join(' ')}
          title={props.isPlaying ? '暂停选区试听' : '循环试听截取区间'}
        >
          <span class={props.isPlaying ? 'i-carbon-pause mr-1' : 'i-carbon-play mr-1'} />
          <span>{props.isPlaying ? `暂停选区 (${formatTimestamp(props.currentTime ?? props.start)})` : '试听选区'}</span>
        </Button>
      </div>
    </div>
  );
};
