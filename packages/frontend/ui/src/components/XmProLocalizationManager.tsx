import { createSignal, For, Show, createMemo } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { Terminal, TerminalLine } from './Terminal';
import { toast } from './Toast';
/**
 * XmProLocalizationManager — 国际化翻译与热更新管理面板
 *
 * 提供多语言翻译 Key 对照编辑网格、模糊匹配过滤、以及 OTA 翻译包的热更新推送终端控制。
 */

export function XmProLocalizationManager() {
  const [searchQuery, setSearchQuery] = createSignal('')
  const [activeTab, setActiveTab] = createSignal('grid')
  const [publishing, setPublishing] = createSignal(false)

  // Translations Mock Data
  const [items, setItems] = createSignal([
    { key: 'common.confirm', desc: '确认确认按钮文字', zh: '确认', en: 'Confirm', yue: '確認' },
    { key: 'common.cancel', desc: '取消按钮文字', zh: '取消', en: 'Cancel', yue: '取消' },
    { key: 'dashboard.welcome', desc: '控制台欢迎语前置词', zh: '欢迎回来，管理员', en: 'Welcome back, Admin', yue: '歡迎返嚟，管理員' },
    { key: 'errors.network', desc: '网络异常错误提示文本', zh: '网络连接超时，请重试', en: 'Network timeout, please retry', yue: '網絡連接超時，請重試' },
    { key: 'pay.gateway.title', desc: '聚合收银台支付框头部', zh: '星码聚合收银底座', en: 'XM Aggregate Pay Gate', yue: '星碼聚合收銀底座' }
  ])

  // Terminal Logs
  const [terminalLines, setTerminalLines] = createSignal<TerminalLine[]>([
    { text: 'XM i18n OTA Service Initialized. Ready to build client delta bundles.', type: 'success' }
  ])

  const filteredItems = createMemo(() => {
    const query = searchQuery().toLowerCase().trim()
    if (!query) return items()
    return items().filter(item => 
      item.key.toLowerCase().includes(query) ||
      item.desc.toLowerCase().includes(query) ||
      item.zh.toLowerCase().includes(query) ||
      item.en.toLowerCase().includes(query)
    )
  })

  const handleUpdateTranslation = (index: number, lang: 'zh' | 'en' | 'yue', val: string) => {
    const updated = [...items()]
    updated[index][lang] = val
    setItems(updated)
  }

  const handlePublishOTA = () => {
    setPublishing(true)
    setTerminalLines([
      { text: '[i18n-OTA] Starting build of OTA update package...', type: 'input' },
      { text: `[i18n-OTA] Diffing dictionary ... Found ${items().length} changed locales.`, type: 'output' }
    ])

    setTimeout(() => {
      setTerminalLines(prev => [
        ...prev,
        { text: '[i18n-OTA] Gzip compression applied (12.4 KB total)', type: 'output' },
        { text: '[i18n-OTA] Uploading translation bundles to Tencent COS CDN...', type: 'output' }
      ])
    }, 800)

    setTimeout(() => {
      setTerminalLines(prev => [
        ...prev,
        { text: '[i18n-OTA] Cloud CDN Cache Purged successfully.', type: 'success' },
        { text: '[i18n-OTA] Publish complete! Active Version: 7.5.12-build82', type: 'success' }
      ])
      setPublishing(false)
      toast.success('i18n 翻译字典 OTA 热更新包已成功部署分发')
    }, 1800)
  }

  return (
    <div class="space-y-6 text-left">
      {/* 顶部标签页切换 */}
      <div class="flex justify-between items-center border-b border-[var(--border)] pb-2.5">
        <div class="flex gap-2">
          <button 
            onClick={() => setActiveTab('grid')}
            class={`px-4 py-1.5 rounded-lg text-xs font-600 transition-colors cursor-pointer outline-none ${
              activeTab() === 'grid' ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            翻译对照表格
          </button>
          <button 
            onClick={() => setActiveTab('ota')}
            class={`px-4 py-1.5 rounded-lg text-xs font-600 transition-colors cursor-pointer outline-none ${
              activeTab() === 'ota' ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'text-[var(--text-muted)] hover:text-white'
            }`}
          >
            OTA 推送发布
          </button>
        </div>

        <Show when={activeTab() === 'grid'}>
          <div class="w-60 scale-90 origin-right">
            <Input 
              prefixIcon="i-carbon-search" 
              placeholder="搜索 Key 或翻译词项"
              value={searchQuery()}
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
            />
          </div>
        </Show>
      </div>

      {/* 1. 翻译对照表格网格 */}
      <Show when={activeTab() === 'grid'}>
        <Card variant="glass" class="p-5 space-y-4">
          <div>
            <h3 class="text-sm font-700 text-[var(--text-primary)]">词典对照表</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5">可以直接在表格输入框中直接修改多语言内容，数据会实时同步</p>
          </div>

          <div class="border border-[var(--border)] rounded-xl overflow-hidden text-xs">
            {/* Header */}
            <div class="grid grid-cols-12 p-3 bg-[rgba(255,255,255,0.05)] font-700 text-[var(--text-secondary)] border-b border-[var(--border)] gap-3">
              <span class="col-span-3">键值 (Key)</span>
              <span class="col-span-3">描述/上下文 (Context)</span>
              <span class="col-span-2">简体中文 (zh-CN)</span>
              <span class="col-span-2">英语 (en-US)</span>
              <span class="col-span-2">粤语 (zh-HK)</span>
            </div>

            {/* List */}
            <div class="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
              <For keyed={false} each={filteredItems()} fallback={
                <div class="p-8 text-center text-xs text-[var(--text-muted)]">暂无匹配的翻译键值对</div>
              }>
                {(item, index) => (
                  <div class="grid grid-cols-12 p-2.5 items-center gap-3 hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                    <code class="col-span-3 font-mono text-[10px] text-teal-400 select-all truncate">{item().key}</code>
                    <span class="col-span-3 text-[var(--text-muted)] truncate" title={item().desc}>{item().desc}</span>
                    <div class="col-span-2">
                      <input 
                        type="text"
                        value={item().zh}
                        onInput={(e) => handleUpdateTranslation(index, 'zh', e.currentTarget.value)}
                        class="w-full bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] focus:bg-[rgba(255,255,255,0.15)] focus:border-[rgba(var(--brand-rgb),0.4)] border border-[rgba(255,255,255,0.05)] rounded px-2 py-1 text-[11px] text-[var(--text-primary)] outline-none transition-all"
                      />
                    </div>
                    <div class="col-span-2">
                      <input 
                        type="text"
                        value={item().en}
                        onInput={(e) => handleUpdateTranslation(index, 'en', e.currentTarget.value)}
                        class="w-full bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] focus:bg-[rgba(255,255,255,0.15)] focus:border-[rgba(var(--brand-rgb),0.4)] border border-[rgba(255,255,255,0.05)] rounded px-2 py-1 text-[11px] text-[var(--text-primary)] outline-none transition-all"
                      />
                    </div>
                    <div class="col-span-2">
                      <input 
                        type="text"
                        value={item().yue}
                        onInput={(e) => handleUpdateTranslation(index, 'yue', e.currentTarget.value)}
                        class="w-full bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] focus:bg-[rgba(255,255,255,0.15)] focus:border-[rgba(var(--brand-rgb),0.4)] border border-[rgba(255,255,255,0.05)] rounded px-2 py-1 text-[11px] text-[var(--text-primary)] outline-none transition-all"
                      />
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Card>
      </Show>

      {/* 2. OTA 翻译发布 */}
      <Show when={activeTab() === 'ota'}>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-4 space-y-6">
            <Card variant="glass" class="p-5 space-y-4">
              <h3 class="text-sm font-700 text-[var(--text-primary)]">词典热部署发布托盘</h3>
              <p class="text-xs text-[var(--text-secondary)] leading-relaxed">
                无需编译前端整体应用，翻译的更动将打包为静态 JSON 增量包，由客户端启动时自动懒加载合并。
              </p>

              <div class="p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] space-y-2">
                <div class="flex justify-between text-xs">
                  <span class="text-[var(--text-muted)]">当前 OTA 版本</span>
                  <code class="font-mono text-teal-400 font-bold">v7.5.12-build82</code>
                </div>
                <div class="flex justify-between text-xs">
                  <span class="text-[var(--text-muted)]">待推送语言总数</span>
                  <span class="text-[var(--text-primary)] font-600">3 种 (zh, en, yue)</span>
                </div>
                <div class="flex justify-between text-xs">
                  <span class="text-[var(--text-muted)]">变更项总数</span>
                  <span class="text-[var(--brand)] font-bold">{items().length} 项</span>
                </div>
              </div>

              <Button variant="primary" class="w-full" onClick={handlePublishOTA} loading={publishing()}>
                <span class="i-carbon-send mr-1" /> 立即编译并热推上线
              </Button>
            </Card>
          </div>

          <div class="lg:col-span-8">
            <Card variant="glass" class="p-5 space-y-3">
              <span class="text-xs font-600 text-[var(--text-secondary)]">OTA 推送编译终端日志</span>
              <Terminal title="OTA Build Console" initialLines={terminalLines()} />
            </Card>
          </div>
        </div>
      </Show>
    </div>
  )
}
