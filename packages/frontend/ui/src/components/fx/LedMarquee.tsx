import { createMemo } from 'solid-js'

export interface LedMarqueeProps {
  /** 跑马灯主文案 */
  text?: string
  /** 循环滚动单圈耗时 (秒)，默认 24 */
  duration?: number
  /** 发光主色调，默认 '#06b6d4' (赛博青) */
  themeColor?: string
  /** 备用副标题提示 */
  subtitle?: string
}

export function LedMarquee(props: LedMarqueeProps) {
  const displayText = createMemo(() => {
    const raw = props.text?.trim()
    return raw || 'SYSTEM NODE DIAGNOSTICS • CLUSTER CLOUD DATA RECOVERY IN PROGRESS • DO NOT INTERRUPT'
  })

  const color = () => props.themeColor || '#06b6d4'

  return (
    <div class="relative w-full h-full bg-white overflow-hidden select-none flex flex-col justify-between p-6">
      {/* 1. LED 点阵微纹理背景 */}
      <div 
        class="absolute inset-0 pointer-events-none opacity-25"
        style={{
          'background-image': 'radial-gradient(circle, rgba(255,255,255,0.15) 1px, transparent 1px)',
          'background-size': '16px 16px'
        }}
      />

      {/* 顶部微态监控信息栏 */}
      <div class="relative z-10 flex items-center justify-between border-b border-[rgba(22,78,99,0.4)] pb-3 font-mono text-xs text-[rgba(34,211,238,0.7)]">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span class="font-bold tracking-wider text-cyan-300">XM-LED MARQUEE SYSTEM V2.4</span>
        </div>
        <div class="flex items-center gap-4 text-[11px] text-slate-400">
          <span>FREQ: 120Hz</span>
          <span>CLUSTER: ACTIVE</span>
          <span class="px-2 py-0.5 rounded bg-[rgba(8,51,68,0.6)] border border-[rgba(6,182,212,0.3)] text-cyan-400">SECURE DISGUISE</span>
        </div>
      </div>

      {/* 中央主视口：巨幕流光跑马灯轨道 */}
      <div class="relative z-10 my-auto w-full overflow-hidden py-12">
        {/* 上下发光导轨线 */}
        <div class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(6,182,212,0.6)] to-transparent" />
        <div class="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(6,182,212,0.6)] to-transparent" />

        {/* 跑马灯滚动文本容器（CSS 无缝循环） */}
        <div class="flex w-max animate-marquee">
          {/* 重复渲染保证首尾平滑无缝衔接 */}
          <div class="flex shrink-0 items-center gap-12 whitespace-nowrap px-6">
            <span 
              class="font-mono text-5xl md:text-7xl font-black tracking-widest uppercase drop-shadow-[0_0_20px_rgba(6,182,212,0.8)]"
              style={{
                color: color(),
                'text-shadow': `0 0 15px ${color()}, 0 0 35px ${color()}88`
              }}
            >
              {displayText()}
            </span>
            <span class="text-3xl text-[rgba(6,182,212,0.4)] font-mono">✦✦✦</span>
          </div>

          <div class="flex shrink-0 items-center gap-12 whitespace-nowrap px-6">
            <span 
              class="font-mono text-5xl md:text-7xl font-black tracking-widest uppercase drop-shadow-[0_0_20px_rgba(6,182,212,0.8)]"
              style={{
                color: color(),
                'text-shadow': `0 0 15px ${color()}, 0 0 35px ${color()}88`
              }}
            >
              {displayText()}
            </span>
            <span class="text-3xl text-[rgba(6,182,212,0.4)] font-mono">✦✦✦</span>
          </div>
        </div>

        {/* 左右两端优雅暗角羽化遮罩 */}
        <div class="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#050811] to-transparent pointer-events-none" />
        <div class="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#050811] to-transparent pointer-events-none" />
      </div>

      {/* 底部副标与实时遥测信息 */}
      <div class="relative z-10 flex flex-col md:flex-row items-center justify-between border-t border-[rgba(22,78,99,0.4)] pt-3 font-mono text-xs text-slate-400 gap-2">
        <div class="flex items-center gap-2 text-[rgba(34,211,238,0.9)]">
          <span class="i-carbon-activity text-sm animate-spin" />
          <span>{props.subtitle || 'HIGH-THROUGHPUT CYBERPUNK MARQUEE ENGINE • STANDBY'}</span>
        </div>
        <div class="text-[11px] text-slate-500 tracking-wider">
          DISPLAY MODE: 60FPS CSS-ACCELERATED
        </div>
      </div>

      {/* 跑马灯平流动效注入 */}
      <style>{`
        @keyframes marqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marqueeScroll ${props.duration || 22}s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  )
}
