import { createEffect, createMemo, JSX, For, Show, createSignal } from '../utils/solidCompat';
export interface OrgNode {
  id: string
  name: string
  role: string
  avatar?: string
  children?: OrgNode[]
}

export interface OrgChartProps {
  data: OrgNode
  onNodeClick?: (node: OrgNode) => void
  showLine?: boolean
  class?: string
}

function OrgTreeNode(props: { 
  node: OrgNode
  onNodeClick?: (node: OrgNode) => void 
  showLine?: boolean
}) {
  const [collapsed, setCollapsed] = createSignal(false)
  const hasChildren = () => props.node.children && props.node.children.length > 0

  const toggleCollapse = (e: MouseEvent) => {
    e.stopPropagation()
    setCollapsed(!collapsed())
  }

  const showLine = () => props.showLine !== false

  return (
    <div class="flex flex-col items-center relative">
      {/* Node Card */}
      <div 
        onClick={() => props.onNodeClick && props.onNodeClick(props.node)}
        class={`px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 backdrop-blur-md shadow-md text-center min-w-[120px] max-w-[160px] relative transition-all duration-200 cursor-pointer select-none hover:scale-105 hover:border-[var(--brand-20)] hover:bg-[var(--brand-5)] hover:shadow-[0_0_12px_var(--brand-glow)] active:scale-95`}
      >
        {/* Avatar badge */}
        <Show 
          when={props.node.avatar}
          fallback={
            <div class="w-8 h-8 rounded-full bg-[var(--brand-20)] text-[var(--brand)] text-xs font-700 flex items-center justify-center mx-auto mb-1.5 border border-[var(--brand-20)] select-none">
              {props.node.name.slice(0, 1)}
            </div>
          }
        >
          <img src={props.node.avatar} class="w-8 h-8 rounded-full object-cover mx-auto mb-1.5 border border-slate-200 select-none pointer-events-none" />
        </Show>
        
        <div class="text-[11px] font-700 text-[var(--text-primary)] truncate">{props.node.name}</div>
        <div class="text-[9px] text-[var(--text-secondary)] font-medium mt-0.5 truncate">{props.node.role}</div>

        {/* Collapse toggle */}
        <Show when={hasChildren()}>
          <button 
            onClick={toggleCollapse}
            class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[var(--bg-card)] border border-[var(--border)] text-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--brand)] hover:border-[var(--brand-20)] transition-colors shadow-sm cursor-pointer z-10"
          >
            <span class={`transition-transform duration-200 ${collapsed() ? 'i-carbon-chevron-down rotate-180' : 'i-carbon-chevron-down'}`} />
          </button>
        </Show>
      </div>

      {/* Connection elements and sub-nodes */}
      <Show when={hasChildren() && !collapsed()}>
        {/* Top-down vertical stem from parent card */}
        <Show when={showLine()}>
          <div class="w-[1px] h-5 bg-slate-200" />
        </Show>
        <Show when={!showLine()}>
          <div class="h-5" />
        </Show>

        {/* Children node list row */}
        <div class="flex justify-center relative">
          <For keyed={false} each={props.node.children}>
            {(child, idx) => {
              const isFirst = createMemo(() => idx === 0);
              const isLast = createMemo(() => idx === (props.node.children!.length - 1));
              const isSingle = createMemo(() => props.node.children!.length === 1);

              return (
                <div class="flex flex-col items-center relative px-2 shrink-0 pt-5">
                  {/* Connection lines (Smart Rounded Corners) */}
                  <Show when={showLine()}>
                    <Show when={isSingle()}>
                      {/* Single child: only vertical line */}
                      <div class="w-[1px] h-5 bg-slate-200 absolute top-0 left-1/2 -translate-x-1/2" />
                    </Show>
                    <Show when={!isSingle()}>
                      <Show when={isFirst()}>
                        {/* ┌ First child: Top & Left border with Top-Left Radius */}
                        <div class="absolute top-0 right-0 w-[50%] h-5 border-t border-l border-slate-200 rounded-tl-lg" />
                      </Show>
                      <Show when={isLast()}>
                        {/* ┐ Last child: Top & Right border with Top-Right Radius */}
                        <div class="absolute top-0 left-0 w-[50%] h-5 border-t border-r border-slate-200 rounded-tr-lg" />
                      </Show>
                      <Show when={!isFirst() && !isLast()}>
                        {/* ┳ Middle child: Full horizontal bar & center vertical drop */}
                        <div class="absolute top-0 left-0 right-0 w-full h-[1px] bg-slate-200" />
                        <div class="w-[1px] h-5 bg-slate-200 absolute top-0 left-1/2 -translate-x-1/2" />
                      </Show>
                    </Show>
                  </Show>

                  {/* Recursively render next level node */}
                  <OrgTreeNode node={child()} onNodeClick={props.onNodeClick} showLine={props.showLine} />
                </div>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}

export function OrgChart(props: OrgChartProps) {
  return (
    <div class={`w-full overflow-x-auto py-6 px-4 flex justify-center scrollbar-thin ${props.class || ''}`}>
      <div class="w-fit min-w-full flex justify-center">
        <Show when={props.data}>
          {(root) => (
            <OrgTreeNode node={root()} onNodeClick={props.onNodeClick} showLine={props.showLine} />
          )}
        </Show>
      </div>
    </div>
  )
}
