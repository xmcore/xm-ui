import { createMemo, For, Show } from '../../utils/solidCompat';
import { CHART_BRAND_PALETTE } from './brandPalette';
export interface SunburstNode {
  name: string;
  value?: number;
  children?: SunburstNode[];
}

export interface XmSunburstProps {
  data: SunburstNode;
  width?: number;
  height?: number;
  colors?: string[];
  class?: string;
}

interface RenderItem {
  name: string;
  value: number;
  path: string;
  color: string;
  depth: number;
  textX: number;
  textY: number;
  textAngle: number;
}

export function XmSunburst(props: XmSunburstProps) {
  const width = () => props.width ?? 300;
  const height = () => props.height ?? 300;
  const colors = () => props.colors || CHART_BRAND_PALETTE;

  const cx = () => width() / 2;
  const cy = () => height() / 2;
  
  // 最大半径留白
  const maxRadius = () => Math.min(width(), height()) * 0.45;

  // 极坐标转直角坐标
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  // 生成圆环扇区路径
  const describeRingSector = (
    centerX: number,
    centerY: number,
    innerR: number,
    outerR: number,
    startAngle: number,
    endAngle: number
  ) => {
    // 留微小间隙
    const gap = 0.5;
    const sAngle = startAngle + gap;
    const eAngle = endAngle - gap;
    if (eAngle <= sAngle) return '';

    const pInnerStart = polarToCartesian(centerX, centerY, innerR, sAngle);
    const pOuterStart = polarToCartesian(centerX, centerY, outerR, sAngle);
    const pOuterEnd = polarToCartesian(centerX, centerY, outerR, eAngle);
    const pInnerEnd = polarToCartesian(centerX, centerY, innerR, eAngle);

    const largeArc = eAngle - sAngle > 180 ? '1' : '0';

    return [
      'M', pOuterStart.x, pOuterStart.y,
      'A', outerR, outerR, 0, largeArc, 1, pOuterEnd.x, pOuterEnd.y,
      'L', pInnerEnd.x, pInnerEnd.y,
      'A', innerR, innerR, 0, largeArc, 0, pInnerStart.x, pInnerStart.y,
      'Z'
    ].join(' ');
  };

  // DFS 遍历树，计算各层级的累加值与角度弧段
  const items = createMemo(() => {
    const root = props.data;
    if (!root) return [];

    // 1. 递归计算节点累加值
    const computeValues = (node: SunburstNode): number => {
      if (node.value !== undefined) return node.value;
      let sum = 0;
      if (node.children) {
        node.children.forEach(child => {
          sum += computeValues(child);
        });
      }
      node.value = sum;
      return sum;
    };
    
    // 克隆根数据以防修改原Props
    const rootClone = JSON.parse(JSON.stringify(root)) as SunburstNode;
    const totalVal = computeValues(rootClone);
    if (totalVal <= 0) return [];

    // 2. 计算树的最大深度以动态分配环的宽度
    const getDepth = (node: SunburstNode): number => {
      if (!node.children || node.children.length === 0) return 1;
      return 1 + Math.max(...node.children.map(getDepth));
    };
    const maxDepth = getDepth(rootClone);
    const ringWidth = maxRadius() / maxDepth;

    const list: RenderItem[] = [];
    const colorPalette = colors();
    let colorCounter = 0;

    // 3. DFS 计算圆环参数
    const traverse = (
      node: SunburstNode,
      depth: number,
      startAngle: number,
      endAngle: number,
      inheritedColor?: string
    ) => {
      const nodeVal = node.value || 0;
      if (nodeVal <= 0) return;

      const innerR = depth * ringWidth;
      const outerR = innerR + ringWidth;

      // 根节点的一级子节点分配独立色系，深层子节点继承并淡化
      let nodeColor = inheritedColor;
      if (depth === 0) {
        nodeColor = 'transparent'; // 根节点中央留空
      } else if (depth === 1) {
        nodeColor = colorPalette[colorCounter % colorPalette.length];
        colorCounter++;
      } else if (inheritedColor) {
        // 深层继承淡化（兼容 CSS 变量 var(--brand) 与 color-mix，避免直接拼接 hex 透明度导致 SVG 回退为纯黑）
        nodeColor = `color-mix(in srgb, ${inheritedColor} 80%, transparent)`;
      } else {
        nodeColor = '#e2e8f0';
      }

      // 根节点不渲染圆环本身，仅递归子节点
      if (depth > 0) {
        const path = describeRingSector(cx(), cy(), innerR, outerR, startAngle, endAngle);
        
        // 计算文本标签位置 (在扇区弧中心)
        const midAngle = startAngle + (endAngle - startAngle) / 2;
        const textRadius = innerR + ringWidth / 2;
        const textPos = polarToCartesian(cx(), cy(), textRadius, midAngle);
        
        // 文字旋转角度以切向排布
        let textAngle = midAngle - 90;
        if (midAngle > 90 && midAngle < 270) {
          textAngle += 180; // 调转文字方向，防止文字颠倒倒立
        }

        if (path) {
          list.push({
            name: node.name,
            value: nodeVal,
            path,
            color: nodeColor!,
            depth,
            textX: textPos.x,
            textY: textPos.y,
            textAngle
          });
        }
      }

      // 递归子节点分配角度区间
      if (node.children && node.children.length > 0) {
        let currentStart = startAngle;
        const totalAngleRange = endAngle - startAngle;
        
        node.children.forEach(child => {
          const childVal = child.value || 0;
          const childRatio = childVal / nodeVal;
          const childAngleRange = childRatio * totalAngleRange;
          
          traverse(child, depth + 1, currentStart, currentStart + childAngleRange, nodeColor === 'transparent' ? undefined : nodeColor);
          currentStart += childAngleRange;
        });
      }
    };

    // 起始从 0 到 360 度画圆
    traverse(rootClone, 0, 0, 360);
    return list;
  });

  return (
    <div class={`relative inline-block ${props.class || ''}`} style={{ width: `${width()}px`, height: `${height()}px` }}>
      <svg width={width()} height={height()} class="overflow-visible select-none">
        {/* 圆环扇区 */}
        <For keyed={false} each={items()}>
          {(item) => {
            const row = item();
            return (
              <g class="group">
                <path
                  d={row.path}
                  fill={row.color}
                  class="transition-all duration-300 hover:fill-opacity-80 cursor-pointer"
                  stroke="#FFFFFF"
                  stroke-width={0.8}
                >
                  <title>{`${row.name} : ${row.value}`}</title>
                </path>
                
                {/* 扇区文本标题，文字跟随圆环方向旋转 */}
                <Show when={row.value > 0}>
                  <text
                    x={row.textX}
                    y={row.textY + 3}
                    transform={`rotate(${row.textAngle}, ${row.textX}, ${row.textY})`}
                    fill={row.depth > 1 ? 'rgba(255,255,255,0.95)' : '#ffffff'}
                    font-size="8px"
                    font-weight="bold"
                    text-anchor="middle"
                    class="pointer-events-none drop-shadow"
                  >
                    {row.name.length > 5 ? row.name.substring(0, 4) + '..' : row.name}
                  </text>
                </Show>
              </g>
            );
          }}
        </For>

        {/* 中心空白圆装饰 */}
        <circle
          cx={cx()}
          cy={cy()}
          r={maxRadius() * 0.15}
          fill="#FFFFFF"
          stroke="var(--border, rgba(0,0,0,0.05))"
          stroke-width={1}
          class="pointer-events-none"
        />
      </svg>
    </div>
  );
}
