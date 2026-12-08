import { createMemo, createSignal, For, onSettled, Show, type JSX } from '../utils/solidCompat';
import { FlowCanvas, type FlowAnchor, type FlowLink } from './FlowCanvas';

export interface TopologyNode {
  id: string;
  label: string;
  x: number;
  y: number;
  type?: 'input' | 'process' | 'output';
}

export interface TopologyEdge {
  id: string;
  source: string;
  target: string;
  active?: boolean;
  label?: string;
}

export interface FlowTopologyProps {
  nodes?: TopologyNode[];
  edges?: TopologyEdge[];
  height?: number;
  class?: string;
  /** 是否允许拖拽节点与拖拉连线（默认 true） */
  interactive?: boolean;
  /** 自定义节点内容插槽 */
  renderNode?: (node: TopologyNode) => JSX.Element;
  onNodesChange?: (nodes: TopologyNode[]) => void;
  onEdgesChange?: (edges: TopologyEdge[]) => void;
}

const NODE_W = 96;
const NODE_H = 34;

const DEFAULT_NODES: TopologyNode[] = [
  { id: '1', label: '数据源输入', x: 36, y: 82, type: 'input' },
  { id: '2', label: '清洗转换过滤', x: 184, y: 40, type: 'process' },
  { id: '3', label: 'AI 大模型匹配', x: 184, y: 124, type: 'process' },
  { id: '4', label: '推送及归档', x: 332, y: 82, type: 'output' },
];

const DEFAULT_EDGES: TopologyEdge[] = [
  { id: 'e1', source: '1', target: '2', active: true },
  { id: 'e2', source: '1', target: '3', active: true },
  { id: 'e3', source: '2', target: '4', active: true },
  { id: 'e4', source: '3', target: '4', active: true },
];

/**
 * FlowTopology —— 基于 FlowCanvas 底座组装的交互式节点拓扑组件
 * 复用 FlowCanvas 渲染 SVG 贝塞尔连线与流动动画，支持节点拖拽、端口连线与重连。
 */
