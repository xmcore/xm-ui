import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { SegmentedControl } from '../SegmentedControl';
import { Select } from '../Select';
import { Switch } from '../Switch';
import {
  buildPresetLayout,
  type DualCameraAspectRatio,
  type DualCameraFrameShape,
  type DualCameraLayoutConfig,
  type DualCameraLayoutMode,
} from './types';

export interface CameraLayoutToolbarProps {
  layout: DualCameraLayoutConfig;
  onChange: (next: DualCameraLayoutConfig) => void;
  gestureEnabled?: boolean;
  onGestureToggle?: (enabled: boolean) => void;
  onSavePreset?: () => void;
  class?: string;
}

const MODE_OPTIONS = [
  { value: 'pip', label: '画中画' },
  { value: 'split-v', label: '左右分屏' },
  { value: 'split-h', label: '上下分屏' },
  { value: 'diagonal', label: '斜切双屏' },
  { value: 'free', label: '自由拖拽' },
];

const ASPECT_OPTIONS = [
  { value: '9:16', label: '9:16 竖屏' },
  { value: '3:4', label: '3:4 人像' },
  { value: '16:9', label: '16:9 横屏' },
  { value: '1:1', label: '1:1 方形' },
];

const SHAPE_OPTIONS = [
  { value: 'rounded', label: '圆角矩形' },
  { value: 'circle', label: '圆形气泡' },
  { value: 'pill', label: '胶囊视窗' },
  { value: 'rect', label: '直角平铺' },
];

export function CameraLayoutToolbar(props: CameraLayoutToolbarProps) {
  const handleModeChange = (mode: string) => {
    const next = buildPresetLayout(
      mode as DualCameraLayoutMode,
      props.layout.aspectRatio,
      props.layout.swapped,
    );
    props.onChange(next);
  };

  const handleAspectChange = (aspect: string) => {
    props.onChange({
      ...props.layout,
      aspectRatio: aspect as DualCameraAspectRatio,
    });
  };

  const handleShapeChange = (shape: string) => {
    props.onChange({
      ...props.layout,
      secondary: {
        ...props.layout.secondary,
        shape: shape as DualCameraFrameShape,
      },
    });
  };

  const handleSwap = () => {
    props.onChange({
      ...props.layout,
      swapped: !props.layout.swapped,
    });
  };

  const toggleSecondaryMirror = () => {
    props.onChange({
      ...props.layout,
      secondary: {
        ...props.layout.secondary,
        mirror: !props.layout.secondary.mirror,
      },
    });
  };

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3', props.class]}>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          size="sm"
          dense
          options={MODE_OPTIONS}
          value={props.layout.mode}
          onChange={handleModeChange}
        />
        <div class="flex items-center gap-1.5">
          <Button size="sm" variant="ghost" onClick={handleSwap}>
            <i class="i-carbon-arrows-horizontal mr-1" />
            主副互换
          </Button>
          <IconButton
            size="sm"
            variant={props.layout.secondary.mirror ? 'brand-soft' : 'ghost'}
            icon="i-carbon-reflection"
            title="副画面镜像翻转"
            onClick={toggleSecondaryMirror}
          />
          {props.onSavePreset && (
            <Button size="sm" variant="primary" onClick={props.onSavePreset}>
              <i class="i-carbon-save mr-1" />
              保存布局
            </Button>
          )}
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center pt-1 border-t border-gray-100">
        <Select
          size="sm"
          searchable={false}
          prefixIcon="i-carbon-aspect-ratio"
          options={ASPECT_OPTIONS}
          value={props.layout.aspectRatio}
          onChange={handleAspectChange}
          placeholder="画布比例"
        />
        <Select
          size="sm"
          searchable={false}
          prefixIcon="i-carbon-crop"
          options={SHAPE_OPTIONS}
          value={props.layout.secondary.shape}
          onChange={handleShapeChange}
          placeholder="副窗形状"
        />
        {props.onGestureToggle && (
          <div class="flex items-center justify-between px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
            <span class="text-xs text-gray-700 flex items-center gap-1.5">
              <i class="i-carbon-touch-1 text-[var(--brand)]" />
              隔空手势快门
            </span>
            <Switch
              size="sm"
              checked={Boolean(props.gestureEnabled)}
              onChange={props.onGestureToggle}
            />
          </div>
        )}
      </div>
    </div>
  );
}
