import { createMemo } from '../../utils/solidCompat';
import { CHART_BRAND_PRIMARY } from './brandPalette';
export interface XmGaugeProps {
  value: number;
  min?: number;
  max?: number;
  title?: string;
  unit?: string;
  color?: string;
  width?: number;
  height?: number;
  class?: string;
}

export function XmGauge(props: XmGaugeProps) {
  const value = () => props.value;
  const min = () => props.min ?? 0;
  const max = () => props.max ?? 100;
  const title = () => props.title || '利用率';
  const unit = () => props.unit || '%';
  const color = () => props.color || CHART_BRAND_PRIMARY;
  const width = () => props.width ?? 220;
  const height = () => props.height ?? 200;

  // 极坐标转换坐标辅助函数
  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  // 生成圆弧 path 字符串
  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, r, endAngle);
    const end = polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      'M', start.x, start.y,
      'A', r, r, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
  };

  // 仪表盘参数（固定起始角度 -120度 到 120度，对应底盘大半圆，总长240度）
  const startAngle = -120;
  const endAngle = 120;

  const cx = () => width() / 2;
  const cy = () => height() / 2 + 10;
  const radius = () => Math.min(width(), height()) * 0.38;

  // 背景环路径 (固定240度)
  const bgPath = createMemo(() => {
    return describeArc(cx(), cy(), radius(), startAngle, endAngle);
  });

  // 进度高亮环路径
  const activePath = createMemo(() => {
    const range = max() - min();
    const pct = range > 0 ? (value() - min()) / range : 0;
    const boundedPct = Math.max(0, Math.min(1, pct));
    const currentEndAngle = startAngle + boundedPct * (endAngle - startAngle);
    return describeArc(cx(), cy(), radius(), startAngle, currentEndAngle);
  });

  // 指针的角度
  const pointerRotation = createMemo(() => {
    const range = max() - min();
    const pct = range > 0 ? (value() - min()) / range : 0;
    const boundedPct = Math.max(0, Math.min(1, pct));
    // startAngle 为 -120，代表从 -120度 偏转到 120度
    return startAngle + boundedPct * (endAngle - startAngle);
  });

  return (
    <div class={`relative inline-block ${props.class || ''}`} style={{ width: `${width()}px`, height: `${height()}px` }}>
      <svg width={width()} height={height()} class="overflow-visible select-none">
        {/* 背景底弧 */}
        <path
          d={bgPath()}
          fill="none"
          stroke="var(--border, rgba(0, 0, 0, 0.08))"
          stroke-width={10}
          stroke-linecap="round"
        />

        {/* 高亮进度弧 */}
        <path
          d={activePath()}
          fill="none"
          stroke={color()}
          stroke-width={10}
          stroke-linecap="round"
          class="transition-all duration-300"
        />

        {/* 指针 */}
        <g 
          transform={`translate(${cx()}, ${cy()}) rotate(${pointerRotation()})`} 
          class="transition-all duration-300 ease-out"
        >
          {/* 指针针头 */}
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={-radius() + 5}
            stroke="#1e293b"
            stroke-width={3}
            stroke-linecap="round"
          />
          {/* 指针轴承中心小圆 */}
          <circle
            cx={0}
            cy={0}
            r={6}
            fill="#1e293b"
            stroke="#ffffff"
            stroke-width={2}
          />
        </g>

        {/* 中间文字 */}
        <text
          x={cx()}
          y={cy() + radius() * 0.45}
          fill="var(--text, #1e293b)"
          font-size="24px"
          font-weight="bold"
          text-anchor="middle"
          class="font-sans"
        >
          {value()}
          <tspan font-size="12px" font-weight="normal" fill="var(--text-secondary, #64748b)">{unit()}</tspan>
        </text>

        {/* 标题 */}
        <text
          x={cx()}
          y={cy() + radius() * 0.85}
          fill="var(--text-secondary, #64748b)"
          font-size="11px"
          text-anchor="middle"
          class="font-medium"
        >
          {title()}
        </text>
      </svg>
    </div>
  );
}
