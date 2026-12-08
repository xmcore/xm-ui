import { onSettled, JSX, For, Show, createSignal } from '../utils/solidCompat';
export interface HeatmapItem {
  date?: string
  count: number
  label?: string
}

export interface HeatmapProps {
  data?: HeatmapItem[]
  cols?: number
  rows?: number
  onClick?: (item: HeatmapItem) => void
  class?: string
}

export function Heatmap(props: HeatmapProps) {
  const columns = () => props.cols || 24
  const rowsCount = () => props.rows || 7
  const [gridData, setGridData] = createSignal<HeatmapItem[][]>([])
  const [tooltip, setTooltip] = createSignal<{ x: number; y: number; text: string; show: boolean }>({
    x: 0,
    y: 0,
    text: '',
    show: false
  })
  
  let containerRef: HTMLDivElement | undefined

  onSettled(() => {
    // Generate default/mock heat matrix if data is not provided
    const cols = columns()
    const rCount = rowsCount()
    const matrix: HeatmapItem[][] = []

    if (props.data && props.data.length > 0) {
      // Chunk data into columns
      for (let c = 0; c < cols; c++) {
        const colArr: HeatmapItem[] = []
        for (let r = 0; r < rCount; r++) {
          const dataIdx = c * rCount + r
          const fallbackCount = Math.floor(Math.pow(Math.random(), 3) * 12) // simulate normal distributions
          colArr.push(props.data[dataIdx] || { count: fallbackCount, label: `项 ${dataIdx}` })
        }
        matrix.push(colArr)
      }
    } else {
      // Mock contributions mapping
      const now = new Date()
      for (let c = 0; c < cols; c++) {
        const colArr: HeatmapItem[] = []
        for (let r = 0; r < rCount; r++) {
          const dayOffset = (cols - 1 - c) * rCount + (rCount - 1 - r)
          const date = new Date(now.getTime() - dayOffset * 24 * 60 * 60 * 1000)
          const dateStr = date.toISOString().split('T')[0]
          
          // Generate realistic sparse patterns
          const isWeekend = r === 0 || r === 6
          const baseRand = Math.random()
          let count = 0
          if (baseRand > 0.4) {
            count = Math.floor(Math.pow(Math.random(), 2) * (isWeekend ? 4 : 12))
          }
          
          colArr.push({
            date: dateStr,
            count,
            label: `${dateStr} : ${count} 次操作`
          })
        }
        matrix.push(colArr)
      }
    }
    setGridData(matrix)
  })

  const getCellClass = (count: number) => {
    if (count === 0) return 'bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.02)] hover:bg-[rgba(255,255,255,0.1)]'
    if (count < 3) return 'bg-[var(--brand-20)] border border-[rgba(var(--brand-rgb),0.05)] hover:bg-[rgba(var(--brand-rgb),0.35)]'
    if (count < 6) return 'bg-[rgba(var(--brand-rgb),0.5)] border border-[rgba(var(--brand-rgb),0.1)] hover:bg-[rgba(var(--brand-rgb),0.65)]'
    if (count < 9) return 'bg-[rgba(var(--brand-rgb),0.8)] border border-[rgba(var(--brand-rgb),0.15)] hover:bg-[rgba(var(--brand-rgb),0.9)]'
    return 'bg-[var(--brand)] border border-[rgba(var(--brand-rgb),0.3)] hover:brightness-110 shadow-[0_0_6px_var(--brand-glow)]'
  }

  const handleMouseEnter = (e: MouseEvent, item: HeatmapItem) => {
    if (!containerRef) return
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const containerRect = containerRef.getBoundingClientRect()
    
    // Position tooltip relative to containerRef
    const x = rect.left - containerRect.left + rect.width / 2
    const y = rect.top - containerRect.top
    
    setTooltip({
      x,
      y,
      text: item.label || (item.date ? `${item.date} : ${item.count} 次提交` : `数量: ${item.count}`),
      show: true
    })
  }

  const handleMouseLeave = () => {
    setTooltip(prev => ({ ...prev, show: false }))
  }

  return (
    <div 
      ref={containerRef}
      class={`relative p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] backdrop-blur-md flex flex-col w-fit select-none ${props.class || ''}`}
    >
      <div class="flex gap-1.5 overflow-x-auto p-1 max-w-full">
        {/* Row indicators on left */}
        <div class="flex flex-col justify-between text-[8px] text-[var(--text-muted)] py-0.5 select-none pr-1 uppercase font-700">
          <span>周一</span>
          <span>周三</span>
          <span>周五</span>
        </div>
        
        {/* Columns grid */}
        <For keyed={false} each={gridData()}>
          {(column) => (
            <div class="flex flex-col gap-1.5 shrink-0">
              <For keyed={false} each={column()}>
                {(item) => (
                  <div
                    onClick={() => props.onClick && props.onClick(item())}
                    onMouseEnter={(e) => handleMouseEnter(e, item())}
                    onMouseLeave={handleMouseLeave}
                    class={`w-2.5 h-2.5 rounded-[2px] cursor-pointer transition-all duration-150 hover:scale-130 hover:z-10
                      ${getCellClass(item().count)}`}
                  />
                )}
              </For>
            </div>
          )}
        </For>
      </div>

      {/* Built-in high-fidelity tooltip */}
      <Show when={tooltip().show}>
        <div
          style={{ 
            left: `${tooltip().x}px`, 
            top: `${tooltip().y}px`,
            transform: 'translate3d(-50%, -100%, 0) translateY(-6px)'
          }}
          class="absolute z-50 pointer-events-none px-2 py-1 rounded-md bg-[rgba(0,0,0,0.9)] border border-[rgba(255,255,255,0.1)] text-[9px] text-white shadow-xl whitespace-nowrap transition-transform duration-100 ease-out font-bold font-mono"
        >
          {tooltip().text}
        </div>
      </Show>

      {/* Grid Legend bar */}
      <div class="flex justify-between items-center text-[8px] text-[var(--text-muted)] mt-3 font-700 px-1 select-none">
        <span>少</span>
        <div class="flex gap-1 items-center">
          <div class="w-2 h-2 rounded-[1px] bg-[rgba(255,255,255,0.05)]" />
          <div class="w-2 h-2 rounded-[1px] bg-[var(--brand-20)]" />
          <div class="w-2 h-2 rounded-[1px] bg-[rgba(var(--brand-rgb),0.5)]" />
          <div class="w-2 h-2 rounded-[1px] bg-[rgba(var(--brand-rgb),0.8)]" />
          <div class="w-2 h-2 rounded-[1px] bg-[var(--brand)]" />
        </div>
        <span>多</span>
      </div>
    </div>
  )
}
