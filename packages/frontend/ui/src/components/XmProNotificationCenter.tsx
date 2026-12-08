import { createSignal, createMemo, Show, For, Switch } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { toast } from './Toast';
export interface NotificationItem {
  id: number
  title: string
  desc: string
  time: string
  type: 'alert' | 'message' | 'task'
  unread: boolean
}

export function XmProNotificationCenter() {
  const [activeTab, setActiveTab] = createSignal<'notifications' | 'channels'>('notifications')
  const [filterType, setFilterType] = createSignal<'all' | 'alert' | 'message' | 'task'>('all')

  // Notification items state
  const [items, setItems] = createSignal<NotificationItem[]>([
    { id: 1, title: '【高危警报】物理服务器集群 CPU 负载超限', desc: '物理节点 ip_10.0.4.88 当前 CPU 使用率已达到 97.4%，建议执行扩容轮转操作。', time: '5分钟前', type: 'alert', unread: true },
    { id: 2, title: '用户订单付款通知', desc: '用户 ID_8829140 已通过 微信支付 成功订阅星码专业版包月套餐。', time: '12分钟前', type: 'message', unread: true },
    { id: 3, title: '新审核工作流提醒', desc: '您有一个关于「采购算力扩充节点」的工单正等待签字同意。', time: '1小时前', type: 'task', unread: false }
  ])

  // Channel toggles state
  const [channels, setChannels] = createSignal([
    { event: '系统物理高危警报', web: true, sms: true, email: true, webhook: true },
    { event: '账单与充值付款通知', web: true, sms: false, email: true, webhook: true },
    { event: '审批与工单提请待办', web: true, sms: false, email: false, webhook: false }
  ])

  const filteredItems = createMemo(() => {
    return items().filter((item) => {
      return filterType() === 'all' || item.type === filterType()
    })
  })

  const markAllRead = () => {
    const updated = items().map((item) => ({ ...item, unread: false }))
    setItems(updated)
    toast.success('已全部标记为已读')
  }

  const toggleRead = (id: number) => {
    const updated = items().map((item) => {
      if (item.id === id) {
        return { ...item, unread: !item.unread }
      }
      return item
    })
    setItems(updated)
  }

  const deleteItem = (id: number) => {
    setItems(items().filter((item) => item.id !== id))
    toast.info('通知已移出收件箱')
  }

  const handleChannelToggle = (index: number, channelKey: 'web' | 'sms' | 'email' | 'webhook') => {
    const updated = [...channels()]
    const row = { ...updated[index] }
    row[channelKey] = !row[channelKey]
    updated[index] = row
    setChannels(updated)
    toast.success('触达通道推送配置已更新')
  }

  return (
    <div class="space-y-6 w-full text-left">
      {/* 顶部标签切换 */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl backdrop-blur-md">
        <div class="flex border border-[var(--border)] rounded-xl overflow-hidden text-xs font-600 bg-[rgba(255,255,255,0.05)]">
          <button
            onClick={() => setActiveTab('notifications')}
            class={`px-4 py-2 transition-all ${
              activeTab() === 'notifications' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            通知收件箱 ({items().filter((i) => i.unread).length})
          </button>
          <button
            onClick={() => setActiveTab('channels')}
            class={`px-4 py-2 transition-all ${
              activeTab() === 'channels' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            多通道触达管理
          </button>
        </div>
        <p class="text-xs text-[var(--text-secondary)] font-500">统一消息推送与多介质路由控制心</p>
      </div>

      {/* 1. 通知收件箱 */}
      <Show when={activeTab() === 'notifications'}>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* 左侧类型过滤器 (3/12) */}
          <div class="md:col-span-3 space-y-2">
            <For keyed={false} each={[
              { id: 'all', label: '全部消息', icon: 'i-carbon-notification' },
              { id: 'alert', label: '高危警报', icon: 'i-carbon-warning-alt-filled' },
              { id: 'message', label: '交易通知', icon: 'i-carbon-email' },
              { id: 'task', label: '待办任务', icon: 'i-carbon-task' }
            ]}>
              {(filter) => (
                <button
                  onClick={() => setFilterType(filter().id as any)}
                  class={`w-full p-3 rounded-xl border text-xs font-600 transition-all flex items-center justify-between cursor-pointer outline-none ${
                    filterType() === filter().id
                      ? 'bg-[var(--brand-10)] border-[var(--brand)] text-[var(--brand)] font-bold'
                      : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
                  }`}
                >
                  <div class="flex items-center gap-2.5">
                    <span class={`${filter().icon} text-sm`} />
                    <span>{filter().label}</span>
                  </div>
                  <Show when={items().filter((i) => (filter().id === 'all' || i.type === filter().id) && i.unread).length > 0}>
                    <span class="w-2 h-2 rounded-full bg-rose-500" />
                  </Show>
                </button>
              )}
            </For>
            <div class="pt-4">
              <Button size="sm" class="w-full" onClick={markAllRead}>
                全部标记为已读
              </Button>
            </div>
          </div>

          {/* 右侧通知流列表 (9/12) */}
          <div class="md:col-span-9">
            <Card variant="glass" class="p-5 space-y-4">
              <div class="space-y-3">
                <For keyed={false} each={filteredItems()}>
                  {(item) => (
                    <div
                      onClick={() => toggleRead(item().id)}
                      class={`p-4 rounded-xl border transition-all flex justify-between gap-4 cursor-pointer relative overflow-hidden group ${
                        item().unread
                          ? 'border-[var(--brand)] bg-[var(--brand-5)] shadow-[0_0_12px_rgba(47,126,246,0.05)]'
                          : 'border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.05)] hover:border-[rgba(255,255,255,0.1)]'
                      }`}
                    >
                      <div class="flex items-start gap-3">
                        <span
                          class={`text-lg p-2 rounded-full ${
                            item().type === 'alert'
                              ? 'bg-[rgba(244,63,94,0.1)] text-rose-400 border border-[rgba(244,63,94,0.2)]'
                              : item().type === 'message'
                              ? 'bg-[rgba(59,130,246,0.1)] text-blue-400 border border-[rgba(59,130,246,0.2)]'
                              : 'bg-[rgba(245,158,11,0.1)] text-amber-400 border border-[rgba(245,158,11,0.2)]'
                          }`}
                        >
                          <span
                            class={
                              item().type === 'alert'
                                ? 'i-carbon-warning'
                                : item().type === 'message'
                                ? 'i-carbon-email'
                                : 'i-carbon-task'
                            }
                          />
                        </span>
                        <div class="space-y-1">
                          <h4 class="font-600 text-xs text-[var(--text-primary)]">{item().title}</h4>
                          <p class="text-[11px] text-[var(--text-secondary)] leading-relaxed">{item().desc}</p>
                          <span class="text-[9px] text-[var(--text-muted)] inline-block mt-1">{item().time}</span>
                        </div>
                      </div>
                      <div class="flex flex-col justify-between items-end gap-4">
                        <Show when={item().unread}>
                          <span class="w-2.5 h-2.5 rounded-full bg-[var(--brand)] shadow-[0_0_8px_var(--brand)]" />
                        </Show>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteItem(item().id)
                          }}
                          class="opacity-0 group-hover:opacity-100 transition-opacity text-xs text-rose-400 hover:text-rose-300 p-1.5"
                          title="删除通知"
                        >
                          <span class="i-carbon-trash-can" />
                        </button>
                      </div>
                    </div>
                  )}
                </For>
                <Show when={filteredItems().length === 0}>
                  <div class="text-center py-12 text-xs text-[var(--text-muted)]">
                    收件箱没有任何未读或已读的消息通知
                  </div>
                </Show>
              </div>
            </Card>
          </div>
        </div>
      </Show>

      {/* 2. 多通道配置面 */}
      <Show when={activeTab() === 'channels'}>
        <Card variant="glass" class="p-6 overflow-x-auto">
          <table class="w-full text-xs border-collapse min-w-[600px]">
            <thead>
              <tr class="bg-[rgba(255,255,255,0.05)] border-b border-[var(--border)] text-[var(--text-secondary)] font-600">
                <th class="p-3 text-left">通知事件类型</th>
                <th class="p-3 text-center">Web 弹窗</th>
                <th class="p-3 text-center">短信 (SMS)</th>
                <th class="p-3 text-center">电子邮件</th>
                <th class="p-3 text-center">Webhook 回调</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <For keyed={false} each={channels()}>
                {(row, rowIndex) => (
                  <tr class="hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                    <td class="p-3 font-600 text-[var(--text-primary)]">{row().event}</td>
                    <For keyed={false} each={['web', 'sms', 'email', 'webhook'] as const}>
                      {(channelKey) => (
                        <td class="p-3 text-center">
                          <div class="inline-flex justify-center">
                            <Switch
                              checked={row()[channelKey()]}
                              onChange={() => handleChannelToggle(rowIndex, channelKey())}
                            />
                          </div>
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </Card>
      </Show>
    </div>
  )
}
