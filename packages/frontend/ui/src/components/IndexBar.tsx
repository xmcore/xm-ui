import { createSignal, createMemo, Show, For, onMount, onCleanup } from '../utils/solidCompat';
/**
 * IndexBar — 字母索引条（全功能标准零件）
 *
 * 用于通讯录、行业选择器、国家列表等按字母分组的长列表快速定位。
 *
 * 特性：
 * - 完整 28 位字母矩阵（可自定义），无数据字母优雅置灰
 * - 激活字母圆圈高亮 + scale 放大聚焦
 * - 点击 / 按住拖动 / 鼠标滚轮三合一操控
 * - 点击时向左弹出大字母水滴气泡回显（iOS 同款）
 */

export interface IndexBarProps {
  /** 完整索引列表（默认 A-Z + #），仅存在于 availableIndexes 中的才会高亮可点击 */
  indexes?: string[]
  /** 当前有数据的字母集合，不在此集合中的字母将置灰禁用 */
  availableIndexes?: string[]
  /** 外部受控激活字母（为空则内部自管理） */
  activeLetter?: string
  /** 选中时的回调 */
  onSelect?: (index: string) => void
  /** 自定义外层样式 */
  class?: string
  /** 是否为毛玻璃/深色背景模式 */
  glass?: boolean
}

const DEFAULT_INDEXES = [
  'A','B','C','D','E','F','G','H','I','J','K','L','M',
  'N','O','P','Q','R','S','T','U','V','W','X','Y','Z','#'
]

export function IndexBar(props: IndexBarProps) {
  let pillarRef: HTMLDivElement | undefined
  const [internalActive, setInternalActive] = createSignal<string | null>(null)
  const [isDragging, setIsDragging] = createSignal(false)
  const [indicatorLetter, setIndicatorLetter] = createSignal<string | null>(null)
  let indicatorTimer: number | undefined
  let wheelThrottleTimer: number | undefined

  const indexes = () => props.indexes || DEFAULT_INDEXES
  const available = () => props.availableIndexes ?? indexes()
  const activeLetter = () => props.activeLetter ?? internalActive()

  const availableSet = createMemo(() => new Set(available()))
  const isAvailable = (idx: string) => availableSet().has(idx)
  const isActive = (idx: string) => activeLetter() === idx

  // 触发字母跳转
  const triggerSelect = (letter: string) => {
    if (!isAvailable(letter)) return
    setInternalActive(letter)
    props.onSelect?.(letter)

    // 大字母水滴气泡回显
    setIndicatorLetter(letter)
    if (indicatorTimer) clearTimeout(indicatorTimer)
    indicatorTimer = window.setTimeout(() => setIndicatorLetter(null), 600)
  }

  // 根据 PointerEvent 的 Y 坐标命中对应字母
  const hitLetterByY = (e: PointerEvent) => {
    if (!pillarRef) return
    const rect = pillarRef.getBoundingClientRect()
    if (rect.height === 0) return
    const relY = e.clientY - rect.top
    const percent = Math.max(0, Math.min(0.9999, relY / rect.height))
    const idx = Math.floor(percent * indexes().length)
    const letter = indexes()[idx]
    if (letter) triggerSelect(letter)
  }

  const handlePointerDown = (e: PointerEvent) => {
    setIsDragging(true)
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) } catch (_) {}
    hitLetterByY(e)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (isDragging()) hitLetterByY(e)
  }

  const handlePointerUp = (e: PointerEvent) => {
    if (isDragging()) {
      setIsDragging(false)
      try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId) } catch (_) {}
    }
  }

  // 滚轮步进（天然 passive，不调用 preventDefault，消除 Chromium Violation）
  const handleWheel = (e: WheelEvent) => {
    if (wheelThrottleTimer) return
    wheelThrottleTimer = window.setTimeout(() => { wheelThrottleTimer = undefined }, 90)

    const avail = available()
    if (avail.length === 0) return
    const current = activeLetter() || ''
    let currIdx = avail.indexOf(current)
    if (currIdx === -1) currIdx = 0

    if (e.deltaY > 0) {
      const next = Math.min(avail.length - 1, currIdx + 1)
      if (next !== currIdx) triggerSelect(avail[next])
    } else if (e.deltaY < 0) {
      const prev = Math.max(0, currIdx - 1)
      if (prev !== currIdx) triggerSelect(avail[prev])
    }
  }

  onMount(() => {
    if (!pillarRef) return
    const onWheel = (e: WheelEvent) => handleWheel(e)
    pillarRef.addEventListener('wheel', onWheel, { passive: true })
    onCleanup(() => {
      pillarRef?.removeEventListener('wheel', onWheel)
      if (indicatorTimer) clearTimeout(indicatorTimer)
      if (wheelThrottleTimer) clearTimeout(wheelThrottleTimer)
    })
  })

  return (
    <div class={`flex flex-col items-center justify-center py-2 select-none z-50 w-6 ${props.class || ''}`}>
      {/* 字母索引胶囊药丸 */}
      <div
        ref={pillarRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        class={`rounded-full py-2 pointer-events-auto max-h-full flex flex-col items-center justify-center w-6 flex-1 touch-none ${
          props.glass
            ? 'bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] text-white'
            : 'bg-[var(--bg-card)] border border-[var(--border-subtle)]'
        }`}
        style={{ 'box-shadow': 'none' }}
      >
        <For keyed={false} each={indexes()}>
          {(idx) => {
            const avail = () => isAvailable(idx());
            const active = () => isActive(idx());
            return (
              <div
                onClick={() => avail() && triggerSelect(idx())}
                class={`relative flex items-center justify-center w-full flex-1 min-h-0 max-h-5 transition-all duration-200 ${
                  avail() ? 'cursor-pointer' : 'opacity-25 cursor-not-allowed'
                }`}
              >
                <div
                  class="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold transition-all duration-200"
                  style={{
                    background: active() ? 'var(--product-brand, #10B981)' : 'transparent',
                    color: active()
                      ? '#ffffff'
                      : props.glass
                        ? (avail() ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.35)')
                        : (avail() ? 'var(--text-primary)' : 'var(--text-muted)'),
                    transform: active() ? 'scale(1.2)' : 'scale(1)',
                  }}
                >
                  {idx()}
                </div>

                {/* 大字母水滴气泡回显 */}
                <Show when={idx() === indicatorLetter()}>
                  <div
                    class="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none z-50"
                    style={{ animation: 'xm-indexbar-bubble-in 0.15s cubic-bezier(0.34,1.56,0.64,1) forwards' }}
                  >
                    <div class="w-10 h-10 rounded-full rounded-br-none bg-[var(--product-brand,#10B981)] flex items-center justify-center -rotate-45 shadow-lg">
                      <span class="rotate-45 text-base font-black text-white leading-none">
                        {idx()}
                      </span>
                    </div>
                  </div>
                </Show>
              </div>
            )
          }}
        </For>
      </div>

      {/* 气泡动画 keyframes */}
      <style>{`
        @keyframes xm-indexbar-bubble-in {
          0% { opacity: 0; transform: translateY(-50%) scale(0.4) translateX(10px); }
          100% { opacity: 1; transform: translateY(-50%) scale(1) translateX(0); }
        }
      `}</style>
    </div>
  )
}
