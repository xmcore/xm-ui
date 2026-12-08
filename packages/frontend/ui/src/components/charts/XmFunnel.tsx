import { createMemo, For } from '../../utils/solidCompat';
export interface XmFunnelProps {
  data: any[];
  valueField: string;
  nameField: string;
  colors?: string[];
  width?: number;
  height?: number;
  class?: string;
}

export function XmFunnel(props: XmFunnelProps) {
  const width = () => props.width ?? 320;
  const height = () => props.height ?? 260;
  const colors = () => props.colors || [
    'var(--brand, #0284c7)',
    'color-mix(in srgb, var(--brand, #0284c7) 88%, #0f172a)',
    'color-mix(in srgb, var(--brand, #0284c7) 84%, #ffffff)',
    'color-mix(in srgb, var(--brand, #0284c7) 72%, #ffffff)',
    'color-mix(in srgb, var(--brand, #0284c7) 60%, #ffffff)',
    'color-mix(in srgb, var(--brand, #0284c7) 50%, #ffffff)',
  ];

  const data = () => props.data || [];
  const count = () => data().length;

  const funnelItems = createMemo(() => {
    const d = data();
    const n = count();
    if (n === 0) return [];

    // 寻找最大值作为顶宽基准
    const values = d.map(item => Number(item[props.valueField] || 0));
    const maxValue = Math.max(...values, 1);

    const W = width();
    const H = height();
    const gap = 6; // 梯形层之间的间距
    const stepHeight = (H - gap * (n - 1)) / n;

    // 绘图核心边距留白，最大宽度为画布宽度的 80%
    const maxW = W * 0.8;
    const cx = W / 2;

    return d.map((item, idx) => {
      const val = Number(item[props.valueField] || 0);
      const ratio = Math.max(val / maxValue, 0.28);
      
      // 当前梯形的顶部宽度（如果是第一层，占最宽）
      const topWidth = ratio * maxW;
      
      // 当前梯形的底部宽度：如果有下一层，则为下一层的顶部宽度；如果是最后一层，收窄为顶部宽度的 35%
      let bottomWidth = 0;
      if (idx < n - 1) {
        const nextVal = Number(d[idx + 1][props.valueField] || 0);
        bottomWidth = (nextVal / maxValue) * maxW;
      } else {
        bottomWidth = topWidth * 0.35;
      }

      // 计算梯形四个顶点的 Y 坐标
      const yTop = idx * (stepHeight + gap);
      const yBottom = yTop + stepHeight;

      // 顶点字符串
      const points = [
        `${cx - topWidth / 2},${yTop}`,
        `${cx + topWidth / 2},${yTop}`,
        `${cx + bottomWidth / 2},${yBottom}`,
        `${cx - bottomWidth / 2},${yBottom}`
      ].join(' ');

      // 计算相对于最大值的转化百分比
      const percent = ((val / maxValue) * 100).toFixed(0) + '%';

      return {
        points,
        color: colors()[idx % colors().length],
        name: item[props.nameField],
        value: val,
        percent,
        yText: yTop + stepHeight / 2 + 4,
        cx
      };
    });
  });

  return (
    <div class={`relative inline-block ${props.class || ''}`} style={{ width: `${width()}px`, height: `${height()}px` }}>
      <svg width={width()} height={height()} class="overflow-visible select-none">
        <For each={funnelItems()} keyed={false}>
          {(item) => {
            return (
              <g class="group">
                {/* 漏斗梯形块（实色填充 + 品牌色阶梯，避免 fill-opacity 冲突导致低层级发白） */}
                <polygon
                  points={item().points}
                  fill={item().color}
                  fill-opacity="1"
                  class="transition-transform duration-200 hover:scale-[1.02] cursor-pointer"
                  style={{ 'transform-origin': `${item().cx}px center` }}
                />
                {/* 层级名称和转化数值标签 */}
                <text
                  x={item().cx}
                  y={item().yText}
                  fill="#FFFFFF"
                  font-size="13px"
                  font-weight="bold"
                  text-anchor="middle"
                  style={{ 'text-shadow': '0 1px 2px rgba(15, 23, 42, 0.45)' }}
                  class="pointer-events-none"
                >
                  {item().name}: {item().value} ({item().percent})
                </text>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}
