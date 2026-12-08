import { onCleanup, createSignal, onSettled, For, Show, createMemo } from '../../utils/solidCompat';
import { type RelationNode, type RelationLink, type XmRelationProps, type PhysicsNode } from './xmRelationTypes';
export type { RelationNode, RelationLink, XmRelationProps };

export function XmRelation(props: XmRelationProps) {
  const width = () => props.width ?? 400;
  const height = () => props.height ?? 300;

  const [nodes, setNodes] = createSignal<PhysicsNode[]>([]);
  const [draggedNodeId, setDraggedNodeId] = createSignal<string | null>(null);

  // 初始化节点坐标 (均匀环形分布，避免初始重叠)
  const initNodes = () => {
    const W = width();
    const H = height();
    const rawNodes = props.nodes || [];
    const count = Math.max(1, rawNodes.length);
    const rx = Math.max(24, W * 0.28);
    const ry = Math.max(20, H * 0.28);

    const initialized = rawNodes.map((n, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
      return {
        id: n.id,
        label: n.label,
        x: W / 2 + Math.cos(angle) * rx,
        y: H / 2 + Math.sin(angle) * ry,
        vx: 0,
        vy: 0,
        radius: n.val ? Math.max(8, Math.min(26, n.val)) : 14,
        isDragging: false,
      };
    });
    setNodes(initialized);
  };

  let animationFrameId: number;

  // 经典物理力学引擎迭代 (库仑斥力 + 碰撞分离 + 弹簧引力 + 阻尼 + 轻中心重力)
  const tickPhysics = () => {
    const currNodes = nodes().map((n) => ({ ...n }));
    const rawLinks = props.links || [];
    const W = width();
    const H = height();
    const cx = W / 2;
    const cy = H / 2;

    const minDim = Math.min(W, H);
    const scale = Math.max(0.55, Math.min(1.4, minDim / 260));
    const repStrength = 2800 * scale * scale; // 斥力强度
    const attStrength = 0.035; // 弹簧引力强度
    const springLen = Math.max(52, Math.min(115, minDim * 0.38)); // 弹簧自然长度
    const damping = 0.80; // 摩擦力阻尼
    const centerGravity = 0.006; // 轻度中心重力，避免挤压成团

    // 1. 两两节点库仑斥力 + 最小间距防重叠
    for (let i = 0; i < currNodes.length; i++) {
      const n1 = currNodes[i];
      for (let j = i + 1; j < currNodes.length; j++) {
        const n2 = currNodes[j];

        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const distSq = dx * dx + dy * dy || 0.1;
        const dist = Math.sqrt(distSq);
        const minDist = n1.radius + n2.radius + 26 * scale;

        if (dist < minDist) {
          const push = (minDist - dist) * 0.25;
          const px = (dx / dist) * push;
          const py = (dy / dist) * push;
          if (!n1.isDragging) {
            n1.vx -= px;
            n1.vy -= py;
          }
          if (!n2.isDragging) {
            n2.vx += px;
            n2.vy += py;
          }
        }

        if (dist < 260) {
          const force = repStrength / (distSq + 40);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (!n1.isDragging) {
            n1.vx -= fx;
            n1.vy -= fy;
          }
          if (!n2.isDragging) {
            n2.vx += fx;
            n2.vy += fy;
          }
        }
      }
    }

    // 2. 链路弹簧拉力
    rawLinks.forEach((link) => {
      const n1 = currNodes.find((n) => n.id === link.source);
      const n2 = currNodes.find((n) => n.id === link.target);

      if (n1 && n2) {
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.1;

        // 胡克定律：拉力正比于偏离弹簧自然长度的距离
        const displacement = dist - springLen;
        const force = displacement * attStrength;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        if (!n1.isDragging) {
          n1.vx += fx;
          n1.vy += fy;
        }
        if (!n2.isDragging) {
          n2.vx -= fx;
          n2.vy -= fy;
        }
      }
    });

    // 3. 重力及位置更新
    currNodes.forEach((node) => {
      if (node.isDragging) return;

      // 拖向屏幕中心重力
      node.vx += (cx - node.x) * centerGravity;
      node.vy += (cy - node.y) * centerGravity;

      // 加上摩擦阻尼
      node.vx *= damping;
      node.vy *= damping;

      // 坐标移动
      node.x += node.vx;
      node.y += node.vy;

      // 限制画布边界（为底部文字标签预留空间）
      const padX = node.radius + 20;
      const padTop = node.radius + 8;
      const padBottom = node.radius + 18;
      node.x = Math.max(padX, Math.min(W - padX, node.x));
      node.y = Math.max(padTop, Math.min(H - padBottom, node.y));
    });

    setNodes(currNodes);
    animationFrameId = requestAnimationFrame(tickPhysics);
  };

  onSettled(() => {
    initNodes();
    animationFrameId = requestAnimationFrame(tickPhysics);
  });

  onCleanup(() => {
    cancelAnimationFrame(animationFrameId);
  });

  // 鼠标拖拽交互
  let svgRef: SVGSVGElement | undefined;

  const handleMouseDown = (nodeId: string, e: MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setDraggedNodeId(nodeId);

    const updated = nodes().map((n) => {
      if (n.id === nodeId) {
        return { ...n, isDragging: true, vx: 0, vy: 0 };
      }
      return n;
    });
    setNodes(updated);
  };

  const handleMouseMove = (e: MouseEvent) => {
    const draggedId = draggedNodeId();
    if (!draggedId || !svgRef) return;

    const rect = svgRef.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const updated = nodes().map((n) => {
      if (n.id === draggedId) {
        return { ...n, x, y };
      }
      return n;
    });
    setNodes(updated);
  };

  const handleMouseUp = () => {
    const draggedId = draggedNodeId();
    if (!draggedId) return;

    const updated = nodes().map((n) => {
      if (n.id === draggedId) {
        return { ...n, isDragging: false };
      }
      return n;
    });
    setNodes(updated);
    setDraggedNodeId(null);
  };

  // 生成链路连线坐标
  const linksCoords = createMemo(() => {
    const list = nodes();
    return (props.links || []).map((link) => {
      const n1 = list.find((n) => n.id === link.source);
      const n2 = list.find((n) => n.id === link.target);
      return {
        x1: n1?.x ?? 0,
        y1: n1?.y ?? 0,
        x2: n2?.x ?? 0,
        y2: n2?.y ?? 0,
        label: link.label,
      };
    });
  });

  return (
    <div 
      class={`relative inline-block border border-[rgba(226,232,240,0.5)] rounded-2xl bg-[rgba(255,255,255,0.05)] shadow-inner overflow-hidden ${props.class || ''}`} 
      style={{ width: `${width()}px`, height: `${height()}px` }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg 
        ref={svgRef} 
        width={width()} 
        height={height()} 
        class="overflow-visible select-none cursor-default"
      >
        {/* 关系连线 */}
        <For keyed={false} each={linksCoords()}>
          {(line) => (
            <g class="opacity-60">
              <line
                x1={line().x1}
                y1={line().y1}
                x2={line().x2}
                y2={line().y2}
                stroke="var(--border, rgba(0, 0, 0, 0.15))"
                stroke-width={2}
                class="stroke-slate-300"
              />
              <Show when={line().label}>
                <text x={(line().x1 + line().x2) / 2} y={(line().y1 + line().y2) / 2 - 4} fill="var(--text-secondary, #64748b)" font-size="8px" text-anchor="middle" class="font-medium">
                  {line().label}
                </text>
              </Show>
            </g>
          )}
        </For>
        <For keyed={false} each={nodes()}>
          {(node) => (
            <g transform={`translate(${node().x}, ${node().y})`} onMouseDown={(e) => handleMouseDown(node().id, e)} class="cursor-grab active:cursor-grabbing group">
              <circle r={node().radius + 3} fill="var(--brand, #2563eb)" fill-opacity={0.15} class="scale-0 group-hover:scale-100 transition-all duration-300 origin-center" />
              <circle r={node().radius} fill={node().isDragging ? '#ef4444' : 'var(--brand, #2563eb)'} class="transition-colors duration-200" stroke="#FFFFFF" stroke-width={1.5} />
              <text y={node().radius + 12} fill="var(--text, #1e293b)" font-size="9px" font-weight="bold" text-anchor="middle" class="pointer-events-none drop-shadow-sm font-sans">
                {node().label}
              </text>
            </g>
          )}
        </For>
      </svg>
    </div>
  );
}
