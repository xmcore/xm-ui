/**
 * BenchmarkBarItem — 前后对比双轨进度条零件
 * 直观呈现“优化前 vs 优化后”的耗时或体积量级差异
 */
import { Show, type Component } from '@xmcore/qore';

export interface BenchmarkBarItemProps {
  /** 对比项标题（如 target: packages/frontend/ui/src） */
  title: string;
  /** 维度标签（如 编译耗时 / 产物体积） */
  dimension: string;
  /** 优化前数值（用于计算比例） */
  beforeValue: number;
  /** 优化后数值 */
  afterValue: number;
  /** 优化前展示文本（如 49,277 ms） */
  beforeLabel: string;
  /** 优化后展示文本（如 920 ms） */
  afterLabel: string;
  /** 提升徽章文案（如 ↑ 53x / ↓ 73%） */
  deltaBadge?: string;
}

export const BenchmarkBarItem: Component<BenchmarkBarItemProps> = (props) => {
  const afterPercent = () => {
    if (props.beforeValue <= 0) return 0;
    const raw = (props.afterValue / props.beforeValue) * 100;
    return Math.max(2.5, Math.min(100, Number(raw.toFixed(1))));
  };

  return (
    <div class="p-4 rounded-xl bg-[#f9fafb] border border-[var(--border)] flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-xs font-mono font-bold text-[var(--text-primary)] truncate">
            {props.title}
          </span>
          <span class="px-1.5 py-0.5 rounded bg-[#ffffff] border border-[var(--border)] text-[10px] font-medium text-[var(--text-secondary)]">
            {props.dimension}
          </span>
        </div>
        <Show when={props.deltaBadge}>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[var(--brand)] text-white">
            {props.deltaBadge}
          </span>
        </Show>
      </div>

      {/* 优化前轨道 */}
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>优化前（逐文件调用）</span>
          <span class="font-mono font-medium">{props.beforeLabel}</span>
        </div>
        <div class="h-2 w-full rounded-full bg-[rgba(15,23,42,0.08)] overflow-hidden">
          <div class="h-full w-full rounded-full bg-[rgba(15,23,42,0.22)]" />
        </div>
      </div>

      {/* 优化后轨道 */}
      <div class="flex flex-col gap-1">
        <div class="flex items-center justify-between text-[11px]">
          <span class="font-semibold text-[var(--brand)]">优化后（单进程批量 + 去重）</span>
          <span class="font-mono font-bold text-[var(--brand)]">{props.afterLabel}</span>
        </div>
        <div class="h-2 w-full rounded-full bg-[var(--brand-10)] overflow-hidden">
          <div
            class="h-full rounded-full bg-[var(--brand)] transition-all"
            style={{ width: `${afterPercent()}%` }}
          />
        </div>
      </div>
    </div>
  );
};
