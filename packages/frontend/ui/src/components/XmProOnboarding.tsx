import { createSignal, Show, For } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Tour } from './Tour';
import { toast } from './Toast';
export function XmProOnboarding() {
  const [openTour, setOpenTour] = createSignal(false)
  const [activeStep, setActiveStep] = createSignal(0)
  
  // Checklist tasks
  const [tasks, setTasks] = createSignal([
    { id: 1, text: '创建第一个物理计算集群节点', completed: true },
    { id: 2, text: '配置系统 API 密钥授权范围', completed: false },
    { id: 3, text: '发起首次 Webhook 回调 Ping 测试', completed: false }
  ])

  let btnRef1!: HTMLButtonElement
  let btnRef2!: HTMLButtonElement

  const steps = () => [
    {
      title: '第 1/2 步: 主控制中心',
      description: '点击此按钮可一键唤起自动物理节点分析。',
      target: () => btnRef1
    },
    {
      title: '第 2/2 步: 密钥与设置',
      description: '点击此按钮管理 API Key 生命周期及 Webhook。',
      target: () => btnRef2
    }
  ]

  const handleStartTour = () => {
    setOpenTour(true)
    toast.info('新手交互式向导漫游已开启。')
  }

  const handleCompleteTask = (id: number) => {
    const updated = tasks().map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed }
      }
      return t
    })
    setTasks(updated)
    if (updated.every(t => t.completed)) {
      toast.success('恭喜！您已成功完成全部新手训练任务项。')
    }
  }

  return (
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start w-full text-left relative">
      {/* 左侧：任务核对清单 (4/12) */}
      <div class="md:col-span-5 space-y-4">
        <Card variant="glass" class="p-5 space-y-4">
          <div class="space-y-1">
            <h3 class="text-sm font-700 text-[var(--text-primary)]">新手引导任务清单</h3>
            <p class="text-xs text-[var(--text-secondary)]">完成基础设置以激活完整集群云联功能</p>
          </div>

          {/* 进度条 */}
          <div class="space-y-1">
            <div class="flex justify-between text-[10px] text-[var(--text-muted)] font-600">
              <span>任务进度</span>
              <span>
                {tasks().filter((t) => t.completed).length} / {tasks().length}
              </span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-[rgba(255,255,255,0.1)] overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-[var(--brand)] to-teal-400 transition-all duration-300"
                style={{ width: `${(tasks().filter((t) => t.completed).length / tasks().length) * 100}%` }}
              />
            </div>
          </div>

          <div class="divide-y divide-[var(--border)]">
            <For keyed={false} each={tasks()}>
              {(task) => (
                <div
                  onClick={() => handleCompleteTask(task().id)}
                  class="flex items-center gap-3 py-3 cursor-pointer select-none group"
                >
                  <span
                    class={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] transition-all ${
                      task().completed
                        ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.3)] text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
                        : 'border-[var(--border)] text-[var(--text-muted)] group-hover:border-[var(--border-subtle)] bg-[rgba(255,255,255,0.05)]'
                    }`}
                  >
                    <Show when={task().completed}>
                      <span class="i-carbon-checkmark" />
                    </Show>
                  </span>
                  <span
                    class={`text-xs transition-all ${
                      task().completed ? 'text-[var(--text-muted)] line-through' : 'text-[var(--text-primary)] font-500'
                    }`}
                  >
                    {task().text}
                  </span>
                </div>
              )}
            </For>
          </div>

          <Button variant="primary" class="w-full" onClick={handleStartTour}>
            <span class="i-carbon-navigation mr-1.5" /> 开始交互式漫游
          </Button>
        </Card>
      </div>

      {/* 右侧：交互式定位目标展示 (7/12) */}
      <div class="md:col-span-7">
        <Card variant="glass" class="p-6 space-y-6">
          <div class="space-y-1">
            <h3 class="text-sm font-700 text-[var(--text-primary)]">集群操作面板模拟区</h3>
            <p class="text-xs text-[var(--text-secondary)]">此处的按钮已被注入为漫游目标节点，开启漫游后请根据指引查看。</p>
          </div>

          <div class="p-12 rounded-2xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] flex flex-wrap gap-4 justify-center items-center">
            <Button ref={btnRef1} id="onboarding-btn-1" onClick={() => toast.info('触发了物理指标分析')}>
              指标分析中心
            </Button>
            <Button ref={btnRef2} id="onboarding-btn-2" variant="primary" onClick={() => toast.info('打开了密钥设置面板')}>
              密钥与设置面板
            </Button>
          </div>
        </Card>
      </div>

      {/* 漫游中心浮层 */}
      <Tour
        open={openTour()}
        steps={steps()}
        onClose={() => {
          setOpenTour(false)
          toast.success('漫游引导全部顺利完成！')
        }}
      />
    </div>
  )
}
