import { createSignal, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { toast } from './Toast';
/**
 * XmProAsyncExport — 异步数据导出与任务托盘组件
 *
 * 提供后台高吞吐量数据导出异步任务的历史列表查看、任务下载，以及右下角浮动的小型任务打包进度托盘。
 */

export function XmProAsyncExport() {
  const [tasks, setTasks] = createSignal([
    { id: 'EXP-908', name: '全渠道交易流水详情表 (2026-Q1)', size: '42.8 MB', rows: 124800, status: 'completed', progress: 100, date: '2026-05-26 18:04' },
    { id: 'EXP-897', name: '全网故障排查探针物理日志导出', size: '1.2 GB', rows: 8400000, status: 'completed', progress: 100, date: '2026-05-24 10:15' },
    { id: 'EXP-852', name: '违规账号审计列表', size: '124 KB', rows: 320, status: 'failed', progress: 0, date: '2026-05-20 14:02' }
  ])

  const [activeTrayTask, setActiveTrayTask] = createSignal<{ name: string; progress: number } | null>(null)

  const handleStartExport = () => {
    if (activeTrayTask()) {
      toast.warning('当前已有导出任务正在队列中，请等待完成')
      return
    }

    const taskName = '全球商户名录字典 (全量备份)'
    setActiveTrayTask({ name: taskName, progress: 0 })
    toast.success('后台异步导出任务已提交调度。')

    const interval = setInterval(() => {
      setActiveTrayTask(prev => {
        if (!prev) return null
        const nextProgress = prev.progress + 20
        if (nextProgress >= 100) {
          clearInterval(interval)
          // 追加到历史
          setTasks([
            {
              id: 'EXP-' + Math.floor(Math.random() * 900 + 100),
              name: taskName,
              size: '14.2 MB',
              rows: 45000,
              status: 'completed',
              progress: 100,
              date: new Date().toISOString().replace('T', ' ').substring(0, 16)
            },
            ...tasks()
          ])
          // 延迟关闭托盘
          setTimeout(() => setActiveTrayTask(null), 1000)
          toast.success('任务 [' + taskName + '] 已离线导出打包完成，可以立即下载。')
          return { name: taskName, progress: 100 }
        }
        return { name: taskName, progress: nextProgress }
      })
    }, 400)
  }

  const handleDownload = (name: string) => {
    toast.success(`文件 [${name}] 已成功拉取并触发浏览器下载`)
  }

  return (
    <div class="space-y-6 text-left relative min-h-[350px]">
      {/* 顶部控制栏 */}
      <div class="flex justify-between items-center bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] p-4 rounded-xl">
        <div>
          <h3 class="text-xs font-700 text-[var(--text-primary)]">异步数据离线打包中心</h3>
          <p class="text-[10px] text-[var(--text-muted)] mt-0.5">针对超大批量实体（十万级以上），系统自动交由异步离线队列导出以防浏览器崩溃</p>
        </div>
        <Button variant="primary" size="sm" onClick={handleStartExport}>
          <span class="i-carbon-download mr-1" /> 新建导出任务
        </Button>
      </div>

      {/* 历史导出列表 */}
      <Card variant="glass" class="p-5 space-y-4">
        <span class="text-xs font-600 text-[var(--text-secondary)]">导出任务历史 (最近30天)</span>

        <div class="border border-[var(--border)] rounded-xl overflow-x-auto text-xs">
          <div class="min-w-[600px] divide-y divide-[var(--border)]">
          <div class="grid grid-cols-12 p-3 bg-[rgba(255,255,255,0.05)] font-700 text-[var(--text-secondary)] gap-2 whitespace-nowrap">
            <span class="col-span-2">任务编号</span>
            <span class="col-span-3">文件名称</span>
            <span class="col-span-2">涉及条数</span>
            <span class="col-span-1">大小</span>
            <span class="col-span-2">状态</span>
            <span class="col-span-2">操作</span>
          </div>

          <For keyed={false} each={tasks()}>
            {(task) => (
              <div class="grid grid-cols-12 p-3 items-center gap-2 hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                <code class="col-span-2 font-mono text-[10px] text-teal-500 select-all whitespace-nowrap">{task().id}</code>
                <span class="col-span-3 font-600 text-[var(--text-primary)] truncate" title={task().name}>{task().name}</span>
                <span class="col-span-2 font-mono whitespace-nowrap">{task().rows.toLocaleString()} 行</span>
                <span class="col-span-1 text-[var(--text-muted)] whitespace-nowrap">{task().size}</span>
                <span class="col-span-2 whitespace-nowrap">
                  <span class={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                    task().status === 'completed' 
                      ? 'bg-[rgba(16,185,129,0.1)] text-emerald-600 border border-[rgba(16,185,129,0.25)]' 
                      : 'bg-[rgba(244,63,94,0.1)] text-rose-600 border border-[rgba(244,63,94,0.25)]'
                  }`}>
                    {task().status === 'completed' ? '导出成功' : '导出失败'}
                  </span>
                </span>
                <span class="col-span-2 whitespace-nowrap">
                  <Show when={task().status === 'completed'}>
                    <Button size="sm" variant="outline" onClick={() => handleDownload(task().name)}>
                      下载
                    </Button>
                  </Show>
                </span>
              </div>
            )}
          </For>
          </div>
        </div>
      </Card>

      {/* 右下角悬浮的任务执行进度托盘 */}
      <Show when={activeTrayTask()}>
        <div class="fixed bottom-6 right-6 z-50 w-72 animate-in slide-in-from-bottom-4 duration-300">
          <Card variant="glass" class="p-4 border-[rgba(var(--brand-rgb),0.3)] shadow-[0_0_20px_rgba(var(--brand-rgb),0.2)] space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-ping" />
                离线大文件打包中...
              </span>
              <span class="text-[10px] font-mono text-[var(--brand)] font-bold">{activeTrayTask()?.progress}%</span>
            </div>

            <div class="space-y-1">
              <p class="text-[10px] text-[var(--text-muted)] truncate font-medium">{activeTrayTask()?.name}</p>
              {/* 进度条轨道 */}
              <div class="h-1.5 w-full bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden border border-[rgba(255,255,255,0.05)]">
                <div 
                  class="h-full bg-[var(--brand)] rounded-full transition-all duration-300"
                  style={{ width: `${activeTrayTask()?.progress}%` }}
                />
              </div>
            </div>
          </Card>
        </div>
      </Show>
    </div>
  )
}
