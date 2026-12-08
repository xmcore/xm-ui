import { createSignal, Show, For } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { toast } from './Toast';
export interface ChatMessage {
  sender: 'user' | 'ai'
  text: string
}

export function XmProFeedbackHelp() {
  const [activeMode, setActiveMode] = createSignal<'diagnostics' | 'chat'>('diagnostics')
  const [diagnosing, setDiagnosing] = createSignal(false)

  // Diagnostic items
  const [diagItems, setDiagItems] = createSignal([
    { name: '集群物理网络 Ping 延时', status: 'idle', result: '' },
    { name: '系统 WebSocket 双向握手', status: 'idle', result: '' },
    { name: 'API Gateway 加密校验', status: 'idle', result: '' },
    { name: '本地 SSL 证书有效期', status: 'idle', result: '' }
  ])

  // Chat message list
  const [chatMessages, setChatMessages] = createSignal<ChatMessage[]>([
    { sender: 'ai', text: '您好！我是星码智能诊断助手。请问在系统使用过程中遇到了什么问题？' }
  ])
  const [chatInput, setChatInput] = createSignal('')

  const runDiagnostics = () => {
    setDiagnosing(true)
    
    // Set all to running
    setDiagItems(diagItems().map((item) => ({ ...item, status: 'running', result: '诊断中...' })))

    setTimeout(() => {
      setDiagItems([
        { name: '集群物理网络 Ping 延时', status: 'success', result: '12ms (极速)' },
        { name: '系统 WebSocket 双向握手', status: 'success', result: 'ESTABLISHED' },
        { name: 'API Gateway 加密校验', status: 'success', result: 'RSA_2048 OK' },
        { name: '本地 SSL 证书有效期', status: 'warning', result: '14天内将过期' }
      ])
      setDiagnosing(false)
      toast.success('系统物理诊断运行完成，发现一处警告。')
    }, 1800)
  }

  const handleSendMessage = () => {
    const text = chatInput().trim()
    if (!text) return

    setChatMessages([...chatMessages(), { sender: 'user', text }])
    setChatInput('')

    // Simulate AI response
    setTimeout(() => {
      let reply = '抱歉，我未能完全理解您的提问。您可以尝试描述具体的错误码，或者一键提交工单给物理客服。'
      if (text.includes('证书') || text.includes('ssl')) {
        reply = '检测到您本地的 SSL 证书即将于 14 天内到期。建议前往「系统设置 ➔ API 密钥与证书管理」开启自动轮播更新。'
      } else if (text.includes('慢') || text.includes('卡')) {
        reply = '如果您感觉界面加载缓慢，请尝试在左下角点击「自助物理诊断」测试您到物理网关的 Ping 延时。'
      }
      setChatMessages((prev) => [...prev, { sender: 'ai', text: reply }])
    }, 800)
  }

  return (
    <div class="space-y-6 w-full text-left">
      {/* 模式选择 */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl backdrop-blur-md">
        <div class="flex border border-[var(--border)] rounded-xl overflow-hidden text-xs font-600 bg-[rgba(255,255,255,0.05)]">
          <button
            onClick={() => setActiveMode('diagnostics')}
            class={`px-4 py-2 transition-all ${
              activeMode() === 'diagnostics' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            一键自助物理诊断
          </button>
          <button
            onClick={() => setActiveMode('chat')}
            class={`px-4 py-2 transition-all ${
              activeMode() === 'chat' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            大模型 AI 诊断助手
          </button>
        </div>
        <p class="text-xs text-[var(--text-secondary)]">为您诊断排除网络链路、密钥及证书异常</p>
      </div>

      {/* 1. 一键诊断面板 */}
      <Show when={activeMode() === 'diagnostics'}>
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <Card variant="glass" class="md:col-span-8 p-6 space-y-4">
            <div class="flex justify-between items-center border-b border-[var(--border)] pb-3">
              <h3 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">系统物理指标检测</h3>
              <Button variant="primary" size="sm" onClick={runDiagnostics} loading={diagnosing()}>
                开始全面体检
              </Button>
            </div>

            <div class="divide-y divide-[var(--border)]">
              <For keyed={false} each={diagItems()}>
                {(item) => (
                  <div class="flex justify-between items-center py-3 text-xs">
                    <span class="font-600 text-[var(--text-primary)]">{item().name}</span>
                    <div class="flex items-center gap-2">
                      <Show when={item().status === 'running'}>
                        <span class="animate-spin i-carbon-renew text-base text-[var(--brand)]" />
                      </Show>
                      <Show when={item().status === 'success'}>
                        <span class="i-carbon-checkmark-filled text-emerald-500 text-sm" />
                      </Show>
                      <Show when={item().status === 'warning'}>
                        <span class="i-carbon-warning-filled text-amber-500 text-sm" />
                      </Show>
                      <span
                        class={`font-mono font-600 ${
                          item().status === 'success'
                            ? 'text-emerald-400'
                            : item().status === 'warning'
                            ? 'text-amber-400'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {item().result || '未检测'}
                      </span>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </Card>

          <Card variant="glass" class="md:col-span-4 p-5 space-y-4 flex flex-col justify-between h-full">
            <div class="space-y-3">
              <h4 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">诊断报告导出</h4>
              <p class="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                如果您需要人工客服的介入，您可以一键下载带有加密签名标记的本地客户端物理运行环境 JSON 数据包。
              </p>
            </div>
            <Button
              class="w-full mt-4"
              disabled={diagItems().every((i) => i.status === 'idle')}
              onClick={() => toast.success('已下载诊断数据包: xm_diagnostic_report.json')}
            >
              导出 JSON 诊断包
            </Button>
          </Card>
        </div>
      </Show>

      {/* 2. AI 诊断对话 */}
      <Show when={activeMode() === 'chat'}>
        <Card variant="glass" class="p-5 flex flex-col h-[400px] justify-between">
          <div class="flex-1 overflow-y-auto space-y-3 mb-4 pr-1">
            <For keyed={false} each={chatMessages()}>
              {(msg) => (
                <div class={`flex ${msg().sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    class={`p-3 rounded-2xl text-xs max-w-[70%] leading-relaxed ${
                      msg().sender === 'user'
                        ? 'bg-[var(--brand)] text-white rounded-tr-none'
                        : 'bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] text-[var(--text-primary)] rounded-tl-none'
                    }`}
                  >
                    {msg().text}
                  </div>
                </div>
              )}
            </For>
          </div>

          <div class="flex gap-2 border-t border-[var(--border)] pt-3 select-none">
            <Input
              placeholder="请在此描述您在使用过程中遇到的问题（如：SSL 证书怎么更新？）..."
              value={chatInput()}
              onInput={(e) => setChatInput(e.currentTarget.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              size="md"
              class="flex-1"
            />
            <Button variant="primary" onClick={handleSendMessage}>
              发送
            </Button>
          </div>
        </Card>
      </Show>
    </div>
  )
}
