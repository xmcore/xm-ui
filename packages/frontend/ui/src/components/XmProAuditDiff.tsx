import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { toast } from './Toast';
/**
 * XmProAuditDiff — 实体数据变动审计与对比面板组件
 *
 * 提供可视化的数据库实体字段级比对，突出显示修改前与修改后的数据差异，支持批量批准与特定字段回滚。
 */

interface DiffItem {
  id: string
  fieldName: string
  fieldKey: string
  oldVal: string
  newVal: string
  severity: 'low' | 'medium' | 'high'
}

export function XmProAuditDiff() {
  const [searchQuery, setSearchQuery] = createSignal('')
  const [diffs, setDiffs] = createSignal<DiffItem[]>([
    { id: '1', fieldName: '商户每日交易配额', fieldKey: 'limits.daily_quota', oldVal: '￥50,000.00', newVal: '￥250,000.00', severity: 'high' },
    { id: '2', fieldName: '短信通知网关 API 密钥', fieldKey: 'gateway.api_key', oldVal: 'xm_live_d3f1a...', newVal: 'xm_live_883a9...', severity: 'medium' },
    { id: '3', fieldName: '控制台全局背景主题', fieldKey: 'ui.theme.background', oldVal: '#0a0a0f', newVal: '#000000', severity: 'low' },
    { id: '4', fieldName: '强制双因子认证 (2FA)', fieldKey: 'security.force_2fa', oldVal: 'false', newVal: 'true', severity: 'high' }
  ])

  const filteredDiffs = createMemo(() => {
    const query = searchQuery().toLowerCase().trim()
    if (!query) return diffs()
    return diffs().filter(d => 
      d.fieldName.toLowerCase().includes(query) ||
      d.fieldKey.toLowerCase().includes(query) ||
      d.oldVal.toLowerCase().includes(query) ||
      d.newVal.toLowerCase().includes(query)
    )
  })

  const handleRollback = (id: string, name: string) => {
    if (confirm(`确定要回滚字段 [${name}] 的更改吗？`)) {
      setDiffs(diffs().map(d => {
        if (d.id === id) {
          return { ...d, newVal: d.oldVal }
        }
        return d
      }))
      toast.success(`字段 [${name}] 已成功重置回初始值。`)
    }
  }

  const handleApproveAll = () => {
    toast.success('所有字段更动已通过实体变更审计并成功归档。')
  }

  return (
    <Card variant="glass" class="p-5 space-y-4 text-left">
      {/* 标题与操作栏 */}
      <div class="flex justify-between items-start">
        <div>
          <h3 class="text-sm font-700 text-[var(--text-primary)]">实体模型数据差异对比审计</h3>
          <p class="text-xs text-[var(--text-secondary)] mt-0.5">高亮显示版本迭代或配置变更时的精确修改字段对比</p>
        </div>

        <div class="flex gap-2">
          <div class="w-48 scale-90 origin-right">
            <Input 
              prefixIcon="i-carbon-search" 
              placeholder="搜索字段名称..."
              value={searchQuery()}
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
            />
          </div>
          <Button variant="primary" size="sm" onClick={handleApproveAll}>
            全部批准提交
          </Button>
        </div>
      </div>

      {/* 变动比对网格 */}
      <div class="border border-[var(--border)] rounded-xl overflow-hidden text-xs">
        <div class="grid grid-cols-12 p-3 bg-[rgba(255,255,255,0.05)] font-700 text-[var(--text-secondary)] border-b border-[var(--border)] gap-2">
          <span class="col-span-3">字段与标识符</span>
          <span class="col-span-1">敏感等级</span>
          <span class="col-span-3">变更前原始值 (Original)</span>
          <span class="col-span-3">变更后当前值 (Modified)</span>
          <span class="col-span-2">操作</span>
        </div>

        <div class="divide-y divide-[var(--border)]">
          <For keyed={false} each={filteredDiffs()} fallback={
            <div class="p-8 text-center text-xs text-[var(--text-muted)]">暂无变更差异数据</div>
          }>
            {(d) => {
              const isModified = createMemo(() => d.oldVal !== d.newVal);
              
              return (
                <div class="grid grid-cols-12 p-3 items-center gap-2 hover:bg-[rgba(255,255,255,0.05)] transition-colors">
                  {/* 字段描述 */}
                  <div class="col-span-3 flex flex-col gap-0.5">
                    <span class="font-600 text-[var(--text-primary)]">{d.fieldName}</span>
                    <code class="text-[9px] text-[var(--text-muted)] font-mono">{d.fieldKey}</code>
                  </div>

                  {/* 敏感等级 */}
                  <span class="col-span-1">
                    <span class={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                      d.severity === 'high' ? 'bg-[rgba(244,63,94,0.1)] text-rose-400 border border-[rgba(244,63,94,0.2)]' :
                      d.severity === 'medium' ? 'bg-[rgba(245,158,11,0.1)] text-amber-400 border border-[rgba(245,158,11,0.2)]' :
                      'bg-[rgba(100,116,139,0.1)] text-slate-400'
                    }`}>
                      {d.severity === 'high' ? '高危' : d.severity === 'medium' ? '中度' : '轻微'}
                    </span>
                  </span>

                  {/* 旧值 */}
                  <div class="col-span-3 bg-[rgba(244,63,94,0.05)] border border-[rgba(244,63,94,0.1)] rounded px-2.5 py-1.5 font-mono text-[10px] text-rose-400 line-through truncate" title={d.oldVal}>
                    {d.oldVal}
                  </div>

                  {/* 新值 */}
                  <div class={`col-span-3 border rounded px-2.5 py-1.5 font-mono text-[10px] truncate ${
                    isModified() 
                      ? 'bg-[rgba(16,185,129,0.05)] border-[rgba(16,185,129,0.2)] text-emerald-400 font-bold' 
                      : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.05)] text-[var(--text-secondary)]'
                  }`} title={d.newVal}>
                    {d.newVal}
                  </div>

                  {/* 回滚操作 */}
                  <div class="col-span-2">
                    <Show when={isModified()}>
                      <Button size="sm" variant="outline" class="scale-90 py-1" onClick={() => handleRollback(d.id, d.fieldName)}>
                        回滚至旧值
                      </Button>
                    </Show>
                  </div>
                </div>
              )
            }}
          </For>
        </div>
      </div>
    </Card>
  )
}
