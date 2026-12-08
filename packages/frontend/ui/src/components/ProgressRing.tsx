/**
 * ProgressRing.tsx — 全端通用高精度环形进度条微组件
 * 
 * 既支持表格状态列、操作按钮、角标等独立微型圆环（16px~32px），
 * 又支持黑胶唱片、头像等主体元素的外围同心流光环绕（通过 gap & children 包装）。
 * 遵循 300 行死锁红线、全生态单一浅白主题与零假数据规范。
 */
import { omit, merge, createMemo, Show, type JSX } from '../utils/solidCompat';

export type ProgressRingStatus = 'normal' | 'active' | 'success' | 'failed' | 'pending';

export interface ProgressRingProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 进度值 (0 - 100) */
  value?: number;
  /** 圆环主体尺寸（像素数值），默认 24 */
  size?: number | string;
  /** 描边粗细，未传时根据 size 自适应 (微型 1.8px, 中等 2.2px) */
  strokeWidth?: number;
  /** 状态：normal | active(下载中) | success(完成) | failed(失败) | pending(排队) */
  status?: ProgressRingStatus;
  /** 轨道背景颜色（可选） */
  trackColor?: string;
  /** 进度前景高亮颜色（可选） */
  strokeColor?: string;
  /** 外扩间距（用于环绕在 children 外部时的间距，默认 0） */
  gap?: number;
  /** 是否在圆心展示微型图标（如成功对勾、失败叹号），仅在独立微型模式下生效 */
  showInner?: boolean;
  /** 环形旋转动画（如排队时微转动），默认 pending 状态开启 */
  animated?: boolean;
  /** 子元素（如黑胶唱片主体或自定义居中内容） */
  children?: JSX.Element;
  /** 悬浮文字提示 */
  title?: string;
}

export function ProgressRing(props: ProgressRingProps) {
  const merged = merge(
    {
      value: 0,
      size: 24,
      status: 'normal' as ProgressRingStatus,
      gap: 0,
      showInner: false,
    },
    props,
  );

  const others = omit(merged, 'value', 'size', 'strokeWidth', 'status', 'trackColor', 'strokeColor', 'gap', 'showInner', 'animated', 'children', 'class', 'style', 'title');

  const numericSize = createMemo(() => {
    if (typeof merged.size === 'number') return merged.size;
    if (typeof merged.size === 'string') {
      const parsed = parseFloat(merged.size);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 24;
  });

  const isMini = () => numericSize() <= 32;

  const strokeWidth = () => {
    if (merged.strokeWidth !== undefined) return merged.strokeWidth;
    if (isMini()) return 1.8;
    if (numericSize() >= 160) return 2.6;
    return 2.0;
  };

  const progressValue = () => Math.min(100, Math.max(0, merged.value ?? 0));

  // 轨道颜色推导
  const defaultTrackColor = () => {
    if (merged.trackColor) return merged.trackColor;
    if (merged.status === 'failed') return 'rgba(244, 63, 94, 0.15)';
    if (merged.status === 'success') return 'rgba(16, 185, 129, 0.15)';
    if (merged.status === 'active') return 'rgba(var(--brand-rgb, 99, 102, 241), 0.15)';
    return 'rgba(0, 0, 0, 0.08)';
  };

  // 前景描边颜色推导
  const defaultStrokeColor = () => {
    if (merged.strokeColor) return merged.strokeColor;
    if (merged.status === 'failed') return 'rgba(244, 63, 94, 0.85)';
    if (merged.status === 'success') return 'rgba(16, 185, 129, 0.85)';
    if (merged.status === 'active') return 'rgba(var(--brand-rgb, 99, 102, 241), 0.85)';
    return 'var(--brand, #4f46e5)';
  };

  // 几何计算：区分普通独立圆环 vs 带 gap 的外扩环绕圆环
  const isHalo = () => (merged.gap ?? 0) > 0;
  const radius = () => {
    if (isHalo()) {
      return numericSize() / 2 + (merged.gap ?? 0) + strokeWidth() / 2;
    }
    return (numericSize() - strokeWidth()) / 2;
  };

  const boxDimension = () => {
    if (isHalo()) {
      return Math.ceil((radius() + strokeWidth()) * 2 + 4);
    }
    return numericSize();
  };

  const center = () => boxDimension() / 2;
  const circumference = () => 2 * Math.PI * radius();
  const dashoffset = () => {
    if (merged.status === 'pending') {
      return circumference() * 0.75; // 待处理时留 25% 缺口展示旋转微弧
    }
    return circumference() - (circumference() * progressValue()) / 100;
  };

  const isSpinning = () => merged.animated || merged.status === 'pending';

  return (
    <div
      class={`xm-progress-ring relative inline-flex items-center justify-center shrink-0 select-none ${
        isHalo() ? 'overflow-visible' : ''
      } ${merged.class || ''}`}
      style={{
        width: `${numericSize()}px`,
        height: `${numericSize()}px`,
        ...(typeof merged.style === 'object' ? merged.style : {}),
      }}
      title={merged.title}
      {...others}
    >
      {/* 1. 主体中心内容（若有 children，居中完整渲染） */}
      <Show when={merged.children}>
        <div class="w-full h-full flex items-center justify-center relative overflow-visible">
          {merged.children}
        </div>
      </Show>

      {/* 2. SVG 环形进度绘制层 */}
      <div
        class={`pointer-events-none flex items-center justify-center ${
          isHalo() ? 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible z-10' : 'w-full h-full'
        }`}
        style={{
          width: `${boxDimension()}px`,
          height: `${boxDimension()}px`,
        }}
      >
        <svg
          class={`w-full h-full pointer-events-none overflow-visible ${isSpinning() ? 'animate-spin' : ''}`}
          viewBox={`0 0 ${boxDimension()} ${boxDimension()}`}
        >
          {/* 底层背景轨道 */}
          <circle
            cx={center()}
            cy={center()}
            r={radius()}
            fill="none"
            stroke={defaultTrackColor()}
            stroke-width={strokeWidth()}
          />

          {/* 前景动态进度圈 */}
          <circle
            cx={center()}
            cy={center()}
            r={radius()}
            fill="none"
            stroke={defaultStrokeColor()}
            stroke-width={strokeWidth()}
            stroke-linecap="round"
            stroke-dasharray={circumference()}
            stroke-dashoffset={dashoffset()}
            class={isSpinning() ? '' : 'transition-all duration-300 ease-out -rotate-90 origin-center'}
          />
        </svg>
      </div>

      {/* 3. 独立微型模式下的中心状态微图标 */}
      <Show when={!merged.children && merged.showInner}>
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <Show when={merged.status === 'success'}>
            <span class="i-carbon-checkmark text-[11px] font-bold text-emerald-600" />
          </Show>
          <Show when={merged.status === 'failed'}>
            <span class="i-carbon-warning-filled text-[11px] text-rose-500" />
          </Show>
        </div>
      </Show>
    </div>
  );
}

export default ProgressRing;
