import { createSignal, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Select } from './Select';
import { Space } from './Space';
export interface MetricsCardProps {
  label: string
  value: string | number
  change: number
  trend: number[]
  unit?: string
}

function MiniTrend(props: { data: number[]; color: string }) {
  const points = () => {
    const max = Math.max(...props.data, 1)
    const min = Math.min(...props.data, 0)
    const range = max - min
    const width = 60
    const height = 24
    return props.data
      .map((val, i) => {
        const x = (i / (props.data.length - 1)) * width
        const y = height - ((val - min) / range) * height
        return `${x},${y}`
      })
      .join(' ')
  }

  return (
    <svg class="w-16 h-8" viewBox="0 0 60 24">
      <polyline
        fill="none"
        stroke={props.color}
        stroke-width="1.5"
        points={points()}
      />
    </svg>
  )
}

export function XmProDashboard() {
  const [loading, setLoading] = createSignal(false)
  const [timeRange, setTimeRange] = createSignal('7d')

  const handleRefresh = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 800)
  }

  const metrics = [
    { label: '活跃物理节点', value: '4,102', change: 8.3, trend: [10, 15, 8, 20, 25, 30, 28] },
    { label: '每秒事务数 (TPS)', value: '184.2K', change: 12.5, trend: [80, 100, 120, 150, 140, 160, 184] },
    { label: '存储池总使用量', value: '74.2%', change: -2.1, trend: [80, 79, 78, 77, 76, 75, 74.2] },
    { label: 'SSL 活跃证书', value: '1,284', change: 4.8, trend: [900, 1000, 1100, 1200, 1250, 1284, 1284] }
  ]

  return (
    <div class="space-y-6 w-full text-left">
      {/* 顶部控制栏 */}
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[var(--bg-card)] border border-[var(--border)] p-4 rounded-2xl backdrop-blur-md">
        <div>
          <h2 class="text-base font-700 text-[var(--text-primary)]">星码集群管理面板</h2>
          <p class="text-xs text-[var(--text-secondary)] mt-0.5">监控运行状态、流量以及节点健康度指标</p>
        </div>
        <div class="flex items-center gap-3">
          <div class="w-36">
            <Select
              value={timeRange()}
              onChange={(val) => {
                setTimeRange(val)
                handleRefresh()
              }}
              options={[
                { value: '24h', label: '最近 24 小时' },
                { value: '7d', label: '最近 7 天' },
                { value: '30d', label: '最近 30 天' }
              ]}
            />
          </div>
          <Button onClick={handleRefresh} loading={loading()}>
            <span class="i-carbon-renew mr-1" /> 刷新
          </Button>
        </div>
      </div>

      {/* 指标网格卡片 */}
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <For keyed={false} each={metrics}>
          {(m) => {
            const metric = m() // Solid 2.0 For 项为 Accessor
            return (
            <Card variant="glass" class="p-5 flex flex-col gap-4 relative overflow-hidden group">
              <Show
                when={!loading()}
                fallback={
                  <div class="space-y-3 animate-pulse">
                    <div class="h-3 bg-[rgba(255,255,255,0.1)] rounded w-20" />
                    <div class="h-6 bg-[rgba(255,255,255,0.1)] rounded w-32" />
                    <div class="h-2 bg-[rgba(255,255,255,0.1)] rounded w-16" />
                  </div>
                }
              >
                <div class="flex justify-between items-start">
                  <span class="text-xs text-[var(--text-secondary)] font-500">{metric.label}</span>
                  <span
                    class={`text-[10px] px-2 py-0.5 rounded-full font-600 flex items-center gap-0.5 border ${
                      metric.change >= 0
                        ? 'bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.2)] text-emerald-400'
                        : 'bg-[rgba(244,63,94,0.1)] border-[rgba(244,63,94,0.2)] text-rose-400'
                    }`}
                  >
                    <span class={metric.change >= 0 ? 'i-carbon-caret-up' : 'i-carbon-caret-down'} />
                    {Math.abs(metric.change)}%
                  </span>
                </div>
                <div class="flex justify-between items-end">
                  <h3 class="text-2xl font-700 text-[var(--text-primary)] tracking-tight">{metric.value}</h3>
                  <MiniTrend data={metric.trend} color={metric.change >= 0 ? '#10b981' : '#f43f5e'} />
                </div>
              </Show>
            </Card>
            )
          }}
        </For>
      </div>

      {/* 主流量监控图表 */}
      <Card variant="glass" class="p-6 relative overflow-hidden">
        <h3 class="text-sm font-700 text-[var(--text-secondary)] uppercase tracking-wider mb-4">
          节点物理带宽吞吐监测 (Gbps)
        </h3>
        
        <Show
          when={!loading()}
          fallback={
            <div class="h-48 flex items-center justify-center animate-pulse bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.05)] rounded-xl">
              <div class="text-xs text-[var(--text-muted)]">加载拓扑指标中...</div>
            </div>
          }
        >
          <div class="h-48 w-full flex items-end gap-1.5 pt-4">
            <For keyed={false} each={Array.from({ length: 28 }, (_, i) => 15 + Math.sin(i * 0.4) * 10 + Math.random() * 8)}>
              {(h) => (
                <div class="flex-1 flex flex-col items-center gap-1 group cursor-pointer">
                  <div
                    class="w-full bg-gradient-to-t from-[rgba(var(--brand-rgb),0.3)] to-[var(--brand)] rounded-t transition-all duration-500 group-hover:to-teal-400"
                    style={{ height: `${h() * 4}px` }}
                  />
                  <span class="text-[8px] text-[var(--text-muted)] scale-75 opacity-0 group-hover:opacity-100 transition-opacity">
                    {h().toFixed(1)}G
                  </span>
                </div>
              )}
            </For>
          </div>
          <div class="flex justify-between border-t border-[var(--border)] pt-2 text-[9px] text-[var(--text-muted)] mt-2">
            <span>00:00 UTC</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>24:00</span>
          </div>
        </Show>
      </Card>
    </div>
  )
}
