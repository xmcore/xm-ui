import { createSignal, Show, For, Switch } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Terminal, TerminalLine } from './Terminal';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'
export function XmProSettings() {
  const [activeCategory, setActiveCategory] = createSignal('general')
  const [showKeyModal, setShowKeyModal] = createSignal(false)
  const [generatedKey, setGeneratedKey] = createSignal('')
  const [pinging, setPinging] = createSignal(false)
  const [unsaved, setUnsaved] = createSignal(false)

  // Form states
  const [siteName, setSiteName] = createSignal('星码物理云联平台')
  const [securityScan, setSecurityScan] = createSignal(true)
  const [webhookUrl, setWebhookUrl] = createSignal('https://api.yourdomain.com/webhook/v1')

  // API keys list
  const [keys, setKeys] = createSignal([
    { id: 1, name: '生产网关密钥', prefix: 'xm_live_8f3d', scope: 'Read & Write', created: '2026-05-12' },
    { id: 2, name: 'Sandbox 测试密钥', prefix: 'xm_test_4a12', scope: 'Read Only', created: '2026-05-24' }
  ])

  // Mock terminal ping logs
  const [terminalLines, setTerminalLines] = createSignal<TerminalLine[]>([
    { text: 'Webhook Tester Ready. Click "Ping 测试" above to trigger a test payload.', type: 'success' }
  ])

  const categories = [
    { id: 'general', label: '基本配置', icon: 'i-carbon-settings' },
    { id: 'keys', label: 'API 密钥生命周期', icon: 'i-carbon-key' },
    { id: 'webhook', label: 'Webhook 回调', icon: 'i-carbon-code' }
  ]

  const handleCreateKey = () => {
    const randomKey = 'xm_live_' + Array.from({ length: 32 }, () => Math.random().toString(36)[2]).join('')
    setGeneratedKey(randomKey)
    setShowKeyModal(true)
    setKeys([...keys(), {
      id: Date.now(),
      name: '新生成 API 密钥',
      prefix: randomKey.substring(0, 12),
      scope: 'Read & Write',
      created: new Date().toISOString().split('T')[0]
    }])
    toast.success('API 密钥已顺利生成')
  }

  const handleCopyKey = () => {
      writeSystemClipboardText(generatedKey())
      toast.success('密钥内容已成功复制')
    
  }

  const handlePing = () => {
    setPinging(true)
    setTerminalLines([
      { text: `[15:10:02] POST ${webhookUrl()} ... SENDING`, type: 'input' },
      { text: `Headers:\n  User-Agent: XM-Webhook-Agent/7.5.0\n  X-XM-Signature: sha256=d34fd0...`, type: 'output' }
    ])

    setTimeout(() => {
      setTerminalLines((prev) => [
        ...prev,
        { text: `[15:10:03] Response Status: 200 OK`, type: 'success' },
        { text: `Body:\n{\n  "success": true,\n  "msg": "Webhook payload received successfully by node cluster."\n}`, type: 'success' }
      ])
      setPinging(false)
      toast.success('Webhook Ping 测试完成，物理接点收到 200 回应。')
    }, 1500)
  }

  const handleSave = () => {
    setUnsaved(false)
    toast.success('所有系统设置更新已成功保存。')
  }

  return (
    <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start w-full text-left relative">
      {/* 左侧竖向侧边栏 */}
      <div class="md:col-span-3 space-y-2">
        <For keyed={false} each={categories}>
          {(cat) => (
            <button
              onClick={() => {
                if (unsaved()) {
                  if (!confirm('您有未保存的修改，确定要切换吗？')) return
                }
                setActiveCategory(cat().id)
                setUnsaved(false)
              }}
              class={`w-full p-3 rounded-xl border text-xs font-600 transition-all flex items-center gap-2.5 cursor-pointer outline-none ${
                activeCategory() === cat().id
                  ? 'bg-[var(--brand-10)] border-[var(--brand)] text-[var(--brand)] font-bold'
                  : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
              }`}
            >
              <span class={`${cat().icon} text-sm`} />
              {cat().label}
            </button>
          )}
        </For>
      </div>

      {/* 右侧主配置仓 */}
      <div class="md:col-span-9">
        <Card variant="glass" class="p-6 space-y-6">
          {/* 1. 基本配置 */}
          <Show when={activeCategory() === 'general'}>
            <div class="space-y-4">
              <div>
                <h3 class="text-sm font-700 text-[var(--text-primary)]">基本配置</h3>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">配置管理平台的核心站点及基本策略</p>
              </div>

              <div class="space-y-3">
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-600 text-[var(--text-secondary)]">控制台站点名称</label>
                  <Input
                    value={siteName()}
                    onInput={(e) => {
                      setSiteName(e.currentTarget.value)
                      setUnsaved(true)
                    }}
                  />
                </div>

                <div class="flex items-center justify-between p-3 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]">
                  <div class="text-xs">
                    <span class="font-600 text-[var(--text-primary)]">自动安全扫描</span>
                    <p class="text-[10px] text-[var(--text-muted)] mt-0.5">每逢 API 密钥调用突增自动发起物理探针扫描</p>
                  </div>
                  <Switch
                    checked={securityScan()}
                    onChange={(checked) => {
                      setSecurityScan(checked)
                      setUnsaved(true)
                    }}
                  />
                </div>
              </div>
            </div>
          </Show>

          {/* 2. 密钥管理 */}
          <Show when={activeCategory() === 'keys'}>
            <div class="space-y-4">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="text-sm font-700 text-[var(--text-primary)]">API 密钥生命周期</h3>
                  <p class="text-xs text-[var(--text-secondary)] mt-0.5">管理后端集群 API 访问授权令牌</p>
                </div>
                <Button variant="primary" onClick={handleCreateKey}>
                  <span class="i-carbon-add mr-1" /> 新增密钥
                </Button>
              </div>

              <div class="border border-[var(--border)] rounded-xl overflow-hidden divide-y divide-[var(--border)] text-xs">
                <div class="grid grid-cols-4 p-3 bg-[rgba(255,255,255,0.05)] font-600 text-[var(--text-secondary)]">
                  <span>名称</span>
                  <span>前缀特征</span>
                  <span>Scope 权限</span>
                  <span>创建日期</span>
                </div>
                <For keyed={false} each={keys()}>
                  {(key) => (
                    <div class="grid grid-cols-4 p-3 items-center">
                      <span class="font-600 text-[var(--text-primary)]">{key().name}</span>
                      <code class="text-[10px] text-teal-400 font-mono">{key().prefix}...</code>
                      <span>{key().scope}</span>
                      <span class="text-[var(--text-muted)]">{key().created}</span>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </Show>

          {/* 3. Webhook 回调 */}
          <Show when={activeCategory() === 'webhook'}>
            <div class="space-y-4">
              <div>
                <h3 class="text-sm font-700 text-[var(--text-primary)]">Webhook 回调设置</h3>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">配置异步事件通知推送到第三方系统 URL 地址</p>
              </div>

              <div class="space-y-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-600 text-[var(--text-secondary)]">回调目标 URL</label>
                  <div class="flex gap-2">
                    <Input
                      value={webhookUrl()}
                      onInput={(e) => {
                        setWebhookUrl(e.currentTarget.value)
                        setUnsaved(true)
                      }}
                      class="flex-1"
                    />
                    <Button variant="primary" onClick={handlePing} loading={pinging()}>
                      Ping 测试
                    </Button>
                  </div>
                </div>

                <div class="space-y-2">
                  <span class="text-xs font-600 text-[var(--text-secondary)]">测试回调响应终端</span>
                  <Terminal title="Webhook Ping Response" initialLines={terminalLines()} />
                </div>
              </div>
            </div>
          </Show>

          {/* 脏数据拦截保存指示 */}
          <Show when={unsaved()}>
            <div class="flex justify-between items-center pt-4 border-t border-[var(--border)] animate-in fade-in duration-200">
              <span class="text-xs text-amber-400 font-500 flex items-center gap-1.5">
                <span class="i-carbon-warning-alt text-sm" />
                页面包含未保存的配置更改
              </span>
              <Button variant="primary" onClick={handleSave}>
                保存全部更改
              </Button>
            </div>
          </Show>
        </Card>
      </div>

      {/* 新建 Key 弹窗 */}
      <Show when={showKeyModal()}>
        <div class="fixed inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card variant="glass" class="w-full max-w-md p-6 space-y-4 text-center">
            <h3 class="font-bold text-[var(--text-primary)] text-sm">新生成 API Key 已成功发放</h3>
            <p class="text-xs text-rose-400 bg-[rgba(244,63,94,0.1)] border border-[rgba(244,63,94,0.2)] p-2.5 rounded-xl">
              注意：基于安全性，本密钥内容仅会显示此一次，关闭弹窗后无法再次找回！
            </p>
            <div class="p-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] rounded-xl flex items-center justify-between gap-3">
              <code class="text-xs font-mono font-600 text-[var(--text-primary)] truncate flex-1 select-all">
                {generatedKey()}
              </code>
              <Button size="sm" onClick={handleCopyKey}>复制</Button>
            </div>
            <div class="flex justify-center pt-2">
              <Button variant="primary" onClick={() => setShowKeyModal(false)}>我已安全备份</Button>
            </div>
          </Card>
        </div>
      </Show>
    </div>
  )
}
