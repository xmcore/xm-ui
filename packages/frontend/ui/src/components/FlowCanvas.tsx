/**
 * FlowCanvas —— 全生态统一「连线舞台」零件
 *
 * 用于展示「左侧源节点 → 中部连线 → 右侧目标节点」的迁移/调度指令预览。
 * 仅负责**几何与动画**，不含任何业务语义；节点锚点由调用方以屏幕坐标传入。
 *
 * 规范：
 * - 零硬编码调色板，连线颜色 100% 绑定 `var(--brand)` / `var(--brand-rgb)`；
 * - 动画只用 `stroke-dashoffset` 与 SVG，不引入任何三方绘图库；
 * - 无障碍：`aria-hidden`，纯装饰层，信息由业务方以文本提供。
 */
import { createMemo, For, JSX, onSettled, Show } from 'solid-js';

/** 舞台坐标系中的一个锚点 */
export interface FlowAnchor {
  /** 唯一 id（与业务节点对应） */
  id: string;
  /** 舞台容器内坐标（px） */
  x: number;
  y: number;
}

/** 一条连线 */
export interface FlowLink {
  /** 唯一 id */
  id: string;
  from: FlowAnchor;
  to: FlowAnchor;
  /** 是否高亮（已确认/主链路） */
  active?: boolean;
  /** 连线上的文字标签 */
  label?: string;
}

export interface FlowCanvasProps {
  /** 连线集合 */
  links: FlowLink[];
  /** 正在拖拽创建/重连的临时草稿连线 */
  draftLink?: { from: FlowAnchor; to: FlowAnchor } | null;
  /** 点击连线回调 */
  onLinkClick?: (link: FlowLink, e: MouseEvent) => void;
  /** 从连线端点按下拖拽重连回调 */
  onLinkEndpointMouseDown?: (link: FlowLink, end: 'from' | 'to', e: MouseEvent) => void;
  /** 舞台高度（px），默认撑满父容器 */
  height?: number | string;
  /** 连线宽度（px），默认 2 */
  linkWidth?: number;
  /** 是否播放流动动画，默认 true */
  animated?: boolean;
  /** 空态时展示的插槽 */
  emptySlot?: JSX.Element;
  class?: string;
}

/** 生成三次贝塞尔路径：从左侧锚点向右侧锚点，水平方向出点 */
export function buildBezierPath(from: FlowAnchor, to: FlowAnchor): string {
  const dx = Math.max(48, Math.abs(to.x - from.x) * 0.5);
  const c1x = from.x + dx;
  const c2x = to.x - dx;
  return `M ${from.x} ${from.y} C ${c1x} ${from.y}, ${c2x} ${to.y}, ${to.x} ${to.y}`;
}

/** 路径中点近似（用于标签定位） */
export function pathMidpoint(from: FlowAnchor, to: FlowAnchor): { x: number; y: number } {
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

export function FlowCanvas(props: FlowCanvasProps) {
  const uid = Math.random().toString(36).slice(2, 8);
  const arrowId = `xm-flow-arrow-${uid}`;
  const arrowMutedId = `xm-flow-arrow-muted-${uid}`;
  // 注：连线路径全部由 props 派生，无需额外信号
  const links = createMemo(() => props.links ?? []);
  const safeLinkWidth = createMemo(() => {
    const raw = Number(props.linkWidth ?? 2);
    if (!Number.isFinite(raw) || raw <= 0) return 2;
    return Math.min(raw, 6);
  });
  const heightStyle = createMemo(() =>
    typeof props.height === 'number' ? `${props.height}px` : props.height ?? '100%',
  );

  // 注入一次性 keyframes（幂等，避免重复插入）
  onSettled(() => {
    if (typeof document === 'undefined') return;
    const id = 'xm-flow-canvas-keyframes';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
@keyframes xm-flow-dash { to { stroke-dashoffset: -32; } }
.xm-flow-dash { stroke-dasharray: 8 8; animation: xm-flow-dash 0.9s linear infinite; }
@media (prefers-reduced-motion: reduce) { .xm-flow-dash { animation: none; } }
`;
    document.head.appendChild(style);
    return () => style.remove();
  });

  return (
    <div
      class={`xm-flow-canvas relative w-full min-h-[160px] select-none ${props.class ?? ''}`}
      style={{ height: heightStyle() }}
    >
      <Show
        when={links().length > 0 || Boolean(props.draftLink)}
        fallback={
          <div class="absolute inset-0 flex items-center justify-center">
            {props.emptySlot}
          </div>
        }
      >
        <svg class="absolute inset-0 w-full h-full overflow-visible pointer-events-none" aria-hidden="true">
          <defs>
            <marker
              id={arrowId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--brand)" />
            </marker>
            <marker
              id={arrowMutedId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(var(--brand-rgb), 0.35)" />
            </marker>
          </defs>

          <For keyed={false} each={links()}>
            {(link) => {
              const path = createMemo(() => buildBezierPath(link().from, link().to));
              const mid = createMemo(() => pathMidpoint(link().from, link().to));
              return (
                <>
                  {/* 底层淡描边，增加立体感 */}
                  <path
                    d={path()}
                    fill="none"
                    stroke="rgba(var(--brand-rgb), 0.18)"
                    stroke-width={safeLinkWidth() + 4}
                    stroke-linecap="round"
                  />
                  {/* 主连线 */}
                  <path
                    d={path()}
                    fill="none"
                    stroke={link().active ? 'var(--brand)' : 'rgba(var(--brand-rgb), 0.55)'}
                    stroke-width={safeLinkWidth()}
                    stroke-linecap="round"
                    marker-end={link().active ? `url(#${arrowId})` : `url(#${arrowMutedId})`}
                  />
                  {/* 流动虚线（仅高亮链路） */}
                  <Show when={link().active !== false && (props.animated ?? true)}>
                    <path
                      class="xm-flow-dash"
                      d={path()}
                      fill="none"
                      stroke="var(--brand)"
                      stroke-width={safeLinkWidth() + 1}
                      stroke-linecap="round"
                      opacity="0.9"
                    />
                  </Show>
                  <Show when={link().label}>
                    <text
                      x={mid().x}
                      y={mid().y - 8}
                      text-anchor="middle"
                      class="text-[11px] pointer-events-none"
                      fill="var(--text-muted)"
                    >
                      {link().label}
                    </text>
                  </Show>
                  {/* 透明宽点击热区 + 端点拖拽手柄 */}
                  <Show when={props.onLinkClick || props.onLinkEndpointMouseDown}>
                    <path
                      d={path()}
                      fill="none"
                      stroke="transparent"
                      stroke-width="14"
                      class="pointer-events-auto cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        props.onLinkClick?.(link(), e);
                      }}
                    />
                  </Show>
                  <Show when={props.onLinkEndpointMouseDown}>
                    <circle
                      cx={link().to.x}
                      cy={link().to.y}
                      r="6"
                      fill="transparent"
                      class="pointer-events-auto cursor-grab active:cursor-grabbing"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        props.onLinkEndpointMouseDown?.(link(), 'to', e);
                      }}
                    />
                  </Show>
                </>
              );
            }}
          </For>
          <Show when={props.draftLink}>
            {(draft) => (
              <path
                d={buildBezierPath(draft().from, draft().to)}
                fill="none"
                stroke="var(--brand)"
                stroke-width={safeLinkWidth()}
                stroke-dasharray="5 5"
                stroke-linecap="round"
                marker-end={`url(#${arrowId})`}
                opacity="0.85"
              />
            )}
          </Show>
        </svg>
      </Show>
    </div>
  );
}

export default FlowCanvas;
