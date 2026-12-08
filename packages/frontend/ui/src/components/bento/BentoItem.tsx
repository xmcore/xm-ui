import { createSignal, onSettled, JSX, merge, Show } from '../../utils/solidCompat';
export interface BentoItemProps {
  class?: string
  colSpan?: 1 | 2 | 3 | 4
  rowSpan?: 1 | 2
  children: JSX.Element
  onClick?: () => void
  /** Enables a spotlight that follows the cursor inside the card */
  spotlight?: boolean
}

export function BentoItem(rawProps: BentoItemProps) {
  const props = merge({ colSpan: 1, rowSpan: 1, spotlight: true }, rawProps)
  
  let itemRef!: HTMLDivElement
  const [mousePos, setMousePos] = createSignal({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = createSignal(false)

  const handleMouseMove = (e: MouseEvent) => {
    if (!itemRef) return
    const rect = itemRef.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    })
  }

  const colClasses = {
    1: 'col-span-1',
    2: 'col-span-1 md:col-span-2',
    3: 'col-span-1 md:col-span-3',
    4: 'col-span-1 md:col-span-4',
  }

  const rowClasses = {
    1: 'row-span-1',
    2: 'row-span-1 md:row-span-2',
  }

  const getSpanClass = () => {
    return `${colClasses[props.colSpan as keyof typeof colClasses]} ${rowClasses[props.rowSpan as keyof typeof rowClasses]}`
  }

  return (
    <div
      ref={itemRef!}
      class={`relative group flex flex-col justify-between overflow-hidden rounded-[24px] transition-all duration-500 ease-out ${props.onClick ? 'cursor-pointer hover:scale-[1.02] hover:-translate-y-1' : ''} border border-[rgba(255,255,255,0.2)] bg-[rgba(255,255,255,0.3)] backdrop-blur-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.12)] ${getSpanClass()} ${props.class || ''}`}
      onClick={props.onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 聚光灯跟随效果层 */}
      <Show when={props.spotlight !== false}>
        <div
          class="pointer-events-none absolute -inset-px rounded-[24px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 z-0 mix-blend-overlay"
          style={{
            background: `radial-gradient(600px circle at ${mousePos().x}px ${mousePos().y}px, rgba(255,255,255,0.4), transparent 40%)`,
          }}
        />
      </Show>
      
      {/* 内部高光边缘层（Apple 风格） */}
      <div class="pointer-events-none absolute inset-0 rounded-[24px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)] z-0" />

      {/* 实体内容插槽 */}
      <div class="relative z-10 w-full h-full flex flex-col p-6">
        {props.children}
      </div>
    </div>
  )
}
