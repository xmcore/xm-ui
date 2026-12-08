import { Component } from 'solid-js'

export interface OddsMeterProps {
  winRate: number // 0.0 to 1.0 (e.g. 0.65 = 65%)
  tieRate?: number
  breakEvenRate?: number // 盈亏平衡胜率线
  ev?: number // 期望值 EV
  class?: string
}

export const OddsMeter: Component<OddsMeterProps> = (props) => {
  const winPercent = () => Math.min(100, Math.max(0, Math.round(props.winRate * 100)))
  const evPositive = () => (props.ev ?? 0) >= 0

  return (
    <div
      class={[
        'p-2.5 rounded-lg bg-white border border-slate-200 shadow-sm flex flex-col gap-1.5',
        props.class || '',
      ].filter(Boolean).join(' ')}
    >
      <div class="flex items-center justify-between text-xs">
        <span class="text-slate-500 font-medium">成牌/胜率预测</span>
        <div class="flex items-center gap-2">
          {typeof props.ev === 'number' && (
            <span
              class={[
                'font-bold text-[11px] px-1.5 py-0.2 rounded',
                evPositive()
                  ? 'text-[var(--brand)] bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.25)]'
                  : 'text-rose-700 bg-rose-50 border border-rose-200',
              ].join(' ')}
            >
              EV: {evPositive() ? '+' : ''}{props.ev.toFixed(2)}
            </span>
          )}
          <span class="font-extrabold text-slate-800 text-sm">{winPercent()}%</span>
        </div>
      </div>

      {/* 进度条 */}
      <div class="relative w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
        <div
          class="h-full rounded-full transition-all duration-300 bg-[var(--brand)]"
          style={{ width: `${winPercent()}%` }}
        />
        {/* 盈亏平衡基准线 */}
        {typeof props.breakEvenRate === 'number' && (
          <div
            class="absolute top-0 bottom-0 w-0.5 bg-amber-500 z-10"
            style={{ left: `${Math.round(props.breakEvenRate * 100)}%` }}
            title={`底池盈亏平衡点: ${(props.breakEvenRate * 100).toFixed(1)}%`}
          />
        )}
      </div>

      {typeof props.breakEvenRate === 'number' && (
        <div class="flex items-center justify-between text-[10px] text-slate-400">
          <span>底池赔率平衡点: {(props.breakEvenRate * 100).toFixed(0)}%</span>
          <span>
            {props.winRate >= props.breakEvenRate ? (
              <span class="text-[var(--brand)] font-semibold">胜率 &gt; 底池赔率，正期望（跟注）</span>
            ) : (
              <span class="text-slate-500">胜率 &lt; 赔率，负期望（弃牌）</span>
            )}
          </span>
        </div>
      )}
    </div>
  )
}