export function FlowTopology(props: FlowTopologyProps) {
  const [nodes, setNodes] = createSignal<TopologyNode[]>(props.nodes || DEFAULT_NODES);
  const [edges, setEdges] = createSignal<TopologyEdge[]>(props.edges || DEFAULT_EDGES);
  const [activeNode, setActiveNode] = createSignal<string | null>(null);
  const [draftLink, setDraftLink] = createSignal<{ from: FlowAnchor; to: FlowAnchor } | null>(null);

  let containerRef: HTMLDivElement | undefined;
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let linkingState: { fromId: string; replaceEdgeId?: string } | null = null;
  const interactive = () => props.interactive !== false;

  const getPortOut = (n: TopologyNode): FlowAnchor => ({ id: n.id, x: n.x + NODE_W, y: n.y + NODE_H / 2 });
  const getPortIn = (n: TopologyNode): FlowAnchor => ({ id: n.id, x: n.x, y: n.y + NODE_H / 2 });

  const flowLinks = createMemo<FlowLink[]>(() => {
    const map = new Map(nodes().map((n) => [n.id, n]));
    return edges()
      .map((e) => {
        const src = map.get(e.source);
        const dst = map.get(e.target);
        if (!src || !dst) return null;
        return {
          id: e.id,
          from: getPortOut(src),
          to: getPortIn(dst),
          active: e.active ?? true,
          label: e.label,
        };
      })
      .filter(Boolean) as FlowLink[];
  });

  const toLocalCoords = (e: MouseEvent) => {
    const rect = containerRef?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handleNodeMouseDown = (nodeId: string, e: MouseEvent) => {
    if (!interactive()) return;
    e.stopPropagation();
    setActiveNode(nodeId);
    isDragging = true;
    const node = nodes().find((n) => n.id === nodeId);
    if (node) {
      const pt = toLocalCoords(e);
      dragOffset = { x: pt.x - node.x, y: pt.y - node.y };
    }
  };

  const startLinkDrag = (fromId: string, e: MouseEvent, replaceEdgeId?: string) => {
    if (!interactive()) return;
    e.stopPropagation();
    e.preventDefault();
    const src = nodes().find((n) => n.id === fromId);
    if (!src) return;
    linkingState = { fromId, replaceEdgeId };
    const pt = toLocalCoords(e);
    setDraftLink({ from: getPortOut(src), to: { id: 'cursor', x: pt.x, y: pt.y } });
  };

  onSettled(() => {
    const onMove = (e: MouseEvent) => {
      if (isDragging && activeNode()) {
        const currentId = activeNode();
        const pt = toLocalCoords(e);
        const maxX = Math.max(120, (containerRef?.clientWidth || 480) - NODE_W - 10);
        const maxY = Math.max(60, (props.height || 220) - NODE_H - 10);
        setNodes((prev) => {
          const next = prev.map((n) =>
            n.id === currentId
              ? { ...n, x: Math.max(8, Math.min(maxX, pt.x - dragOffset.x)), y: Math.max(8, Math.min(maxY, pt.y - dragOffset.y)) }
              : n,
          );
          props.onNodesChange?.(next);
          return next;
        });
        return;
      }
      if (linkingState) {
        const src = nodes().find((n) => n.id === linkingState!.fromId);
        if (!src) return;
        const pt = toLocalCoords(e);
        setDraftLink({ from: getPortOut(src), to: { id: 'cursor', x: pt.x, y: pt.y } });
      }
    };

    const onUp = (e: MouseEvent) => {
      isDragging = false;
      if (linkingState) {
        const pt = toLocalCoords(e);
        const hit = nodes().find(
          (n) =>
            n.id !== linkingState!.fromId &&
            pt.x >= n.x - 10 &&
            pt.x <= n.x + NODE_W + 6 &&
            pt.y >= n.y - 6 &&
            pt.y <= n.y + NODE_H + 6,
        );
        const { fromId, replaceEdgeId } = linkingState;
        setEdges((prev) => {
          const base = replaceEdgeId ? prev.filter((item) => item.id !== replaceEdgeId) : prev;
          if (!hit) {
            props.onEdgesChange?.(base);
            return base;
          }
          if (base.some((item) => item.source === fromId && item.target === hit.id)) return base;
          const next = [...base, { id: `e-${Date.now()}`, source: fromId, target: hit.id, active: true }];
          props.onEdgesChange?.(next);
          return next;
        });
        linkingState = null;
        setDraftLink(null);
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  });

  const getNodeClass = (type?: string) => {
    if (type === 'input') return 'border-[var(--brand)] bg-[var(--brand-10)] text-[var(--brand)]';
    if (type === 'output') return 'border-emerald-400 bg-emerald-50 text-emerald-700';
    return 'border-gray-200 bg-white text-gray-800 hover:border-[rgba(var(--brand-rgb),0.45)]';
  };

  return (
    <div
      ref={containerRef}
      class={`relative w-full border border-gray-200 bg-white rounded-2xl overflow-hidden select-none ${props.class || ''}`}
      style={{ height: `${props.height || 220}px` }}
    >
      <div
        class="absolute inset-0 pointer-events-none opacity-60"
        style={{
          'background-image': 'radial-gradient(circle, #cbd5e1 1px, transparent 1px)',
          'background-size': '16px 16px',
        }}
      />

      <FlowCanvas
        links={flowLinks()}
        draftLink={draftLink()}
        height={props.height || 220}
        onLinkClick={(link) => {
          setEdges((prev) => {
            const next = prev.map((e) => (e.id === link.id ? { ...e, active: !(e.active ?? true) } : e));
            props.onEdgesChange?.(next);
            return next;
          });
        }}
        onLinkEndpointMouseDown={(link, _end, e) => {
          const edge = edges().find((item) => item.id === link.id);
          if (edge) startLinkDrag(edge.source, e, edge.id);
        }}
      />

      <For keyed={false} each={nodes()}>
        {(node) => (
          <div
            class={`absolute px-2 py-1.5 rounded-lg border text-[11px] font-semibold shadow-xs cursor-grab active:cursor-grabbing select-none flex items-center justify-center transition-colors ${getNodeClass(node().type)} ${activeNode() === node().id ? 'ring-2 ring-[var(--brand-20)] z-20' : 'z-10'}`}
            style={{
              left: `${node().x}px`,
              top: `${node().y}px`,
              width: `${NODE_W}px`,
              height: `${NODE_H}px`,
            }}
            onMouseDown={(e) => handleNodeMouseDown(node().id, e)}
          >
            <Show when={node().type !== 'input' && interactive()}>
              <span class="absolute -left-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[var(--brand)] ring-2 ring-white pointer-events-none" />
            </Show>
            <span class="truncate">
              {props.renderNode ? props.renderNode(node()) : node().label}
            </span>
            <Show when={node().type !== 'output' && interactive()}>
              <button
                type="button"
                title="拖出连线"
                onMouseDown={(e) => startLinkDrag(node().id, e)}
                class="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[var(--brand)] ring-2 ring-white cursor-crosshair hover:scale-125 transition-transform"
              />
            </Show>
          </div>
        )}
      </For>
    </div>
  );
}
