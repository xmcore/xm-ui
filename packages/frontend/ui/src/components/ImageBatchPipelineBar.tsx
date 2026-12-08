import { Component, Show } from 'solid-js';
import { Button } from './Button';
import { Card } from './Card';
import { Checkbox } from './Checkbox';
import { Input } from './Input';
import { Progress } from './Progress';
import { RangeSlider } from './RangeSlider';
import { Select } from './Select';
import { Tag } from './Tag';

export interface ImageBatchPipelineSpec {
  targetFormat: 'png' | 'jpeg' | 'webp' | 'bmp';
  quality: number;
  maxWidth?: number;
  grayscale: boolean;
}

export interface ImageBatchPipelineBarProps {
  spec: ImageBatchPipelineSpec;
  onChange: (next: ImageBatchPipelineSpec) => void;
  totalCount: number;
  doneCount?: number;
  running?: boolean;
  onStart?: () => void;
  onClear?: () => void;
  class?: string;
}

export const ImageBatchPipelineBar: Component<ImageBatchPipelineBarProps> = (props) => {
  const pct = () => {
    if (!props.totalCount) return 0;
    return Math.min(100, Math.round(((props.doneCount || 0) / props.totalCount) * 100));
  };

  return (
    <Card class={['p-4 bg-white border border-[rgba(226,232,240,0.8)] rounded-xl space-y-4', props.class || ''].join(' ')}>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="i-carbon-flow text-[var(--brand)]" />
          <span class="text-sm font-semibold text-slate-800">批量图像管线配置</span>
          <Tag type="brand" variant="outline">{props.totalCount} 张待处理</Tag>
        </div>
        <div class="flex items-center gap-2">
          <Show when={props.totalCount > 0 && !!props.onClear}>
            <Button
              size="sm"
              variant="ghost"
              confirmTitle="确定清空当前待处理图片队列吗？"
              confirmOkVariant="danger"
              onConfirm={() => props.onClear?.()}
            >
              清空队列
            </Button>
          </Show>
          <Button
            size="sm"
            variant="primary"
            loading={props.running}
            disabled={props.totalCount === 0}
            onClick={() => props.onStart?.()}
          >
            <span class="i-carbon-play-filled-alt mr-1" />开始批处理
          </Button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div class="space-y-1">
          <span class="text-xs font-medium text-slate-700">目标格式</span>
          <Select
            size="sm"
            value={props.spec.targetFormat}
            onChange={(val) => props.onChange({ ...props.spec, targetFormat: val as ImageBatchPipelineSpec['targetFormat'] })}
            options={[
              { label: 'WebP（高压缩）', value: 'webp' },
              { label: 'PNG（无损透明）', value: 'png' },
              { label: 'JPEG（通用相片）', value: 'jpeg' },
              { label: 'BMP（位图）', value: 'bmp' },
            ]}
          />
        </div>

        <div class="space-y-1">
          <span class="text-xs font-medium text-slate-700">最大宽度（px，留空不限）</span>
          <Input
            size="sm"
            value={props.spec.maxWidth ? String(props.spec.maxWidth) : ''}
            onInput={(v) => {
              const n = parseInt(v, 10);
              props.onChange({ ...props.spec, maxWidth: Number.isFinite(n) && n > 0 ? n : undefined });
            }}
            placeholder="例如 1920"
            pasteable={false}
          />
        </div>

        <div class="space-y-1">
          <span class="text-xs font-medium text-slate-700">输出画质（{props.spec.quality}%）</span>
          <RangeSlider
            min={10}
            max={100}
            value={props.spec.quality}
            onChange={(v) => props.onChange({ ...props.spec, quality: Number(v) })}
          />
        </div>

        <div class="pb-1">
          <Checkbox
            checked={props.spec.grayscale}
            onChange={(v) => props.onChange({ ...props.spec, grayscale: v })}
            label="转换为黑白灰度"
          />
        </div>
      </div>

      <Show when={props.running || (props.doneCount || 0) > 0}>
        <Progress percent={pct()} size="sm" status={pct() === 100 ? 'success' : 'normal'} showInfo={true} />
      </Show>
    </Card>
  );
};
