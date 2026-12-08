/**
 * FlipClock — 纯净浅色拟物机械翻页时钟
 * 遵循星码生态单一纯净白色基调、100% 绑定产品主题色令牌、纯中文零冗余英文、宽度自适应内容 (w-fit)。
 */
import { createSignal, onSettled } from '../../utils/solidCompat'

export interface FlipClockProps {
  /** 顶部专注状态标语（纯中文，缺省为「深度专注 · 勿扰模式」） */
  text?: string
  class?: string
}

function padZero(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

function FlipDigitCard(props: { value: string; label: string; accent?: boolean }) {
  return (
    <div class="flex flex-col items-center gap-1.5">
      <div
        class={[
          'relative flex items-center justify-center w-[68px] h-[78px] sm:w-[76px] sm:h-[86px] rounded-xl overflow-hidden shadow-xs border',
          props.accent
            ? 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.24)]'
            : 'bg-[#f9fafb] border-[var(--border,#e5e7eb)]',
        ]}
      >
        {/* 上半页微高光层 */}
        <div
          class="absolute inset-x-0 top-0 h-1/2 pointer-events-none"
          style={{
            background: props.accent
              ? 'linear-gradient(to bottom, rgba(255,255,255,0.55), rgba(255,255,255,0.08))'
              : 'linear-gradient(to bottom, #ffffff, #f9fafb)',
          }}
        />
        {/* 机械翻页折缝与左右轴扣 */}
        <div
          class="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] z-20"
          style={{
            background: props.accent
              ? 'rgba(var(--brand-rgb), 0.22)'
              : 'rgba(15, 23, 42, 0.08)',
          }}
        />
        <span
          class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2.5 rounded-r-xs z-20"
          style={{
            background: props.accent
              ? 'rgba(var(--brand-rgb), 0.28)'
              : 'rgba(15, 23, 42, 0.12)',
          }}
        />
        <span
          class="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-2.5 rounded-l-xs z-20"
          style={{
            background: props.accent
              ? 'rgba(var(--brand-rgb), 0.28)'
              : 'rgba(15, 23, 42, 0.12)',
          }}
        />
        <span
          class={[
            'relative z-10 text-[38px] sm:text-[42px] leading-none font-bold font-mono tabular-nums tracking-tight',
            props.accent ? 'text-[var(--brand)]' : 'text-[var(--text-primary,#111827)]',
          ]}
        >
          {props.value}
        </span>
      </div>
      <span class="text-[11px] font-medium text-[var(--text-secondary,#6b7280)]">
        {props.label}
      </span>
    </div>
  )
}

export function FlipClock(props: FlipClockProps) {
  const [now, setNow] = createSignal(new Date())

  onSettled(() => {
    const timer = setInterval(() => {
      setNow(new Date())
    }, 1000)
    return () => clearInterval(timer)
  })

  const hours = () => padZero(now().getHours())
  const minutes = () => padZero(now().getMinutes())
  const seconds = () => padZero(now().getSeconds())

  const dateStr = () => {
    const d = now()
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
  }

  const badgeText = () => props.text?.trim() || '深度专注 · 勿扰模式'

  return (
    <div
      class={`relative inline-flex flex-col items-center justify-center gap-3.5 px-5 py-4 sm:px-6 sm:py-5 w-fit max-w-full rounded-2xl bg-[#ffffff] border border-[var(--border,#e5e7eb)] text-[var(--text-primary,#111827)] select-none overflow-hidden font-sans shadow-2xs ${props.class || ''}`}
    >
      {/* 浅色主题品牌微网格底纹 */}
      <div
        class="absolute inset-0 pointer-events-none"
        style={{
          'background-size': '24px 24px',
          'background-image':
            'linear-gradient(to right, rgba(var(--brand-rgb, 47, 126, 246), 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--brand-rgb, 47, 126, 246), 0.045) 1px, transparent 1px)',
        }}
      />

      {/* 顶部主题色专注胶囊 */}
      <div class="relative z-10 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)] max-w-full">
        <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-pulse shrink-0" />
        <span class="text-xs font-semibold truncate">{badgeText()}</span>
      </div>

      {/* 时 / 分 / 秒 紧凑翻页字牌组 */}
      <div class="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3">
        <FlipDigitCard value={hours()} label="时" />

        <div class="flex flex-col gap-2.5 pb-5">
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] opacity-60 animate-pulse" />
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] opacity-60 animate-pulse" />
        </div>

        <FlipDigitCard value={minutes()} label="分" />

        <div class="flex flex-col gap-2.5 pb-5">
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] opacity-60 animate-pulse" />
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] opacity-60 animate-pulse" />
        </div>

        <FlipDigitCard value={seconds()} label="秒" accent />
      </div>

      {/* 底部纯中文日期栏 */}
      <div class="relative z-10 text-xs font-medium text-[var(--text-secondary,#6b7280)] tabular-nums">
        {dateStr()}
      </div>
    </div>
  )
}
