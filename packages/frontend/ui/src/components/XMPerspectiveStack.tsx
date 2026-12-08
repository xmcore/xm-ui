import { createSignal, createMemo, type JSX, onSettled, For } from '../utils/solidCompat';
export interface XMPerspectiveStackProps<T> {
  items: T[]
  /**
   * 渲染每个层叠卡片的具名插槽
   */
  children: (item: T, index: number) => JSX.Element
  class?: string
}

export function XMPerspectiveStack<T>(props: XMPerspectiveStackProps<T>) {
  let containerRef!: HTMLDivElement
  const [rotation, setRotation] = createSignal({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = createSignal(false)

  onSettled(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef) return
      const rect = containerRef.getBoundingClientRect()
      // 计算相对于中心的坐标
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      
      // 限制倾斜角度在 -8 到 8 度之间，创造顺滑的物理阻尼微动效
      setRotation({
        x: -(y / rect.height) * 16,
        y: (x / rect.width) * 16,
      })
    }
    
    const handleMouseLeave = () => {
      setIsHovered(false)
      setRotation({ x: 0, y: 0 })
    }
    const handleMouseEnter = () => setIsHovered(true)

    containerRef.addEventListener('mousemove', handleMouseMove)
    containerRef.addEventListener('mouseleave', handleMouseLeave)
    containerRef.addEventListener('mouseenter', handleMouseEnter)
    
    return () => {
      if(containerRef) {
        containerRef.removeEventListener('mousemove', handleMouseMove)
        containerRef.removeEventListener('mouseleave', handleMouseLeave)
        containerRef.removeEventListener('mouseenter', handleMouseEnter)
      }
    };
  })

  return (
    <div
      ref={containerRef}
      class={`relative w-full min-h-[500px] max-w-5xl mx-auto flex items-center justify-center ${props.class || ''}`}
      style={{
        perspective: '1400px',
        "transform-style": "preserve-3d"
      }}
    >
      <div
        class="relative w-full h-full flex items-center justify-center ease-out"
        style={{
          transition: isHovered() ? 'transform 0.1s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          transform: `rotateX(${rotation().x}deg) rotateY(${rotation().y}deg)`,
          "transform-style": "preserve-3d"
        }}
      >
        <For keyed={false} each={props.items}>
          {(item, i) => {
            const cardStyle = createMemo(() => {
              const index = i
              const total = props.items.length
              const baseTranslateZ = -(total - 1 - index) * 120
              const hoverTranslateZ = -(total - 1 - index) * 160 // hover时散开
              const baseTranslateY = -(total - 1 - index) * 40
              const hoverTranslateY = -(total - 1 - index) * 60

              return {
                transform: `translateZ(${isHovered() ? hoverTranslateZ : baseTranslateZ}px) translateY(${isHovered() ? hoverTranslateY : baseTranslateY}px)`,
                opacity: 1 - (total - 1 - index) * 0.2,
                "transform-style": "preserve-3d",
                "z-index": index,
                filter: `blur(${(total - 1 - index) * 2}px)`, // 景深效果
              }
            })

            return (
              <div
                class="absolute w-full max-w-2xl transform-gpu transition-all duration-700 ease-out"
                style={cardStyle()}
              >
                {typeof props.children === 'function' ? props.children(item, i) : null}
              </div>
            )
          }}
        </For>
      </div>
    </div>
  )
}
