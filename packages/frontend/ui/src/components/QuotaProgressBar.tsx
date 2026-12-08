import { Component, Show, createMemo, type JSX } from 'solid-js';

export interface QuotaProgressBarProps {
  /** 指标名称 */
  label: string;
  /** 已使用值 */
  used: number;
  /** 上限总额 */
  total: number;
  /** 单位（如：分钟、台、MB） */
  unit?: string;
  /** 辅助说明 */
  hint?: string;
  /** 右侧操作区 */
  extra?: JSX.Element;
  /** 额外样式类 */
  class?: string;
}

/**
 * 通用配额与时长消耗进度条
 * 正常态绑定品牌主题色 var(--brand)，接近或超出上限时自动切换警示色。
 */
export const QuotaProgressBar: Component<QuotaProgressBarProps> = (props) => {
  const ratio = createMemo(() => {
    if (!props.total || props.total <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((props.used / props.total) * 100)));
  });

  const barStyle = createMemo(() => {
    const r = ratio();
    if (r >= 100) return { width: `${r}%`, backgroundColor: '#e11d48' };
    if (r >= 80) return { width: `${r}%`, backgroundColor: '#d97706' };
    return { width: `${r}%`, backgroundColor: 'var(--brand)' };
  });

  const unitLabel = () => props.unit ?? '';

  return (
    <div class={['space-y-1.5', props.class]}>
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="font-medium text-[#111827] truncate">{props.label}</span>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-[#4b5563] tabular-nums">
            {props.used}{unitLabel()} / {props.total}{unitLabel()} ({ratio()}%)
          </span>
          <Show when={props.extra}>{props.extra}</Show>
        </div>
      </div>
      <div class="w-full h-2 rounded-full bg-[#f3f4f6] overflow-hidden">
        <div
          class="h-full rounded-full transition-all duration-300"
          style={barStyle()}
        />
      </div>
      <Show when={props.hint}>
        <div class="text-[11px] text-[#6b7280]">{props.hint}</div>
      </Show>
    </div>
  );
};
