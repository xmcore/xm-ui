/**
 * @file ParticleOrbitWheel.solid.tsx
 * @description 3D 环形光轨格式轮盘零件 (能量水晶公转矩阵与磁吸选择)
 * 严格遵从单文件 ≤ 300 行死锁红线
 */

import { Component, For, createSignal, onCleanup, onSettled } from 'solid-js'

export interface OrbitFormatItem {
  id: string
  label: string
  subText?: string
  badge?: string
  category: 'video' | 'audio' | 'image'
}

export interface ParticleOrbitWheelProps {
  items: OrbitFormatItem[]
  selectedId: string
  onSelect: (item: OrbitFormatItem) => void
  disabled?: boolean
  radius?: number
}

export const ParticleOrbitWheel: Component<ParticleOrbitWheelProps> = (props) => {
  const [rotationAngle, setRotationAngle] = createSignal(0)
  const [isPaused, setIsPaused] = createSignal(false)
  let animId = 0

  onSettled(() => {
    let lastTime = performance.now()
    const loop = (now: number) => {
      const delta = now - lastTime
      lastTime = now
      if (!isPaused() && !props.disabled) {
        // 每秒公转约 8 度
        setRotationAngle((prev) => (prev + (delta * 0.00015)) % (Math.PI * 2))
      }
      animId = requestAnimationFrame(loop)
    }
    animId = requestAnimationFrame(loop)

    onCleanup(() => {
      cancelAnimationFrame(animId)
    })
  })

  const baseRadius = () => props.radius || 260
  const count = () => props.items.length

  return (
    <div
      class="relative w-full h-full flex items-center justify-center pointer-events-none select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <For each={props.items}>
        {(item, index) => {
          const isSelected = () => props.selectedId === item.id

          // 计算当前节点的角度与 3D 椭圆轨道坐标 (俯仰倾斜扩阔至 0.68，保证与中心大圆疏朗协调)
          const angle = () => rotationAngle() + (index() / count()) * Math.PI * 2
          const x = () => Math.cos(angle()) * baseRadius()
          const y = () => Math.sin(angle()) * (baseRadius() * 0.68)
          const zIndex = () => Math.round((Math.sin(angle()) + 1) * 50) + 10
          const scale = () => 0.82 + ((Math.sin(angle()) + 1) * 0.18)
          const opacity = () => 0.5 + ((Math.sin(angle()) + 1) * 0.5)

          return (
            <div
              onClick={() => {
                if (props.disabled) return
                props.onSelect(item)
              }}
              style={{
                transform: `translate3d(${x()}px, ${y()}px, 0) scale(${isSelected() ? scale() * 1.15 : scale()})`,
                'z-index': isSelected() ? 99 : zIndex(),
                opacity: isSelected() ? 1 : opacity(),
              }}
              class={`pointer-events-auto absolute transition-transform duration-100 ease-out cursor-pointer flex flex-col items-center group`}
            >
              {/* 格式晶体胶囊 */}
              <div
                class={`px-3 py-1.5 rounded-full border transition-all duration-300 flex items-center gap-1.5 backdrop-blur-md shadow-sm ${
                  isSelected()
                    ? 'bg-[rgba(37,99,235,0.9)] border-blue-400 text-white shadow-[rgba(59,130,246,0.5)] shadow-md ring-2 ring-[rgba(96,165,250,0.6)]'
                    : 'bg-[rgba(255,255,255,0.85)] dark:bg-[rgba(15,23,42,0.85)] border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:scale-105'
                }`}
              >
                <span class="text-xs font-bold tracking-wider uppercase font-mono">{item.label}</span>
                {item.badge && (
                  <span
                    class={`text-[9px] px-1 py-0.2 rounded font-medium ${
                      isSelected() ? 'bg-[rgba(255,255,255,0.2)] text-white' : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>

              {/* 选中时的垂直能量引力光柱 */}
              {isSelected() && (
                <div class="w-1 h-3 bg-gradient-to-b from-blue-400 to-transparent rounded-full animate-pulse mt-1" />
              )}
            </div>
          )
        }}
      </For>
    </div>
  )
}

export default ParticleOrbitWheel
