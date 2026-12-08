import { createSignal, Show, For } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { RangeSlider } from './RangeSlider';
import { toast } from './Toast';
export function XmProSubscriptionBilling() {
  const [billingCycle, setBillingCycle] = createSignal<'month' | 'year'>('year')
  const [seats, setSeats] = createSignal(5)
  const [storageGb, setStorageGb] = createSignal(100)

  // Plans details
  const plans = () => [
    {
      name: '基础开发者版',
      price: billingCycle() === 'year' ? 0 : 0,
      desc: '适合小团队或物理节点部署的个人研发阶段',
      features: ['支持 3 个活跃物理节点', '每月 10,000 次 API 请求限额', '包含基础 SSL 自动轮转', '社区支持']
    },
    {
      name: '专业企业版',
      price: billingCycle() === 'year' ? 199 * 0.8 : 199,
      desc: '支持企业级高可用架构与自动化容灾容错',
      features: ['无限制物理节点注册', '每月 100 万次 API 请求限额', '极速 Webhook Ping 测试响应', '24/7 物理工单响应保障', '支持 2FA 强安全验证机制'],
      popular: true
    },
    {
      name: '旗舰自研大厂版',
      price: billingCycle() === 'year' ? 999 * 0.8 : 999,
      desc: '专为大型集群及多区域负载设计的混合算力底座',
      features: ['专属私有部署 CDN 存储桶', '秒级热刷新国际化推送', '无限物理会话下线控制', '企业级 GDPR 安全合规矩阵', '大模型客服专属训练桥接']
    }
  ]

  // Calculated dynamic quote based on seats and storage
  const dynamicQuote = () => {
    const base = billingCycle() === 'year' ? 1200 : 120
    const seatPrice = seats() * (billingCycle() === 'year' ? 150 : 15)
    const storagePrice = (storageGb() / 10) * (billingCycle() === 'year' ? 50 : 5)
    return base + seatPrice + storagePrice
  }

  const handleCheckout = (planName: string) => {
    toast.success(`正在为您拉起「${planName}」收银台支付通道...`)
  }

  return (
    <div class="space-y-6 w-full text-left">
      {/* 计费周期切换 */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl backdrop-blur-md">
        <div>
          <h2 class="text-base font-700 text-[var(--text-primary)]">订阅计费与容量指标管理</h2>
          <p class="text-xs text-[var(--text-secondary)] mt-0.5">选择契合您业务体量的计算套餐，并查看资源指标消耗</p>
        </div>
        <div class="flex items-center gap-2.5 border border-[var(--border)] p-1 rounded-xl bg-[rgba(255,255,255,0.05)] text-xs font-600">
          <button
            onClick={() => setBillingCycle('month')}
            class={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              billingCycle() === 'month' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            按月支付
          </button>
          <button
            onClick={() => setBillingCycle('year')}
            class={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              billingCycle() === 'year' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            按年支付
            <span class="text-[9px] bg-[rgba(16,185,129,0.2)] text-emerald-400 border border-[rgba(16,185,129,0.3)] px-1 rounded">
              立省 20%
            </span>
          </button>
        </div>
      </div>

      {/* 计费卡片网格 */}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <For keyed={false} each={plans()}>
          {(plan) => (
            <Card
              variant="glass"
              class={`p-6 flex flex-col justify-between relative overflow-hidden ${
                plan().popular ? 'border-[var(--brand)] shadow-[0_0_24px_rgba(47,126,246,0.15)]' : 'border-[rgba(255,255,255,0.05)]'
              }`}
            >
              <Show when={plan().popular}>
                <span class="absolute top-3 right-3 text-[9px] font-700 bg-[var(--brand)] text-white px-2 py-0.5 rounded-full uppercase">
                  推荐档位
                </span>
              </Show>

              <div class="space-y-4">
                <div class="space-y-1">
                  <h4 class="font-700 text-sm text-[var(--text-primary)]">{plan().name}</h4>
                  <p class="text-[10px] text-[var(--text-secondary)] leading-relaxed">{plan().desc}</p>
                </div>

                <div class="flex items-baseline gap-1 py-2">
                  <span class="text-xl font-bold text-[var(--text-primary)]">¥{plan().price}</span>
                  <span class="text-[10px] text-[var(--text-muted)]">
                    / {billingCycle() === 'year' ? '年' : '月'}
                  </span>
                </div>

                <ul class="space-y-2 border-t border-[var(--border)] pt-4 text-xs">
                  <For keyed={false} each={plan().features}>
                    {(feat) => (
                      <li class="flex items-start gap-2">
                        <span class="i-carbon-checkmark text-emerald-400 text-sm shrink-0" />
                        <span class="text-[var(--text-secondary)] leading-tight">{feat()}</span>
                      </li>
                    )}
                  </For>
                </ul>
              </div>

              <div class="pt-6">
                <Button
                  variant={plan().popular ? 'primary' : 'ghost'}
                  class="w-full font-600"
                  onClick={() => handleCheckout(plan().name)}
                >
                  立即订阅
                </Button>
              </div>
            </Card>
          )}
        </For>
      </div>

      {/* 实时算价与消耗额度指标 */}
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* 实时算价计算器 (7/12) */}
        <Card variant="glass" class="md:col-span-7 p-6 space-y-5">
          <h3 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">弹性资源算价计算器</h3>
          
          <div class="space-y-4">
            <div class="space-y-2">
              <div class="flex justify-between text-xs font-600">
                <span class="text-[var(--text-secondary)]">物理席位数量 (Seats)</span>
                <span class="text-[var(--brand)] font-700">{seats()} 个席位</span>
              </div>
              <RangeSlider
                value={seats()}
                min={1}
                max={50}
                hideValue
                onChange={(v) => setSeats(v)}
              />
            </div>

            <div class="space-y-2">
              <div class="flex justify-between text-xs font-600">
                <span class="text-[var(--text-secondary)]">CDN 专属媒体仓存储 (Storage)</span>
                <span class="text-[var(--brand)] font-700">{storageGb()} GB</span>
              </div>
              <RangeSlider
                value={storageGb()}
                min={10}
                max={1000}
                step={10}
                hideValue
                onChange={(v) => setStorageGb(v)}
              />
            </div>

            <div class="flex justify-between items-center bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] p-4 rounded-xl mt-4">
              <div class="text-xs text-left">
                <span class="text-[var(--text-secondary)]">预估配置年费</span>
                <p class="text-lg font-700 text-[var(--text-primary)] mt-0.5">¥{dynamicQuote()}</p>
              </div>
              <Button variant="primary" size="sm" onClick={() => handleCheckout('弹性定制配置版')}>
                一键下单
              </Button>
            </div>
          </div>
        </Card>

        {/* 额度消耗面板 (5/12) */}
        <Card variant="glass" class="md:col-span-5 p-6 space-y-4 flex flex-col justify-between">
          <h3 class="text-xs font-700 text-[var(--text-secondary)] uppercase tracking-wider">额度消耗度量衡</h3>
          
          <div class="space-y-4 text-xs">
            {/* API 请求额度 */}
            <div class="space-y-1">
              <div class="flex justify-between text-[10px] text-[var(--text-secondary)] font-600">
                <span>月度 API 请求量</span>
                <span>820K / 1M (82%)</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-[rgba(255,255,255,0.1)] overflow-hidden">
                <div class="h-full bg-rose-500 rounded-full" style={{ width: '82%' }} />
              </div>
              <p class="text-[9px] text-rose-400 font-500">警告：请求量已超过 75% 警戒水位阀值</p>
            </div>

            {/* 存储空间额度 */}
            <div class="space-y-1">
              <div class="flex justify-between text-[10px] text-[var(--text-secondary)] font-600">
                <span>专属媒体仓已用空间</span>
                <span>45 GB / 100 GB (45%)</span>
              </div>
              <div class="w-full h-1.5 rounded-full bg-[rgba(255,255,255,0.1)] overflow-hidden">
                <div class="h-full bg-[var(--brand)] rounded-full" style={{ width: '45%' }} />
              </div>
            </div>
          </div>

          <Button size="sm" class="w-full mt-4" onClick={() => toast.info('正在跳转容量升级中心...')}>
            弹性额度充值
          </Button>
        </Card>
      </div>
    </div>
  )
}
