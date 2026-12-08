/**
 * CandleQuant — 金融量化K线与高频订单簿交易看板
 * 遵循 docs/standards/ 规范，单文件严格 ≤ 300 行，纯净浅色主题与零斜杠透明度
 */
import { createSignal, createMemo, onSettled, For } from 'solid-js'

export interface CandleQuantProps {
  text?: string
}

interface OrderItem {
  id: number
  price: string
  amount: string
  type: 'buy' | 'sell'
}

export function CandleQuant(props: CandleQuantProps) {
  let canvasRef: HTMLCanvasElement | undefined
  const [currentPrice, setCurrentPrice] = createSignal(68420.5)
  const [priceChange] = createSignal('+2.84%')
  const [orders, setOrders] = createSignal<OrderItem[]>([])

  const sellOrders = createMemo(() => orders().filter((o) => o.type === 'sell').slice(0, 4))
  const buyOrders = createMemo(() => orders().filter((o) => o.type === 'buy').slice(0, 4))

  onSettled(() => {
    const initOrders: OrderItem[] = []
    for (let i = 0; i < 14; i++) {
      const isSell = i < 7
      const offset = isSell ? (7 - i) * 1.5 : -(i - 6) * 1.5
      initOrders.push({
        id: i,
        price: (68420 + offset).toFixed(2),
        amount: (Math.random() * 1.8 + 0.1).toFixed(3),
        type: isSell ? 'sell' : 'buy',
      })
    }
    setOrders(initOrders)

    const orderTimer = setInterval(() => {
      const delta = (Math.random() - 0.49) * 4
      const newPrice = Math.max(65000, currentPrice() + delta)
      setCurrentPrice(newPrice)

      setOrders((prev) =>
        prev.map((o) =>
          Math.random() > 0.4
            ? { ...o, amount: (Math.random() * 2.2 + 0.05).toFixed(3) }
            : o,
        ),
      )
    }, 800)

    let animationId: number
    const candles: { open: number; close: number; high: number; low: number }[] = []
    let base = 68200
    for (let i = 0; i < 36; i++) {
      const diff = (Math.random() - 0.47) * 40
      const open = base
      const close = open + diff
      const high = Math.max(open, close) + Math.random() * 25
      const low = Math.min(open, close) - Math.random() * 25
      candles.push({ open, close, high, low })
      base = close
    }

    const render = () => {
      const canvas = canvasRef
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const width = (canvas.width = canvas.parentElement?.clientWidth || 600)
      const height = (canvas.height = canvas.parentElement?.clientHeight || 400)

      ctx.clearRect(0, 0, width, height)

      // 浅色网格线
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)'
      ctx.lineWidth = 1
      for (let y = 24; y < height; y += 36) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }

      const allHighs = candles.map((c) => c.high)
      const allLows = candles.map((c) => c.low)
      const maxP = Math.max(...allHighs) + 20
      const minP = Math.min(...allLows) - 20
      const range = maxP - minP || 1

      const toY = (p: number) => height - 16 - ((p - minP) / range) * (height - 32)

      const candleWidth = Math.max(3, (width - 24) / candles.length - 3)
      const gap = 3
      const maPoints: { x: number; y: number }[] = []

      candles.forEach((c, i) => {
        const x = 12 + i * (candleWidth + gap)
        const isUp = c.close >= c.open
        const color = isUp ? '#059669' : '#e11d48'

        ctx.strokeStyle = color
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x + candleWidth / 2, toY(c.high))
        ctx.lineTo(x + candleWidth / 2, toY(c.low))
        ctx.stroke()

        const topY = toY(Math.max(c.open, c.close))
        const botY = toY(Math.min(c.open, c.close))
        const bodyHeight = Math.max(2, botY - topY)

        ctx.fillStyle = color
        ctx.fillRect(x, topY, candleWidth, bodyHeight)

        maPoints.push({ x: x + candleWidth / 2, y: toY((c.open + c.close) / 2) })
      })

      if (maPoints.length > 1) {
        const brandColor = getComputedStyle(canvas).getPropertyValue('--brand').trim() || '#2f7ef6'
        ctx.strokeStyle = brandColor
        ctx.lineWidth = 1.8
        ctx.beginPath()
        maPoints.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        })
        ctx.stroke()
      }

      animationId = requestAnimationFrame(render)
    }

    render()

    return () => {
      clearInterval(orderTimer)
      cancelAnimationFrame(animationId)
    }
  })

  const strategyLabel = () => props.text?.trim() || '高频量化策略 · 阿尔法套利 v6'

  return (
    <div class="relative w-full h-full bg-white text-slate-800 select-none overflow-hidden flex flex-col font-sans">
      {/* 顶部行情看板条 */}
      <div class="min-h-10 py-1.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4">
        <div class="flex items-center gap-2.5 flex-wrap">
          <div class="flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-[var(--brand)] animate-pulse shrink-0" />
            <span class="font-bold font-mono text-sm tracking-wide text-slate-900">
              BTC/USDT
            </span>
            <span class="px-1.5 py-0.5 rounded text-[10px] bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.25)] text-[var(--brand)] font-medium">
              永续
            </span>
          </div>
          <div class="flex items-baseline gap-1.5 font-mono">
            <span class="text-base font-bold text-[var(--brand)]">
              ${currentPrice().toFixed(2)}
            </span>
            <span class="text-xs text-[var(--brand)] font-semibold">{priceChange()}</span>
          </div>
        </div>

        <div class="hidden md:flex items-center gap-4 text-[11px] font-mono text-slate-500">
          <span>24h 最高：<strong class="text-slate-800">$69,120</strong></span>
          <span>24h 最低：<strong class="text-slate-800">$67,450</strong></span>
          <span>24h 量：<strong class="text-slate-800">42,891</strong></span>
        </div>
      </div>

      {/* 主工作区：左侧 K 线图 + 右侧订单簿 */}
      <div class="flex-1 flex min-h-0 overflow-hidden">
        {/* 左侧主 K 线 */}
        <div class="relative flex-1 min-w-0 h-full p-2.5 flex flex-col bg-white">
          <div class="flex flex-wrap items-center justify-between gap-1 mb-1.5 text-[11px] font-mono text-slate-500">
            <div class="flex items-center gap-2.5">
              <span class="text-[var(--brand)] font-medium">7日均线: 68,340</span>
              <span class="text-slate-600 font-medium">25日均线: 68,180</span>
            </div>
            <span class="text-[10px] text-slate-400">周期：15分钟 · K线图</span>
          </div>
          <div class="relative flex-1 min-h-0 w-full overflow-hidden rounded-lg bg-slate-50 border border-slate-200">
            <canvas ref={canvasRef} class="w-full h-full block" />
          </div>
        </div>

        {/* 右侧实时高频订单簿 */}
        <div class="w-36 sm:w-44 shrink-0 border-l border-slate-200 bg-slate-50 p-2 flex flex-col font-mono text-[11px]">
          <div class="flex justify-between text-[10px] text-slate-500 border-b border-slate-200 pb-1 mb-1">
            <span>价格 (USDT)</span>
            <span>数量</span>
          </div>

          {/* 卖盘 (红) */}
          <div class="flex-1 flex flex-col justify-end gap-0.5 overflow-hidden">
            <For keyed={false} each={sellOrders()}>
              {(order) => (
                <div class="flex justify-between items-center text-rose-600 text-[10px]">
                  <span>{order().price}</span>
                  <span class="text-slate-500">{order().amount}</span>
                </div>
              )}
            </For>
          </div>

          {/* 中间最新价标牌 */}
          <div class="py-1 my-1 border-y border-slate-200 flex items-center justify-between text-xs font-bold text-[var(--brand)]">
            <span>${currentPrice().toFixed(0)}</span>
            <span class="text-[9px] text-slate-500 font-normal">价差 0.05</span>
          </div>

          {/* 买盘 (绿) */}
          <div class="flex-1 flex flex-col gap-0.5 overflow-hidden">
            <For keyed={false} each={buyOrders()}>
              {(order) => (
                <div class="flex justify-between items-center text-emerald-600 text-[10px]">
                  <span>{order().price}</span>
                  <span class="text-slate-500">{order().amount}</span>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>

      {/* 底部策略遥测状态栏 */}
      <div class="min-h-7 py-1 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 text-[10px] font-mono text-slate-600">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-[var(--brand)] font-semibold whitespace-nowrap">状态：实时撮合中</span>
          <span class="text-slate-300">|</span>
          <span class="text-slate-700 truncate">{strategyLabel()}</span>
        </div>
        <div class="flex items-center gap-2.5 whitespace-nowrap">
          <span class="text-slate-500">延迟：0.82ms</span>
          <span class="text-[var(--brand)] font-semibold">接口：正常</span>
        </div>
      </div>
    </div>
  )
}
