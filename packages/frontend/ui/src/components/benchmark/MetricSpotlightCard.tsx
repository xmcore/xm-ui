/**
 * MetricSpotlightCard — 高阶指标聚光灯卡片零件
 * 适用于引擎官网 KPI 矩阵、性能基准核心数字展示
 */
import { Show, type Component } from '@xmcore/qore';

export interface MetricSpotlightCardProps {
  /** 顶部微标说明 */
  label: string;
  /** 核心大号数值 */
  value: string;
  /** 数值后缀（如 ms / x / %） */
  unit?: string;
  /** 品牌高亮对比徽章（如 ↑ 53x / ↓ 73%） */
  badge?: string;
  /** 底部辅助说明 */
  caption?: string;
  /** UnoCSS 图标类名（如 i-carbon-flash） */
  icon?: string;
}

export const MetricSpotlightCard: Component<MetricSpotlightCardProps> = (props) => {
  return (
    <div class="group relative rounded-2xl bg-[#ffffff] border border-[var(--border)] p-5 transition-colors hover:border-[var(--brand)] flex flex-col justify-between gap-3">
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-medium text-[var(--text-secondary)] tracking-wide">
          {props.label}
        </span>
        <Show when={props.icon}>
          <span class="w-7 h-7 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <span class={`${props.icon} text-sm`} />
          </span>
        </Show>
      </div>

      <div class="flex items-baseline gap-1.5 flex-wrap">
        <span class="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)] font-mono">
          {props.value}
        </span>
        <Show when={props.unit}>
          <span class="text-xs font-semibold text-[var(--text-secondary)]">
            {props.unit}
          </span>
        </Show>
        <Show when={props.badge}>
          <span class="ml-auto px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)]">
            {props.badge}
          </span>
        </Show>
      </div>

      <Show when={props.caption}>
        <div class="text-[11px] text-[var(--text-muted)] leading-snug border-t border-[var(--border-subtle)] pt-2.5">
          {props.caption}
        </div>
      </Show>
    </div>
  );
};
