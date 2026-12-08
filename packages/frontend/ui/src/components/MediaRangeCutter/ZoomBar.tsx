import { type Component, Show } from 'solid-js';
import { Button } from '../../exports/components';

interface ZoomBarProps {
  zoom: number;
  minZoom?: number;
  maxZoom?: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFocusSelection?: () => void;
}

export const ZoomBar: Component<ZoomBarProps> = (props) => {
  const min = () => props.minZoom ?? 1;
  const max = () => props.maxZoom ?? 6;

  return (
    <div class="flex items-center gap-1 shrink-0 bg-gray-50 border border-gray-200 rounded-lg p-0.5 shadow-2xs">
      <span class="text-[10px] text-gray-500 font-medium px-1 whitespace-nowrap select-none">
        缩放:
      </span>

      {/* 缩小按钮 */}
      <Button
        size="sm"
        variant="ghost"
        disabled={props.zoom <= min()}
        onClick={props.onZoomOut}
        class="h-5 w-5 p-0 min-w-0 text-gray-600 hover:text-gray-900 hover:bg-white rounded"
        title="缩小音轨 (支持滚轮向下)"
      >
        <span class="i-carbon-subtract text-xs" />
      </Button>

      {/* 缩放数值药丸，点击一键复位 1.0x */}
      <Button
        size="sm"
        variant="ghost"
        onClick={props.onResetZoom}
        class={[
          'h-5 px-1.5 min-w-0 text-[10px] font-mono font-semibold rounded',
          props.zoom > 1
            ? 'text-rose-600 bg-rose-50 hover:bg-rose-100 font-bold'
            : 'text-gray-500 hover:bg-white'
        ].join(' ')}
        title="点击复位至 1.0x 原始视图"
      >
        {props.zoom.toFixed(1)}x
      </Button>

      {/* 放大按钮 */}
      <Button
        size="sm"
        variant="ghost"
        disabled={props.zoom >= max()}
        onClick={props.onZoomIn}
        class="h-5 w-5 p-0 min-w-0 text-gray-600 hover:text-gray-900 hover:bg-white rounded"
        title="放大音轨 (支持滚轮向上 / 双指捏合)"
      >
        <span class="i-carbon-add text-xs" />
      </Button>

      {/* 放大状态下提供「聚焦选区」快捷按钮 */}
      <Show when={props.zoom > 1 && props.onFocusSelection}>
        <Button
          size="sm"
          variant="ghost"
          onClick={props.onFocusSelection}
          class="h-5 px-1 text-[10px] text-rose-600 hover:bg-white rounded whitespace-nowrap ml-0.5"
          title="将当前选区滚动至视野中央"
        >
          <span class="i-carbon-center-to-fit text-xs mr-0.5" />
          <span>定位</span>
        </Button>
      </Show>
    </div>
  );
};
