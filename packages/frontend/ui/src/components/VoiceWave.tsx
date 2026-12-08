import { onCleanup, createSignal, createEffect, For, createTrackedEffect } from '../utils/solidCompat';
export interface VoiceWaveProps {
  active?: boolean
  color?: 'brand' | 'colorful'
  speed?: 'slow' | 'normal' | 'fast'
  height?: number
  class?: string
}

export function VoiceWave(props: VoiceWaveProps) {
  const [bars, setBars] = createSignal<number[]>([10, 15, 20, 25, 20, 15, 10])
  let intervalId: any

  createTrackedEffect(() => {
    if (props.active !== false) {
      const delay = props.speed === 'slow' ? 150 : props.speed === 'fast' ? 60 : 100
      intervalId = setInterval(() => {
        setBars(Array.from({ length: 9 }, () => Math.floor(Math.random() * 24) + 6))
      }, delay)
    } else {
      setBars([8, 8, 8, 8, 8, 8, 8, 8, 8])
      if (intervalId) clearInterval(intervalId)
    }
  })

  onCleanup(() => {
    if (intervalId) clearInterval(intervalId)
  })

  const getBgClass = (index: number) => {
    if (props.color === 'colorful') {
      const colors = [
        'bg-blue-500',
        'bg-indigo-500',
        'bg-purple-500',
        'bg-pink-500',
        'bg-red-500',
        'bg-orange-500',
        'bg-yellow-500',
        'bg-green-500',
        'bg-teal-500'
      ]
      return colors[index % colors.length]
    }
    return 'bg-[var(--brand,#2f7ef6)]'
  }

  return (
    <div 
      class={`flex items-center justify-center gap-1 h-10 px-4 rounded-xl border border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)] backdrop-blur-md ${props.class || ''}`}
      style={{ height: `${props.height || 40}px` }}
    >
      <For keyed={false} each={bars()}>
        {(barHeight, index) => (
          <div
            class={`w-1 rounded-full transition-all duration-150 ${getBgClass(index)} shadow-[0_0_8px_var(--brand-glow)]`}
            style={{
              height: `${barHeight()}px`,
              opacity: props.active !== false ? '0.96' : '0.4'
            }}
          />
        )}
      </For>
    </div>
  )
}
