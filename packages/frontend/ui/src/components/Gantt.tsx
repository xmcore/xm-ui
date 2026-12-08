import { createSignal, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
export interface GanttTask {
  id: string
  name: string
  progress: number
  startDay: number
  duration: number
  color?: string
}

export interface GanttProps {
  tasks?: GanttTask[]
  title?: string
  readonly?: boolean
  class?: string
}

export function Gantt(props: GanttProps) {
  const [tasks, setTasks] = createSignal<GanttTask[]>(props.tasks || [
    { id: '1', name: '需求规格评审与对齐', progress: 90, startDay: 0, duration: 3, color: 'bg-blue-500' },
    { id: '2', name: '微光玻璃态核心样式重塑', progress: 60, startDay: 2, duration: 4, color: 'bg-purple-500' },
    { id: '3', name: '全终端编译链路调试', progress: 30, startDay: 4, duration: 5, color: 'bg-pink-500' },
    { id: '4', name: '验收与大版本上线', progress: 0, startDay: 8, duration: 2, color: 'bg-emerald-500' }
  ])

  let activeTaskId: string | null = null
  let startX = 0
  let initialStartDay = 0
  let dragType: 'move' | 'resize' = 'move'

  const handleMouseDown = (taskId: string, type: 'move' | 'resize', e: MouseEvent) => {
    if (props.readonly) return
    e.stopPropagation()
    activeTaskId = taskId
    startX = e.clientX
    dragType = type
    
    const task = tasks().find(t => t.id === taskId)
    if (task) {
      initialStartDay = dragType === 'move' ? task.startDay : task.duration
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (!activeTaskId) return
    const deltaX = e.clientX - startX
    const dayDelta = Math.round(deltaX / 24)

    setTasks(prev => prev.map(t => {
      if (t.id === activeTaskId) {
        if (dragType === 'move') {
          return {
            ...t,
            startDay: Math.max(0, Math.min(10, initialStartDay + dayDelta))
          }
        } else {
          return {
            ...t,
            duration: Math.max(1, Math.min(10 - t.startDay, initialStartDay + dayDelta))
          }
        }
      }
      return t
    }))
  }

  const handleMouseUp = () => {
    activeTaskId = null
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
  }

  return (
    <Card variant="glass" class={`p-4 flex flex-col w-full text-left overflow-hidden ${props.class || ''}`}>
      <div class="flex border-b border-[var(--border)] pb-2 mb-3 text-[9px] font-bold text-[var(--text-muted)] select-none uppercase tracking-wider">
        <div class="w-1/3">{props.title || '任务计划与工作项'}</div>
        <div class="w-2/3 flex justify-between pr-2">
          <span>周一</span>
          <span>周二</span>
          <span>周三</span>
          <span>周四</span>
          <span>周五</span>
          <span>周六</span>
          <span>周日</span>
          <span>下周</span>
        </div>
      </div>

      <div class="space-y-3.5">
        <For keyed={false} each={tasks()}>
          {(task) => (
            <div class="flex items-center text-[10px] font-medium text-[var(--text-secondary)]">
              <div class="w-1/3 pr-2 min-w-0">
                <div class="truncate text-[var(--text-primary)] font-semibold">{task().name}</div>
                <div class="text-[8px] text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                  进度: <strong class="text-[var(--brand)]">{task().progress}%</strong>
                  <span class="inline-block w-8 h-1 bg-[rgba(226,232,240,0.5)] rounded overflow-hidden">
                    <span class="block h-full bg-[var(--brand)]" style={{ width: `${task().progress}%` }} />
                  </span>
                </div>
              </div>

              <div class="w-2/3 relative h-6 bg-[rgba(241,245,249,0.5)] border border-[rgba(226,232,240,0.5)] rounded-lg overflow-visible">
                <div class="absolute inset-0 flex justify-between pointer-events-none opacity-10">
                  <For each={Array.from({ length: 11 })} keyed={false}>
                    {() => <div class="w-[1px] h-full bg-slate-300" />}
                  </For>
                </div>

                <div 
                  class={`absolute top-1 bottom-1 rounded-md ${props.readonly ? '' : 'cursor-grab active:cursor-grabbing'} flex items-center justify-between px-1.5 shadow-[0_0_8px_rgba(47,126,246,0.15)] ${task().color || 'bg-[var(--brand)]'}`}
                  style={{
                    left: `${task().startDay * 24}px`,
                    width: `${task().duration * 24}px`
                  }}
                  onMouseDown={(e) => handleMouseDown(task().id, 'move', e)}
                >
                  <span class="text-[8px] font-black text-white truncate select-none">
                    {task().duration}天
                  </span>

                  <Show when={!props.readonly}>
                    <div 
                      class="w-1.5 h-3/4 bg-[rgba(255,255,255,0.3)] rounded-sm cursor-col-resize hover:bg-[rgba(255,255,255,0.6)] transition-colors shrink-0"
                      onMouseDown={(e) => handleMouseDown(task().id, 'resize', e)}
                    />
                  </Show>
                </div>
              </div>
            </div>
          )}
        </For>
      </div>
    </Card>
  )
}
