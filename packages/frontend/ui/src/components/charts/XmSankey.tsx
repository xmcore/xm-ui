import { createMemo, For } from '../../utils/solidCompat';
import { CHART_BRAND_PALETTE, CHART_BRAND_PRIMARY } from './brandPalette';
export interface SankeyNode {
  name: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface XmSankeyProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  width?: number;
  height?: number;
  nodeWidth?: number;
  nodeGap?: number;
  colors?: string[];
  class?: string;
}

interface ProcessedNode {
  name: string;
  depth: number;
  x: number;
  y: number;
  height: number;
  inValue: number;
  outValue: number;
  sourceOffset: number; // 追踪当前分配给输出流道的Y轴累加偏移
  targetOffset: number; // 追踪当前分配给输入流道的Y轴累加偏移
}

interface ProcessedLink {
  path: string;
  value: number;
  source: string;
  target: string;
  color: string;
}

export function XmSankey(props: XmSankeyProps) {
  const width = () => props.width ?? 500;
  const height = () => props.height ?? 300;
  const nodeWidth = () => props.nodeWidth ?? 14;
  const nodeGap = () => props.nodeGap ?? 12;
  const colors = () => props.colors || CHART_BRAND_PALETTE;

  const processedData = createMemo(() => {
    const rawNodes = props.nodes || [];
    const rawLinks = props.links || [];

    if (rawNodes.length === 0) return { nodes: [], links: [] };

    // 1. 初始化节点图结构
    const nodeMap = new Map<string, ProcessedNode>();
    rawNodes.forEach(node => {
      nodeMap.set(node.name, {
        name: node.name,
        depth: 0,
        x: 0,
        y: 0,
        height: 0,
        inValue: 0,
        outValue: 0,
        sourceOffset: 0,
        targetOffset: 0
      });
    });

    // 2. 统计输入/输出流量与基础拓扑深度
    rawLinks.forEach(link => {
      const src = nodeMap.get(link.source);
      const tgt = nodeMap.get(link.target);
      if (src && tgt) {
        src.outValue += link.value;
        tgt.inValue += link.value;
      }
    });

    // 简单的 BFS 层级分配（分配 X 轴列）
    const queue: string[] = [];
    // 寻找没有输入流的源节点作为起点
    nodeMap.forEach(node => {
      if (node.inValue === 0) {
        queue.push(node.name);
      }
    });

    // 防止孤立闭环没有入口，若队列空则将所有节点作为起点
    if (queue.length === 0) {
      queue.push(rawNodes[0].name);
    }

    const visited = new Set<string>();
    while (queue.length > 0) {
      const currName = queue.shift()!;
      if (visited.has(currName)) continue;
      visited.add(currName);

      const currNode = nodeMap.get(currName)!;
      // 找出当前节点指向的所有子节点，其深度为父节点深度 + 1
      rawLinks.forEach(link => {
        if (link.source === currName) {
          const tgt = nodeMap.get(link.target);
          if (tgt) {
            tgt.depth = Math.max(tgt.depth, currNode.depth + 1);
            queue.push(link.target);
          }
        }
      });
    }

    // 3. 按深度分组并进行 X 坐标拉伸
    const maxDepth = Math.max(...Array.from(nodeMap.values()).map(n => n.depth), 1);
    const W = width();
    const H = height();
    const paddingX = 15;
    const paddingY = 20;

    const nodesByDepth = new Map<number, ProcessedNode[]>();
    nodeMap.forEach(node => {
      // 依据最大深度均匀分布 X 坐标
      node.x = paddingX + (node.depth / maxDepth) * (W - paddingX * 2 - nodeWidth());
      
      if (!nodesByDepth.has(node.depth)) {
        nodesByDepth.set(node.depth, []);
      }
      nodesByDepth.get(node.depth)!.push(node);
    });

    // 4. 依据流量分配 Y 轴坐标与物理高度
    // 找出所有层级中，流量总值最大的一层（作为缩放系数基准）
    let maxLayerVal = 1;
    nodesByDepth.forEach((list) => {
      const sum = list.reduce((acc, curr) => acc + Math.max(curr.inValue, curr.outValue), 0);
      if (sum > maxLayerVal) maxLayerVal = sum;
    });

    // 高度缩放因子 (留出 gap 间距)
    const activeH = H - paddingY * 2;
    
    nodesByDepth.forEach((list, depth) => {
      const totalGap = nodeGap() * (list.length - 1);
      const remainingH = Math.max(10, activeH - totalGap);
      const scale = remainingH / maxLayerVal;

      let currentY = paddingY;
      list.forEach(node => {
        const val = Math.max(node.inValue, node.outValue);
        node.height = Math.max(2, val * scale); // 最小高度 2px
        node.y = currentY;
        currentY += node.height + nodeGap(); // 累加排列
      });
    });

    // 5. 组装流道 Bezier 曲线
    const processedLinks: ProcessedLink[] = [];
    const colorPalette = colors();

    // 按照来源和去向的高度偏移排序绘制
    rawLinks.forEach((link, idx) => {
      const srcNode = nodeMap.get(link.source);
      const tgtNode = nodeMap.get(link.target);

      if (srcNode && tgtNode) {
        // 利用总高度按比例计算当前 link 的厚度
        const val = Math.max(srcNode.inValue, srcNode.outValue);
        const linkHeight = val > 0 ? (link.value / val) * srcNode.height : 2;

        const x1 = srcNode.x + nodeWidth();
        const y1 = srcNode.y + srcNode.sourceOffset + linkHeight / 2;
        const x2 = tgtNode.x;
        const y2 = tgtNode.y + tgtNode.targetOffset + linkHeight / 2;

        // 移位累加
        srcNode.sourceOffset += linkHeight;
        tgtNode.targetOffset += linkHeight;

        // 三次贝塞尔曲线控制点
        const dx = (x2 - x1) / 2;
        const path = [
          `M ${x1} ${y1 - linkHeight / 2}`,
          `C ${x1 + dx} ${y1 - linkHeight / 2}, ${x2 - dx} ${y2 - linkHeight / 2}, ${x2} ${y2 - linkHeight / 2}`,
          `L ${x2} ${y2 + linkHeight / 2}`,
          `C ${x2 - dx} ${y2 + linkHeight / 2}, ${x1 + dx} ${y1 + linkHeight / 2}, ${x1} ${y1 + linkHeight / 2}`,
          'Z'
        ].join(' ');

        processedLinks.push({
          path,
          value: link.value,
          source: link.source,
          target: link.target,
          color: colorPalette[idx % colorPalette.length]
        });
      }
    });

    return {
      nodes: Array.from(nodeMap.values()),
      links: processedLinks
    };
  });

  return (
    <div class={`relative inline-block ${props.class || ''}`} style={{ width: `${width()}px`, height: `${height()}px` }}>
      <svg width={width()} height={height()} class="overflow-visible select-none">
        {/* 流道 (Sankey Links) */}
        <For keyed={false} each={processedData().links}>
          {(link) => {
            const l = link();
            return (
              <path
                d={l.path}
                fill={l.color}
                fill-opacity={0.35}
                class="transition-all duration-300 hover:fill-opacity-65 cursor-pointer"
                stroke={l.color}
                stroke-opacity={0.15}
                stroke-width={0.5}
              >
                <title>{`${l.source} ➔ ${l.target} : ${l.value}`}</title>
              </path>
            );
          }}
        </For>

        {/* 节点 (Sankey Nodes) */}
        <For keyed={false} each={processedData().nodes}>
          {(node) => {
            const n = node();
            return (
              <g class="group">
                {/* 节点竖线 */}
                <rect
                  x={n.x}
                  y={n.y}
                  width={nodeWidth()}
                  height={n.height}
                  fill={CHART_BRAND_PRIMARY}
                  rx={1.5}
                  class="transition-opacity duration-200 hover:opacity-85 cursor-pointer"
                />
                {/* 节点标签文本 */}
                <text
                  x={n.x + nodeWidth() / 2}
                  y={n.y - 5}
                  fill="var(--text, #1e293b)"
                  font-size="9px"
                  font-weight="bold"
                  text-anchor="middle"
                  class="pointer-events-none font-sans"
                >
                  {n.name}
                </text>
              </g>
            );
          }}
        </For>
      </svg>
    </div>
  );
}
