import { createMemo, For, Show } from '../../utils/solidCompat';

export interface XmRadarProps {
  data: any[];
  valueField: string;
  nameField: string;
  keyField?: string;
  colorField?: string;
  max?: number;
  cx?: number;
  cy?: number;
  radius?: number;
  color?: string;
  gridCount?: number;
  class?: string;
  crystal?: boolean;
  showScores?: boolean;
  selectedKey?: string;
  maxLabelLength?: number;
  onSelect?: (item: any) => void;
}

export function XmRadar(props: XmRadarProps) {
  const cx = () => props.cx ?? 150;
  const cy = () => props.cy ?? 140;
  const radius = () => props.radius ?? 90;
  const max = () => props.max ?? 100;
  const gridCount = () => props.gridCount ?? 4;
  const baseColor = () => props.color || 'var(--product-brand, var(--brand, #2f7ef6))';
  const isCrystal = () => props.crystal ?? true;

  const data = () => props.data || [];
  const count = () => data().length;
  const uid = Math.random().toString(36).substring(2, 8);
  const gradId = `xmRadarGrad_${uid}`;
  const glowId = `xmRadarGlow_${uid}`;

  // 计算每个维度的角度（弧度值）
  const angles = createMemo(() => {
    const n = count();
    if (n === 0) return [];
    return Array.from({ length: n }, (_, i) => {
      const deg = (360 / n) * i - 90;
      return (deg * Math.PI) / 180;
    });
  });

  // 计算数据覆盖区域多边形的顶点路径
  const polygonPoints = createMemo(() => {
    const d = data();
    const ags = angles();
    const R = radius();
    const M = max();
    if (d.length === 0 || ags.length === 0) return '';

    return d.map((item, i) => {
      const val = Number(item[props.valueField] || 0);
      const ratio = M > 0 ? Math.min(1, Math.max(0.15, val / M)) : 0;
      const r = ratio * R;
      const angle = ags[i];
      const x = cx() + r * Math.cos(angle);
      const y = cy() + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  });

  // 计算背景多圈网格多边形的点
  const gridPolygons = createMemo(() => {
    const ags = angles();
    const G = gridCount();
    const R = radius();
    if (ags.length === 0 || G === 0) return [];

    return Array.from({ length: G }, (_, gIdx) => {
      const r = (R * (gIdx + 1)) / G;
      const points = ags.map((angle) => {
        const x = cx() + r * Math.cos(angle);
        const y = cy() + r * Math.sin(angle);
        return `${x},${y}`;
      }).join(' ');
      return { points, isOuter: gIdx === G - 1, level: (gIdx + 1) / G };
    });
  });

  // 计算各顶点的数据信息
  const vertexNodes = createMemo(() => {
    const d = data();
    const ags = angles();
    const R = radius();
    const M = max();
    if (d.length === 0 || ags.length === 0) return [];

    return d.map((item, i) => {
      const val = Number(item[props.valueField] || 0);
      const ratio = M > 0 ? Math.min(1, Math.max(0.15, val / M)) : 0;
      const r = ratio * R;
      const angle = ags[i];
      const keyVal = props.keyField ? item[props.keyField] : item[props.nameField];
      const itemColor = (props.colorField && item[props.colorField]) || baseColor();
      const labelR = R + 22;

      let textAnchor = 'middle';
      if (Math.cos(angle) > 0.25) textAnchor = 'start';
      else if (Math.cos(angle) < -0.25) textAnchor = 'end';

      return {
        item,
        key: keyVal,
        val,
        color: itemColor,
        x: cx() + r * Math.cos(angle),
        y: cy() + r * Math.sin(angle),
        xEnd: cx() + R * Math.cos(angle),
        yEnd: cy() + R * Math.sin(angle),
        xText: cx() + labelR * Math.cos(angle),
        yText: cy() + labelR * Math.sin(angle) + (Math.sin(angle) > 0.5 ? 4 : Math.sin(angle) < -0.5 ? -2 : 3),
        textAnchor,
        isSelected: props.selectedKey === keyVal,
        label: (() => {
          const raw = String(item[props.nameField] || '');
          const maxLen = props.maxLabelLength ?? 4;
          return maxLen > 0 && raw.length > maxLen ? raw.slice(0, maxLen) : raw;
        })(),
      };
    });
  });

  return (
    <div class={`relative flex items-center justify-center ${props.class || ''}`} style={{ 'min-width': `${cx() * 2}px`, 'min-height': `${cy() * 2}px` }}>
      <svg
        viewBox={`0 0 ${cx() * 2} ${cy() * 2}`}
        width={cx() * 2}
        height={cy() * 2}
        class="overflow-visible select-none max-w-full h-auto"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color={baseColor()} stop-opacity={isCrystal() ? '0.38' : '0.28'} />
            <stop offset="60%" stop-color={baseColor()} stop-opacity={isCrystal() ? '0.22' : '0.16'} />
            <stop offset="100%" stop-color={baseColor()} stop-opacity={isCrystal() ? '0.10' : '0.08'} />
          </linearGradient>
          <filter id={glowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color={baseColor()} flood-opacity="0.32" />
          </filter>
        </defs>

        {/* 晶莹同心多边形背景网格 */}
        <For each={gridPolygons()} keyed={false}>
          {(grid) => {
            const g = typeof grid === 'function' ? (grid as any)() : grid;
            return (
              <polygon
                points={g.points}
                fill={g.isOuter ? 'rgba(240, 249, 255, 0.3)' : 'none'}
                stroke={g.isOuter ? 'rgba(47, 126, 246, 0.32)' : 'rgba(47, 126, 246, 0.16)'}
                stroke-width={g.isOuter ? 1.4 : 1}
              />
            );
          }}
        </For>

        {/* 发散轴射线及标注文本 */}
        <For each={vertexNodes()} keyed={false}>
          {(node) => {
            const n = typeof node === 'function' ? (node as any)() : node;
            return (
              <g>
                <line
                  x1={cx()}
                  y1={cy()}
                  x2={n.xEnd}
                  y2={n.yEnd}
                  stroke="rgba(47, 126, 246, 0.2)"
                  stroke-width={1}
                />
                <text
                  x={n.xText}
                  y={n.yText}
                  text-anchor={n.textAnchor}
                  onClick={() => props.onSelect?.(n.item)}
                  class={`text-[11px] font-medium cursor-pointer transition-colors ${
                    n.isSelected
                      ? 'fill-[var(--text-primary)] font-bold'
                      : 'fill-[var(--text-secondary)] hover:fill-[var(--brand)]'
                  }`}
                >
                  {n.label}
                  <Show when={props.showScores}>
                    <tspan
                      dx="3"
                      class="font-mono font-bold text-[10.5px]"
                      style={{ fill: n.color }}
                    >
                      {n.val}
                    </tspan>
                  </Show>
                </text>
              </g>
            );
          }}
        </For>

        {/* 晶莹通透数值多边形覆盖面 */}
        <polygon
          points={polygonPoints()}
          fill={`url(#${gradId})`}
          stroke={baseColor()}
          stroke-width={2.5}
          stroke-linejoin="round"
          filter={`url(#${glowId})`}
          class="transition-all duration-300"
        />

        {/* 各顶点的水晶高光圆点 */}
        <For each={vertexNodes()} keyed={false}>
          {(node) => {
            const n = typeof node === 'function' ? (node as any)() : node;
            return (
              <g
                class="cursor-pointer group"
                onClick={() => props.onSelect?.(n.item)}
              >
                {/* 悬停/选中发光光晕 */}
                <Show when={n.isSelected}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={8}
                    fill={n.color}
                    fill-opacity={0.25}
                    class="animate-pulse"
                  />
                </Show>
                {/* 水晶顶点 */}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={n.isSelected ? 5.5 : 4}
                  fill="#FFFFFF"
                  stroke={n.color}
                  stroke-width={n.isSelected ? 2.5 : 2}
                  class="transition-transform group-hover:scale-125"
                />
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}
