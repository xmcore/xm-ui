import { type Accessor } from '../utils/solidCompat';

export interface SphereEdgeNavProps {
  mousePos: Accessor<{ x: number; y: number }>
  onBoost: (vX: number, vY: number) => void
}

/**
 * 🚀 边缘主动航行控制区（置于 z-[58]，物理阻隔底层 3D 卡片误触与光标跳动，点击支持脉冲推力）
 */
export function SphereEdgeNav(props: SphereEdgeNavProps) {
  const mx = () => props.mousePos().x
  const my = () => props.mousePos().y

  return (
    <>
      {/* ⬅️ 左边缘加速区 */}
      <div
        class="absolute left-0 top-0 bottom-0 w-24 md:w-36 z-[58] flex items-center justify-start pl-4 md:pl-8 select-none pointer-events-auto group"
        onClick={() => props.onBoost(2.0, 0)}
      >
        <div class={`transition-all duration-300 flex scale-125 pointer-events-none ${mx() < -0.68 ? 'opacity-90 translate-x-0' : 'opacity-0 -translate-x-3'}`}>
          <span class="i-carbon-chevron-left text-5xl text-sky-400 sphere-flow-left drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]" style={{ "animation-delay": "0.3s" }} />
          <span class="i-carbon-chevron-left text-5xl text-sky-400 sphere-flow-left drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -ml-8" style={{ "animation-delay": "0.15s" }} />
          <span class="i-carbon-chevron-left text-5xl text-sky-400 sphere-flow-left drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -ml-8" style={{ "animation-delay": "0s" }} />
        </div>
      </div>

      {/* ➡️ 右边缘加速区 */}
      <div
        class="absolute right-0 top-0 bottom-0 w-24 md:w-36 z-[58] flex items-center justify-end pr-4 md:pr-8 select-none pointer-events-auto group"
        onClick={() => props.onBoost(-2.0, 0)}
      >
        <div class={`transition-all duration-300 flex scale-125 pointer-events-none ${mx() > 0.68 ? 'opacity-90 translate-x-0' : 'opacity-0 translate-x-3'}`}>
          <span class="i-carbon-chevron-right text-5xl text-sky-400 sphere-flow-right drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]" style={{ "animation-delay": "0s" }} />
          <span class="i-carbon-chevron-right text-5xl text-sky-400 sphere-flow-right drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -ml-8" style={{ "animation-delay": "0.15s" }} />
          <span class="i-carbon-chevron-right text-5xl text-sky-400 sphere-flow-right drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -ml-8" style={{ "animation-delay": "0.3s" }} />
        </div>
      </div>

      {/* ⬆️ 顶边缘加速区 */}
      <div
        class="absolute top-0 left-24 right-24 md:left-36 md:right-36 h-20 md:h-24 z-[58] flex items-start justify-center pt-3 select-none pointer-events-auto group"
        onClick={() => props.onBoost(0, 1.6)}
      >
        <div class={`transition-all duration-300 flex flex-col scale-125 pointer-events-none ${my() < -0.68 ? 'opacity-90 translate-y-0' : 'opacity-0 -translate-y-3'}`}>
          <span class="i-carbon-chevron-up text-5xl text-sky-400 sphere-flow-up drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]" style={{ "animation-delay": "0.3s" }} />
          <span class="i-carbon-chevron-up text-5xl text-sky-400 sphere-flow-up drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -mt-8" style={{ "animation-delay": "0.15s" }} />
          <span class="i-carbon-chevron-up text-5xl text-sky-400 sphere-flow-up drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -mt-8" style={{ "animation-delay": "0s" }} />
        </div>
      </div>

      {/* ⬇️ 底边缘加速区 */}
      <div
        class="absolute bottom-16 md:bottom-20 left-24 right-24 md:left-36 md:right-36 h-20 md:h-24 z-[58] flex items-end justify-center pb-3 select-none pointer-events-auto group"
        onClick={() => props.onBoost(0, -1.6)}
      >
        <div class={`transition-all duration-300 flex flex-col scale-125 pointer-events-none ${my() > 0.68 ? 'opacity-90 translate-y-0' : 'opacity-0 translate-y-3'}`}>
          <span class="i-carbon-chevron-down text-5xl text-sky-400 sphere-flow-down drop-shadow-[0_0_12px_rgba(56,189,248,0.7)]" style={{ "animation-delay": "0s" }} />
          <span class="i-carbon-chevron-down text-5xl text-sky-400 sphere-flow-down drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -mt-8" style={{ "animation-delay": "0.15s" }} />
          <span class="i-carbon-chevron-down text-5xl text-sky-400 sphere-flow-down drop-shadow-[0_0_12px_rgba(56,189,248,0.7)] -mt-8" style={{ "animation-delay": "0.3s" }} />
        </div>
      </div>
    </>
  )
}
