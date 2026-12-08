import { onCleanup, createSignal, createMemo, For, Show, createTrackedEffect } from '../utils/solidCompat';
export interface TinderCard {
  id: string | number
  title: string
  desc?: string
  image?: string
}

export interface TinderSwipeProps {
  cards: TinderCard[]
  onSwipe?: (direction: 'left' | 'right', card: TinderCard) => void
  onEmpty?: () => void
  loop?: boolean
  class?: string
}

export function TinderSwipe(props: TinderSwipeProps) {
  const [removedCount, setRemovedCount] = createSignal(0)
  const activeCards = createMemo(() => (props.cards || []).slice(removedCount()))
  const [offsetX, setOffsetX] = createSignal(0)
  const [offsetY, setOffsetY] = createSignal(0)
  const [isDragging, setIsDragging] = createSignal(false)
  const [isAnimating, setIsAnimating] = createSignal(false)
  const [swipeDir, setSwipeDir] = createSignal<'left' | 'right' | null>(null)

  let startX = 0
  let startY = 0

  // Watch if activeCards becomes empty
  createTrackedEffect(() => {
    if (activeCards().length === 0) {
      if (props.loop && props.cards && props.cards.length > 0) {
        setTimeout(() => {
          setRemovedCount(0)
        }, 300)
      } else if (props.onEmpty) {
        props.onEmpty()
      }
    }
  })

  const handleStart = (e: MouseEvent | TouchEvent) => {
    if (isAnimating() || activeCards().length === 0) return
    setIsDragging(true)

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    startX = clientX
    startY = clientY

    if (e.cancelable) {
      e.preventDefault()
    }
  }

  const handleMove = (e: MouseEvent | TouchEvent) => {
    if (!isDragging() || isAnimating()) return

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY

    const dx = clientX - startX
    const dy = clientY - startY

    setOffsetX(dx)
    setOffsetY(dy)

    if (dx > 40) {
      setSwipeDir('right')
    } else if (dx < -40) {
      setSwipeDir('left')
    } else {
      setSwipeDir(null)
    }
  }

  const handleEnd = () => {
    if (!isDragging()) return
    setIsDragging(false)

    const threshold = 120
    const dx = offsetX()

    if (Math.abs(dx) >= threshold) {
      // Swipe out card
      setIsAnimating(true)
      const dir = dx > 0 ? 'right' : 'left'
      // Project card coordinates offscreen
      setOffsetX(dx > 0 ? 500 : -500)
      
      setTimeout(() => {
        const swipedCard = activeCards()[0]
        setRemovedCount(c => c + 1)
        
        // Reset offset variables
        setOffsetX(0)
        setOffsetY(0)
        setSwipeDir(null)
        setIsAnimating(false)

        if (props.onSwipe && swipedCard) {
          props.onSwipe(dir, swipedCard)
        }
      }, 300)
    } else {
      // Spring back card
      setIsAnimating(true)
      setOffsetX(0)
      setOffsetY(0)
      setSwipeDir(null)
      setTimeout(() => {
        setIsAnimating(false)
      }, 200)
    }
  }

  // Register window mouse handlers during dragging to ensure smooth sliding even when leaving the card area
  createTrackedEffect(() => {
    if (isDragging()) {
      const onMove = (e: MouseEvent | TouchEvent) => handleMove(e)
      const onEnd = () => handleEnd()

      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup', onEnd)
      window.addEventListener('touchmove', onMove, { passive: false })
      window.addEventListener('touchend', onEnd)

      onCleanup(() => {
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup', onEnd)
        window.removeEventListener('touchmove', onMove)
        window.removeEventListener('touchend', onEnd)
      })
    }
  })

  const getCardStyle = (index: number) => {
    if (index === 0) {
      const rx = offsetX()
      const ry = offsetY()
      const rot = rx * 0.1
      
      return {
        transform: `translate3d(${rx}px, ${ry}px, 0) rotate(${rot}deg)`,
        'z-index': 20,
        transition: isDragging() ? 'none' : 'transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      }
    }
    
    // Background cards stacking layout
    const offsetScale = 1 - index * 0.05
    const translateY = index * 10
    
    return {
      transform: `translate3d(0, ${translateY}px, 0) scale(${offsetScale})`,
      'z-index': 10 - index,
      opacity: index > 2 ? 0 : 0.8 / index
    }
  }

  return (
    <div class={`relative w-full h-[180px] max-w-[280px] mx-auto select-none ${props.class || ''}`}>
      <Show 
        when={activeCards().length > 0}
        fallback={
          <div class="absolute inset-0 flex flex-col items-center justify-center border border-dashed border-[rgba(255,255,255,0.1)] rounded-2xl bg-[rgba(255,255,255,0.02)] text-xs text-[var(--text-muted)] font-medium">
            <span class="i-carbon-box text-xl mb-1.5 opacity-50" />
            暂无卡片推荐
          </div>
        }
      >
        <For keyed={false} each={activeCards()}>
          {(card, idx) => (
            <div
              onMouseDown={(e) => idx === 0 && handleStart(e)}
              onTouchStart={(e) => idx === 0 && handleStart(e)}
              style={getCardStyle(idx)}
              class={["absolute inset-0 rounded-2xl border shadow-lg overflow-hidden flex flex-col cursor-grab active:cursor-grabbing", {
                'border-slate-200 bg-white p-4': !card().image,
                'border-[rgba(255,255,255,0.2)] bg-slate-900': Boolean(card().image),
                'ring-1 ring-slate-200': idx === 0 && !card().image,
                'pointer-events-none': idx !== 0
              }]}
            >
              {/* 全幅背景图 + 底部渐变可读性遮罩 */}
              <Show when={card().image}>
                <div
                  class="absolute inset-0 bg-cover bg-center pointer-events-none"
                  style={{ 'background-image': `url("${card().image}")` }}
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[rgba(15,23,42,0.82)] via-[rgba(15,23,42,0.28)] to-transparent pointer-events-none" />
              </Show>

              <div class={['relative z-10 flex-1 flex flex-col', card().image ? 'justify-end p-4' : 'justify-center'].join(' ')}>
                <h4 class={['text-sm font-700 pointer-events-none truncate', card().image ? 'text-white' : 'text-[var(--text-primary)]'].join(' ')}>
                  {card().title}
                </h4>
                <Show when={card().desc}>
                  <p class={['text-[11px] font-medium mt-1 leading-relaxed pointer-events-none line-clamp-2', card().image ? 'text-[rgba(255,255,255,0.85)]' : 'text-[var(--text-secondary)]'].join(' ')}>
                    {card().desc}
                  </p>
                </Show>
              </div>

              {/* Feedback stamps */}
              <Show when={idx === 0 && swipeDir()}>
                <div 
                  style={{ opacity: Math.min(Math.abs(offsetX()) / 80, 1) }}
                  class={`absolute top-4 font-900 border-3 px-3 py-1 rounded text-base uppercase rotate-[-12deg] tracking-wider pointer-events-none transition-opacity duration-100
                    ${swipeDir() === 'right' ? 'left-4 border-[rgba(16,185,129,0.8)] text-emerald-500 bg-[rgba(16,185,129,0.1)]' : 'right-4 border-[rgba(244,63,94,0.8)] text-rose-500 bg-[rgba(244,63,94,0.1)]'}`}
                >
                  {swipeDir() === 'right' ? 'LIKE' : 'NOPE'}
                </div>
              </Show>
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}
