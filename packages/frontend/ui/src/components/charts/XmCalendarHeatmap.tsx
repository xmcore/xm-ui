import { createMemo, For } from '../../utils/solidCompat';
export interface XmCalendarHeatmapProps {
  data: { date: string; value: number }[];
  startDate?: string;
  endDate?: string;
  colors?: string[];
  class?: string;
  cellSize?: number;
  cellGap?: number;
}

export function XmCalendarHeatmap(props: XmCalendarHeatmapProps) {
  const cellSize = () => props.cellSize ?? 10;
  const cellGap = () => props.cellGap ?? 2;
  const colors = () => props.colors || [
    'var(--border, rgba(0,0,0,0.06))', // L0
    'rgba(var(--brand-rgb), 0.22)',    // L1
    'rgba(var(--brand-rgb), 0.48)',    // L2
    'rgba(var(--brand-rgb), 0.75)',    // L3
    'var(--brand)'                     // L4
  ];

  // 日期解析与网格分布计算
  const gridDays = createMemo(() => {
    const rawData = props.data || [];
    const valMap = new Map<string, number>();
    let maxVal = 0;
    rawData.forEach(item => {
      valMap.set(item.date, item.value);
      if (item.value > maxVal) maxVal = item.value;
    });

    // 计算起止日期
    let start: Date;
    let end: Date;

    if (props.startDate) {
      start = new Date(props.startDate);
    } else if (rawData.length > 0) {
      const dates = rawData.map(item => new Date(item.date).getTime());
      start = new Date(Math.min(...dates));
    } else {
      // 默认过去一整年
      start = new Date();
      start.setFullYear(start.getFullYear() - 1);
    }

    if (props.endDate) {
      end = new Date(props.endDate);
    } else if (rawData.length > 0) {
      const dates = rawData.map(item => new Date(item.date).getTime());
      end = new Date(Math.max(...dates));
    } else {
      end = new Date();
    }

    // 将开始日期回退到当周的第一天（周日，即getDay() === 0）
    const alignedStart = new Date(start);
    alignedStart.setDate(alignedStart.getDate() - alignedStart.getDay());

    const result = [];
    const current = new Date(alignedStart);

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0];
      const val = valMap.get(dateStr) ?? 0;
      
      // 划分五种热度级别
      let level = 0;
      if (val > 0) {
        if (maxVal === 0) level = 1;
        else {
          const ratio = val / maxVal;
          if (ratio <= 0.25) level = 1;
          else if (ratio <= 0.5) level = 2;
          else if (ratio <= 0.75) level = 3;
          else level = 4;
        }
      }

      // 计算网格坐标
      const diffMs = current.getTime() - alignedStart.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const col = Math.floor(diffDays / 7);
      const row = diffDays % 7;

      result.push({
        date: dateStr,
        value: val,
        level,
        col,
        row
      });

      // 递增一天
      current.setDate(current.getDate() + 1);
    }

    return result;
  });

  // 星期标签
  const weekLabels = ['日', '一', '二', '三', '四', '五', '六'];

  // 计算外层容器尺寸
  const colCount = createMemo(() => {
    const days = gridDays();
    if (days.length === 0) return 0;
    return Math.max(...days.map(d => d.col)) + 1;
  });

  const width = () => colCount() * (cellSize() + cellGap()) + 30; // 留出左边星期标签空间
  const height = () => 7 * (cellSize() + cellGap()) + 20; // 留出上方月份标签空间

  return (
    <div class={`overflow-x-auto select-none ${props.class || ''}`} style={{ width: '100%' }}>
      <svg width={width()} height={height()} class="overflow-visible font-sans my-2">
        {/* 左侧星期标签 */}
        <For keyed={false} each={weekLabels}>
          {(label, idx) => (
            <text
              x={18}
              y={22 + idx * (cellSize() + cellGap()) + cellSize() * 0.75}
              fill="var(--text-secondary, #64748b)"
              font-size="9px"
              text-anchor="end"
              class="font-medium"
            >
              {idx % 2 === 1 ? label() : ''}
            </text>
          )}
        </For>

        {/* 活跃格子矩阵 */}
        <For keyed={false} each={gridDays()}>
          {(cell) => {
            const x = createMemo(() => 25 + cell().col * (cellSize() + cellGap()));
            const y = createMemo(() => 20 + cell().row * (cellSize() + cellGap()));
            return (
              <rect
                x={x()}
                y={y()}
                width={cellSize()}
                height={cellSize()}
                rx={1.5}
                fill={colors()[cell().level]}
                class="transition-all duration-200 hover:stroke-brand hover:stroke-1 cursor-pointer"
              >
                <title>{`${cell().date} : ${cell().value} 次贡献`}</title>
              </rect>
            );
          }}
        </For>
      </svg>
    </div>
  );
}
