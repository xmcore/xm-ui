import { Component, Show } from 'solid-js'

export interface CardroomActionBarProps {
  phase: 'idle' | 'deal' | 'grab_banker' | 'betting' | 'showdown' | 'settlement'
  onGrabBanker?: (multiplier: number) => void
  onPlaceBet?: (multiplier: number) => void
  onShowdown?: () => void
  onReady?: () => void
  assetsBase?: string
}

export const CardroomActionBar: Component<CardroomActionBarProps> = (props) => {
  const base = () => props.assetsBase || '/assets'

  return (
    <div class="flex items-center justify-center gap-3 py-2 w-full select-none">
      {/* 准备阶段 */}
      <Show when={props.phase === 'idle' || props.phase === 'settlement'}>
        <button
          onClick={props.onReady}
          class="px-8 py-2.5 rounded-full bg-gradient-to-b from-amber-400 to-amber-600 text-white font-bold text-base shadow-[0_4px_12px_rgba(217,119,6,0.4)] active:scale-95 transition-transform"
        >
          开始准备
        </button>
      </Show>

      {/* 抢庄阶段：不抢、1倍、2倍、3倍、4倍 */}
      <Show when={props.phase === 'grab_banker'}>
        <div class="flex items-center gap-2 animate-bounce-once">
          <button
            onClick={() => props.onGrabBanker?.(0)}
            class="px-4 py-2 rounded-xl bg-[rgba(51,65,85,0.8)] text-white font-bold text-sm shadow hover:bg-slate-700 active:scale-95 transition-transform border border-slate-500"
          >

            不抢
          </button>
          {[1, 2, 3, 4].map((mult) => (
            <button
              onClick={() => props.onGrabBanker?.(mult)}
              class="relative active:scale-95 transition-transform hover:brightness-110"
            >
              <img
                src={`${base()}/niuniu/font_nn_jb_qz${mult}.png`}
                alt={`抢${mult}倍`}
                class="h-10 object-contain drop-shadow"
                onError={(e) => {
                  // 回退纯样式
                  e.currentTarget.style.display = 'none'
                  const parent = e.currentTarget.parentElement
                  if (parent) {
                    parent.innerHTML = `<span class="px-3 py-1.5 bg-amber-500 text-white font-bold rounded-lg text-sm shadow">${mult}倍</span>`
                  }
                }}
              />
            </button>
          ))}
        </div>
      </Show>

      {/* 下注阶段：1倍、2倍、3倍、4倍 */}
      <Show when={props.phase === 'betting'}>
        <div class="flex items-center gap-3 animate-fade-in">
          {[1, 2, 3, 4].map((mult) => (
            <button
              onClick={() => props.onPlaceBet?.(mult)}
              class="relative active:scale-95 transition-transform hover:brightness-110"
            >
              <img
                src={`${base()}/niuniu/t_nn_x${mult}.png`}
                alt={`下注${mult}倍`}
                class="h-9 object-contain drop-shadow"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                  const parent = e.currentTarget.parentElement
                  if (parent) {
                    parent.innerHTML = `<span class="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-bold rounded-xl text-sm shadow">${mult}倍</span>`
                  }
                }}
              />
            </button>
          ))}
        </div>
      </Show>

      {/* 亮牌阶段 */}
      <Show when={props.phase === 'showdown'}>
        <button
          onClick={props.onShowdown}
          class="relative active:scale-95 transition-transform hover:brightness-110"
        >
          <img
            src={`${base()}/niuniu/font_nn_kp_kpz.png`}
            alt="开牌"
            class="h-11 object-contain drop-shadow-md animate-pulse"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
              const parent = e.currentTarget.parentElement
              if (parent) {
                parent.innerHTML = `<span class="px-8 py-2.5 bg-gradient-to-b from-amber-400 to-amber-600 text-white font-bold text-base rounded-full shadow-lg">立即亮牌</span>`
              }
            }}
          />
        </button>
      </Show>
    </div>
  )
}
