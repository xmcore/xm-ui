import { createSignal, Show } from '../utils/solidCompat';
export interface SwipeActionItem {
  label: string
  color: string
  onClick: () => void
}

export interface SwipeActionProps {
  children?: any
  actions?: SwipeActionItem[]
  leftActions?: SwipeActionItem[]
  rightActions?: SwipeActionItem[]
  leftSwipeEnabled?: boolean
  rightSwipeEnabled?: boolean
  class?: string
}

export function SwipeAction(props: SwipeActionProps) {
  const [swipeOffset, setSwipeOffset] = createSignal(0)
  let startX = 0
  let currentOffset = 0
  let isSwiping = false

  const leftSwipeEnabled = () => props.leftSwipeEnabled ?? true
  const rightSwipeEnabled = () => props.rightSwipeEnabled ?? true

  const leftActions = () => props.leftActions || []
  const rightActions = () => props.rightActions || props.actions || [
    { label: '置顶', color: 'bg-[var(--brand-10)]  text-[var(--brand)] border-l border-[var(--brand-10)] ', onClick: () => console.log('pinned') },
    { label: '删除', color: 'bg-red-50  text-red-500  border-l border-red-200 ', onClick: () => console.log('deleted') }
  ]

  const handlePointerDown = (e: PointerEvent) => {
    startX = e.clientX
    currentOffset = swipeOffset()
    isSwiping = true
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isSwiping) return
    const diff = e.clientX - startX
    let newOffset = currentOffset + diff
    
    const maxLeftSwipe = leftSwipeEnabled() ? -rightActions().length * 60 : 0
    const maxRightSwipe = rightSwipeEnabled() ? leftActions().length * 60 : 0

    if (newOffset > maxRightSwipe + 20) newOffset = maxRightSwipe + 20
    if (newOffset < maxLeftSwipe - 20) newOffset = maxLeftSwipe - 20
    
    // Lock movements if disabled
    if (!leftSwipeEnabled() && newOffset < 0) newOffset = 0
    if (!rightSwipeEnabled() && newOffset > 0) newOffset = 0
    
    setSwipeOffset(newOffset)
  }

  const handlePointerUp = () => {
    if (!isSwiping) return
    isSwiping = false
    const maxLeftSwipe = leftSwipeEnabled() ? -rightActions().length * 60 : 0
    const maxRightSwipe = rightSwipeEnabled() ? leftActions().length * 60 : 0
    
    if (swipeOffset() < maxLeftSwipe / 2) {
      setSwipeOffset(maxLeftSwipe)
    } else if (swipeOffset() > maxRightSwipe / 2) {
      setSwipeOffset(maxRightSwipe)
    } else {
      setSwipeOffset(0)
    }
  }

  return (
    <div 
      class={`relative w-full h-[48px] rounded-xl overflow-hidden touch-none select-none bg-[var(--bg-panel)] border border-[var(--border)] ${props.class ?? ''}`}
      style={{ 
        'mask-image': 'linear-gradient(to bottom, white, white)',
        '-webkit-mask-image': 'linear-gradient(to bottom, white, white)'
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Background Left Action Slots (Revealed on Swipe Right) */}
      <div 
        class="absolute inset-y-0 left-0 flex items-center h-full rounded-l-xl overflow-hidden transition-opacity duration-150"
        style={{ 
          opacity: swipeOffset() > 0 ? 1 : 0, 
          'pointer-events': swipeOffset() > 0 ? 'auto' : 'none' 
        }}
      >
        {leftActions().map(action => (
          <button 
            onClick={(e) => {
              e.stopPropagation()
              action.onClick()
              setSwipeOffset(0)
            }}
            class={`w-[60px] h-full flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${action.color}`}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Background Right Action Slots (Revealed on Swipe Left) */}
      <div 
        class="absolute inset-y-0 right-0 flex items-center h-full rounded-r-xl overflow-hidden transition-opacity duration-150"
        style={{ 
          opacity: swipeOffset() < 0 ? 1 : 0, 
          'pointer-events': swipeOffset() < 0 ? 'auto' : 'none' 
        }}
      >
        {rightActions().map(action => (
          <button 
            onClick={(e) => {
              e.stopPropagation()
              action.onClick()
              setSwipeOffset(0)
            }}
            class={`w-[60px] h-full flex items-center justify-center text-[10px] font-bold transition-colors cursor-pointer ${action.color}`}
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Front Swipable Content */}
      <div 
        class="absolute inset-0 rounded-xl bg-[rgba(255,255,255,0.8)] backdrop-blur-md flex items-center px-4 justify-between transition-transform duration-200 select-none pointer-events-none"
        style={{ transform: `translateX(${swipeOffset()}px)` }}
      >
        {props.children ? props.children : (
          <>
            {/* Right-swipe indicator (shows on left, pointing right) */}
            <Show when={rightSwipeEnabled()}>
              <span class="i-carbon-chevron-right text-[var(--text-muted)] animate-pulse opacity-50 mr-2.5 shrink-0" />
            </Show>

            <div class="flex-1 flex flex-col text-left min-w-0">
              <div class="text-[9px] font-bold text-slate-800 truncate">系统核心全局通知列表</div>
              <div class="text-[8px] text-slate-500 truncate">
                {leftSwipeEnabled() && rightSwipeEnabled() 
                  ? '左右滑动可对该通知进行快捷操作' 
                  : leftSwipeEnabled() 
                    ? '向左滑动可以展开快捷菜单进行操作' 
                    : '向右滑动可以展开快捷菜单进行操作'}
              </div>
            </div>

            {/* Left-swipe indicator (shows on right, pointing left) */}
            <Show when={leftSwipeEnabled()}>
              <span class="i-carbon-chevron-left text-[var(--text-muted)] animate-pulse opacity-50 ml-2.5 shrink-0" />
            </Show>
          </>
        )}
      </div>
    </div>
  )
}
