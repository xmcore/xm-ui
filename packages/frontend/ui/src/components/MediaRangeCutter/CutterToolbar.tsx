import type { Component } from 'solid-js';
import { Button } from '../../exports/components';
import { ZoomBar } from './ZoomBar';

export interface CutterToolbarProps {
  duration: number;
  totalDuration: number;
  zoom: number;
  minZoom?: number;
  maxZoom?: number;
  onAdjustStart: (delta: number) => void;
  onApplyPresetDuration: (duration: number) => void;
  onSelectAll: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFocusSelection: () => void;
}

export const CutterToolbar: Component<CutterToolbarProps> = (props) => {
  return (
    <div class="flex flex-col gap-2 pt-2 border-t border-gray-100 text-xs">
      {/* 第一排：起点微调 + 缩放控制药丸 */}
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="text-gray-400 text-[11px] whitespace-nowrap">起点微调:</span>
          <div class="flex items-center gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => props.onAdjustStart(-0.5)}
              class="h-6 px-1.5 py-0 text-[10px] font-mono border-gray-200 hover:bg-gray-100 text-gray-700"
              title="起点左移 0.5 秒"
            >
              -0.5s
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => props.onAdjustStart(0.5)}
              class="h-6 px-1.5 py-0 text-[10px] font-mono border-gray-200 hover:bg-gray-100 text-gray-700"
              title="起点右移 0.5 秒"
            >
              +0.5s
            </Button>
          </div>
        </div>

        <ZoomBar
          zoom={props.zoom}
          minZoom={props.minZoom ?? 1}
          maxZoom={props.maxZoom ?? 6}
          onZoomIn={props.onZoomIn}
          onZoomOut={props.onZoomOut}
          onResetZoom={props.onResetZoom}
          onFocusSelection={props.onFocusSelection}
        />
      </div>

      {/* 第二排：常用时长预设 + 淡入淡出保护说明 */}
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="text-gray-400 text-[11px] whitespace-nowrap">常用时长:</span>
          <div class="flex items-center gap-1">
            <Button
              size="sm"
              variant={props.duration === 15 ? 'primary' : 'outline'}
              onClick={() => props.onApplyPresetDuration(15)}
              class={[
                'h-6 px-2 py-0 text-[10px] font-mono border',
                props.duration === 15
                  ? 'bg-rose-600 border-rose-600 text-white font-bold'
                  : 'border-gray-200 hover:bg-gray-100 text-gray-700'
              ].join(' ')}
            >
              15s
            </Button>
            <Button
              size="sm"
              variant={props.duration === 20 ? 'primary' : 'outline'}
              onClick={() => props.onApplyPresetDuration(20)}
              class={[
                'h-6 px-2 py-0 text-[10px] font-mono border',
                props.duration === 20
                  ? 'bg-rose-600 border-rose-600 text-white font-bold'
                  : 'border-gray-200 hover:bg-gray-100 text-gray-700'
              ].join(' ')}
            >
              20s
            </Button>
            <Button
              size="sm"
              variant={props.duration === 30 ? 'primary' : 'outline'}
              onClick={() => props.onApplyPresetDuration(30)}
              class={[
                'h-6 px-2 py-0 text-[10px] font-mono border',
                props.duration === 30
                  ? 'bg-rose-600 border-rose-600 text-white font-bold'
                  : 'border-gray-200 hover:bg-gray-100 text-gray-700'
              ].join(' ')}
            >
              30s
            </Button>
            <Button
              size="sm"
              variant={props.duration >= props.totalDuration ? 'primary' : 'outline'}
              onClick={() => props.onSelectAll()}
              class={[
                'h-6 px-2 py-0 text-[10px] font-mono border',
                props.duration >= props.totalDuration
                  ? 'bg-rose-600 border-rose-600 text-white font-bold'
                  : 'border-gray-200 hover:bg-gray-100 text-gray-700'
              ].join(' ')}
              title="一键选择整首原声"
            >
              全曲
            </Button>
          </div>
        </div>

        <div class="flex items-center gap-1 text-[10px] text-gray-400 whitespace-nowrap">
          <span class="i-carbon-fade text-rose-500 shrink-0" />
          <span>0.5s淡入与1.0s淡出保护</span>
        </div>
      </div>
    </div>
  );
};
