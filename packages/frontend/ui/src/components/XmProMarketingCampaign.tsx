import { createSignal, Show } from '../utils/solidCompat';
import { Card } from './Card'; import { Button } from './Button'; import { Select } from './Select'; import { toast } from './Toast';
/** XmProMarketingCampaign — 向导式营销群发与客群筛选器组件 */
export interface XmProMarketingCampaignProps { class?: string }
export function XmProMarketingCampaign(_props: XmProMarketingCampaignProps = {}) {
  const [currentStep, setCurrentStep] = createSignal(1)
  
  // Segment states
  const [userLevel, setUserLevel] = createSignal('all')
  const [region, setRegion] = createSignal('all')
  const [estimatedUsers, setEstimatedUsers] = createSignal(2540)

  // Template states
  const [smsTemplate, setSmsTemplate] = createSignal('亲爱的 {{name}}，您的星值当前为 {{points}}，最新极客周刊已更新，立即戳链查阅：')
  const [selectedChannel, setSelectedChannel] = createSignal('sms')

  // Analytics states
  const [metrics, setMetrics] = createSignal({ sent: 0, delivered: 0, clicked: 0, cost: '0.00' })
  const [isSending, setIsSending] = createSignal(false)

  // 联动更新估计覆盖人数
  const recalculateTargetSize = () => {
    let size = 2500
    if (userLevel() === 'vip') size -= 1800
    if (userLevel() === 'svip') size -= 2300
    if (region() === 'china') size = Math.floor(size * 0.8)
    if (region() === 'oversea') size = Math.floor(size * 0.2)
    setEstimatedUsers(size)
  }

  const handleNext = () => {
    if (currentStep() === 2 && smsTemplate().trim() === '') {
      toast.error('消息模板内容不能为空')
      return
    }
    setCurrentStep(currentStep() + 1)
  }

  const handlePrev = () => {
    setCurrentStep(currentStep() - 1)
  }

  const triggerDispatch = () => {
    setIsSending(true)
    toast.success('营销群发通道任务已顺利创建，正由后台异步并发队列推送。')
    
    // 模拟群发投递进度
    let currentSent = 0
    const target = estimatedUsers()
    
    const interval = setInterval(() => {
      currentSent += Math.floor(target / 10)
      if (currentSent >= target) {
        currentSent = target
        clearInterval(interval)
        setIsSending(false)
        toast.success(`营销活动群发已全部投递完成！共计发送 ${target} 户。`)
      }
      
      setMetrics({
        sent: currentSent,
        delivered: Math.floor(currentSent * 0.98),
        clicked: Math.floor(currentSent * 0.32),
        cost: (currentSent * 0.05).toFixed(2)
      })
    }, 200)
  }

  return (
    <div class="space-y-6 text-left">
      {/* 顶部向导导航 */}
      <div class="flex justify-between items-center bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] p-4 rounded-xl">
        <div class="flex items-center gap-6 text-xs font-600">
          <div class={`flex items-center gap-2 ${currentStep() >= 1 ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'}`}>
            <span class="w-5 h-5 rounded-full border flex items-center justify-center border-current font-bold">1</span>
            <span>客群特征圈选</span>
          </div>
          <span class="i-carbon-chevron-right text-[var(--text-muted)]" />
          <div class={`flex items-center gap-2 ${currentStep() >= 2 ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'}`}>
            <span class="w-5 h-5 rounded-full border flex items-center justify-center border-current font-bold">2</span>
            <span>消息模板编写</span>
          </div>
          <span class="i-carbon-chevron-right text-[var(--text-muted)]" />
          <div class={`flex items-center gap-2 ${currentStep() >= 3 ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'}`}>
            <span class="w-5 h-5 rounded-full border flex items-center justify-center border-current font-bold">3</span>
            <span>渠道调度与统计</span>
          </div>
        </div>

        <div class="flex gap-2">
          <Show when={currentStep() > 1}>
            <Button size="sm" onClick={handlePrev} disabled={isSending()}>上一步</Button>
          </Show>
          <Show when={currentStep() < 3}>
            <Button size="sm" variant="primary" onClick={handleNext}>下一步</Button>
          </Show>
        </div>
      </div>

      {/* 步骤内容区域 */}
      <Show when={currentStep() === 1}>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 客群筛选配置 */}
          <div class="lg:col-span-8">
            <Card variant="glass" class="p-5 space-y-4">
              <div>
                <h3 class="text-sm font-700 text-[var(--text-primary)]">极客用户画像条件圈选</h3>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">选择圈定的目标受众人群特征</p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-600 text-[var(--text-secondary)]">目标等级</label>
                  <Select
                    value={userLevel()}
                    onChange={(val) => {
                      setUserLevel(val)
                      recalculateTargetSize()
                    }}
                    options={[
                      { value: 'all', label: '全部注册用户' },
                      { value: 'vip', label: 'VIP 高级用户' },
                      { value: 'svip', label: 'SVIP 创始版大客户' }
                    ]}
                  />
                </div>

                <div class="flex flex-col gap-1.5">
                  <label class="text-xs font-600 text-[var(--text-secondary)]">归属区域</label>
                  <Select
                    value={region()}
                    onChange={(val) => {
                      setRegion(val)
                      recalculateTargetSize()
                    }}
                    options={[
                      { value: 'all', label: '全球分布' },
                      { value: 'china', label: '中国大陆地区' },
                      { value: 'oversea', label: '海外各节点' }
                    ]}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* 覆盖人数实时预估 */}
          <div class="lg:col-span-4">
            <Card variant="glass" class="p-5 text-center space-y-4">
              <span class="text-xs font-600 text-[var(--text-secondary)]">实时估计覆盖客群规模</span>
              
              <div class="py-4">
                <div class="text-3xl font-900 text-[var(--brand)] animate-pulse tracking-wide font-mono">
                  {estimatedUsers()} <span class="text-xs font-500 text-[var(--text-muted)]">户</span>
                </div>
                <p class="text-[10px] text-[var(--text-muted)] mt-1.5">已根据所选标签过滤了拒收退订的通道用户</p>
              </div>

              <div class="p-3 bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] rounded-xl text-left text-[10px] text-[var(--text-muted)] space-y-1">
                <div class="flex justify-between">
                  <span>基本通道单价</span>
                  <span>￥0.05 / 条</span>
                </div>
                <div class="flex justify-between">
                  <span>预估单次最大总价</span>
                  <span>￥{(estimatedUsers() * 0.05).toFixed(2)}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Show>

      <Show when={currentStep() === 2}>
        <Card variant="glass" class="p-5 space-y-4">
          <div>
            <h3 class="text-sm font-700 text-[var(--text-primary)]">个性化消息模板编写</h3>
            <p class="text-xs text-[var(--text-secondary)] mt-0.5">支持插入双花括号变量，投递时会自动以客群元数据实时替换</p>
          </div>

          <div class="space-y-4">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-600 text-[var(--text-secondary)]">消息通道内容模板</label>
              <textarea 
                value={smsTemplate()}
                onInput={(e) => setSmsTemplate(e.currentTarget.value)}
                rows={4}
                class="w-full bg-[var(--bg-input,var(--bg-card,#fff))] border border-[var(--border)] focus:border-[rgba(var(--brand-rgb),0.4)] focus:ring-1 focus:ring-[rgba(var(--brand-rgb),0.3)] rounded-xl p-3 text-xs text-[var(--text-primary)] outline-none resize-none font-mono"
              />
            </div>

            <div class="flex flex-wrap gap-2 items-center">
              <span class="text-xs text-[var(--text-muted)]">点击快捷插值变量:</span>
              <button 
                onClick={() => setSmsTemplate(smsTemplate() + ' {{name}}')}
                class="px-2 py-0.5 rounded bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-[10px] text-teal-400 font-mono"
              >
                成员姓名
              </button>
              <button 
                onClick={() => setSmsTemplate(smsTemplate() + ' {{points}}')}
                class="px-2 py-0.5 rounded bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-[10px] text-teal-400 font-mono"
              >
                账户积分
              </button>
              <button 
                onClick={() => setSmsTemplate(smsTemplate() + ' {{coupon}}')}
                class="px-2 py-0.5 rounded bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] text-[10px] text-teal-400 font-mono"
              >
                专属优惠券
              </button>
            </div>
          </div>
        </Card>
      </Show>

      <Show when={currentStep() === 3}>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 发送通道配置与控制 */}
          <div class="lg:col-span-5 space-y-6">
            <Card variant="glass" class="p-5 space-y-4">
              <div>
                <h3 class="text-sm font-700 text-[var(--text-primary)]">发布通道选择</h3>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">选择活动广播所投送的主物理媒介通道</p>
              </div>

              <div class="space-y-2">
                <label 
                  class={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedChannel() === 'sms' ? 'border-[var(--brand)] bg-[var(--brand-5)] text-[var(--brand)]' : 'border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.05)] hover:border-[rgba(255,255,255,0.1)]'
                  }`}
                  onClick={() => setSelectedChannel('sms')}
                >
                  <div class="flex items-center gap-2.5 text-xs font-600">
                    <span class="i-carbon-phone-voice text-base" />
                    <span>手机短信 (SMS Gateway)</span>
                  </div>
                  <span class="text-[9px] text-[var(--text-muted)]">物理并发 3W/s</span>
                </label>

                <label 
                  class={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedChannel() === 'email' ? 'border-[var(--brand)] bg-[var(--brand-5)] text-[var(--brand)]' : 'border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.05)] hover:border-[rgba(255,255,255,0.1)]'
                  }`}
                  onClick={() => setSelectedChannel('email')}
                >
                  <div class="flex items-center gap-2.5 text-xs font-600">
                    <span class="i-carbon-email text-base" />
                    <span>企业邮件 (DirectMail SMTP)</span>
                  </div>
                  <span class="text-[9px] text-[var(--text-muted)]">防脱投递保护</span>
                </label>
              </div>

              <div class="border-t border-[var(--border)] pt-4">
                <Button variant="primary" class="w-full h-10 font-bold" onClick={triggerDispatch} loading={isSending()}>
                  <span class="i-carbon-send mr-1.5" /> 确认启动全网群发投递
                </Button>
              </div>
            </Card>
          </div>

          {/* 实时投递数据看板 */}
          <div class="lg:col-span-7">
            <Card variant="glass" class="p-5 space-y-4">
              <div>
                <h3 class="text-sm font-700 text-[var(--text-primary)]">通道实时发送成效监控</h3>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">营销短信发包队列投递速率和到达实时监控</p>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]">
                  <span class="text-[10px] text-[var(--text-muted)] font-600">已发包总数</span>
                  <div class="text-xl font-900 font-mono text-[var(--text-primary)] mt-1">{metrics().sent}</div>
                </div>
                <div class="p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]">
                  <span class="text-[10px] text-[var(--text-muted)] font-600">成功到达接收数</span>
                  <div class="text-xl font-900 font-mono text-emerald-400 mt-1">{metrics().delivered}</div>
                </div>
                <div class="p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]">
                  <span class="text-[10px] text-[var(--text-muted)] font-600">独立点击 (UV)</span>
                  <div class="text-xl font-900 font-mono text-amber-400 mt-1">{metrics().clicked}</div>
                </div>
                <div class="p-4 rounded-xl bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)]">
                  <span class="text-[10px] text-[var(--text-muted)] font-600">实时计费金额</span>
                  <div class="text-xl font-900 font-mono text-[var(--brand)] mt-1">￥{metrics().cost}</div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </Show>
    </div>
  )
}
