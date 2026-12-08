import { onCleanup, createSignal, onSettled, Show, JSX, createEffect, omit, createTrackedEffect } from '../utils/solidCompat';
export interface CountdownProps {
  /** 目标截止时间：毫秒时间戳或 Date 对象 */
  value: number | Date
  /** 格式化格式，默认 "HH:mm:ss" */
  format?: string
  /** 结束回调 */
  onFinish?: () => void
  /** 前缀 */
  prefix?: string | JSX.Element
  /** 后缀 */
  suffix?: string | JSX.Element
  class?: string
}

export function Countdown(props: CountdownProps) {

  const format = () => props.format ?? 'HH:mm:ss'
  const targetTime = () => {
    return props.value instanceof Date ? props.value.getTime() : props.value
  }

  const [timeLeft, setTimeLeft] = createSignal(0)
  let timerId: any = null

  const calculateTimeLeft = () => {
    const now = Date.now()
    const diff = targetTime() - now
    if (diff <= 0) {
      setTimeLeft(0)
      if (timerId) {
        clearInterval(timerId)
        timerId = null
      }
      props.onFinish?.()
    } else {
      setTimeLeft(diff)
    }
  }

  createTrackedEffect(() => {
    // 目标时间变更时，重新计算并开始定时器
    if (timerId) clearInterval(timerId)
    calculateTimeLeft()
    
    timerId = setInterval(() => {
      calculateTimeLeft()
    }, 1000)
  })

  onCleanup(() => {
    if (timerId) clearInterval(timerId)
  })

  // 解析并格式化剩余时间
  const formattedText = () => {
    const totalMs = timeLeft()
    if (totalMs <= 0) return format().replace(/[dDHhmsS]/g, '0')

    const seconds = Math.floor(totalMs / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    const s = seconds % 60
    const m = minutes % 60
    const h = hours % 24
    const d = days

    let result = format()

    // 格式占位替换
    if (result.includes('D')) {
      result = result.replace('D', String(d))
    } else if (result.includes('d')) {
      // 包含 d 则将天数折算到小时或直接显示
      result = result.replace('d', String(d).padStart(2, '0'))
    }

    // 小时替换
    const displayHours = result.includes('D') || result.includes('d') ? h : hours
    result = result.replace('H', String(displayHours).padStart(2, '0'))
    result = result.replace('h', String(displayHours))

    // 分钟替换
    result = result.replace('m', String(m).padStart(2, '0'))

    // 秒数替换
    result = result.replace('s', String(s).padStart(2, '0'))

    return result
  }

  return (
    <div class={`inline-flex items-center gap-1 font-mono text-sm ${props.class || ''}`}>
      <Show when={props.prefix}>
        <span class="text-[var(--text-secondary)]">{props.prefix}</span>
      </Show>
      
      {/* 倒计时数字内容，采用 monospaced text-primary */}
      <span class="text-[var(--text-primary)] font-bold text-base bg-[var(--bg-panel)] px-2 py-0.5 rounded-lg border border-[var(--border-subtle)]">
        {formattedText()}
      </span>

      <Show when={props.suffix}>
        <span class="text-[var(--text-secondary)]">{props.suffix}</span>
      </Show>
    </div>
  )
}
