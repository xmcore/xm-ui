import { onSettled, createSignal } from 'solid-js'

export interface BsodGlitchProps {
  /** 失败的驱动模块名或自定义停机信息 */
  text?: string
  /** 终止代码，默认 'CRITICAL_PROCESS_DIED' */
  stopCode?: string
}

export function BsodGlitch(props: BsodGlitchProps) {
  const [percent, setPercent] = createSignal(0)
  let timer: any = null

  onSettled(() => {
    // 动态模拟慢速百分比爬升
    timer = setInterval(() => {
      setPercent((p) => {
        if (p >= 88) return 88
        const step = Math.floor(Math.random() * 3) + 1
        return Math.min(88, p + step)
      })
    }, 1200)

    return () => {
      if (timer) clearInterval(timer)
    };
  })

  return (
    <div class="relative w-full h-full bg-[#0078d7] text-white font-sans select-none overflow-hidden flex flex-col justify-center px-10 md:px-24 py-12">
      {/* 顶部隐形安全自救暗号点击区 (保留拖拽属性) */}
      <div 
        data-tauri-drag-region
        class="absolute top-0 left-0 right-0 h-12 cursor-default"
        title="系统安全自救区"
      />

      <div class="max-w-4xl space-y-7">
        {/* 经典巨型悲伤表情 */}
        <div class="text-8xl md:text-9xl font-light tracking-tighter">
          :(
        </div>

        {/* 核心错误陈述 */}
        <div class="space-y-3">
          <h2 class="text-2xl md:text-3xl font-normal leading-relaxed">
            你的电脑遇到问题，需要重新启动。
          </h2>
          <p class="text-xl md:text-2xl font-light text-slate-100">
            我们只收集某些错误信息，然后为你重新启动。
          </p>
        </div>

        {/* 动态百分比进度 */}
        <div class="text-xl md:text-2xl font-light text-slate-100 pt-2 flex items-center gap-2">
          <span>{percent()}% 完成</span>
          <span class="w-1.5 h-4 bg-white animate-pulse" />
        </div>

        {/* 底部二维码与微软标准终止代码区 */}
        <div class="pt-8 flex items-start gap-6">
          {/* 高清晰微软故障码矢量二维码 SVG */}
          <div class="w-24 h-24 bg-white p-1.5 rounded-xs shrink-0 shadow-md">
            <svg class="w-full h-full" viewBox="0 0 29 29" fill="#0078d7">
              <rect width="29" height="29" fill="#ffffff" />
              {/* 四周定位角点 */}
              <rect x="2" y="2" width="7" height="7" fill="#0078d7" />
              <rect x="3" y="3" width="5" height="5" fill="#ffffff" />
              <rect x="4" y="4" width="3" height="3" fill="#0078d7" />
              <rect x="20" y="2" width="7" height="7" fill="#0078d7" />
              <rect x="21" y="3" width="5" height="5" fill="#ffffff" />
              <rect x="22" y="4" width="3" height="3" fill="#0078d7" />
              <rect x="2" y="20" width="7" height="7" fill="#0078d7" />
              <rect x="3" y="21" width="5" height="5" fill="#ffffff" />
              <rect x="4" y="22" width="3" height="3" fill="#0078d7" />
              {/* 拟真数据点阵 */}
              <rect x="11" y="3" width="2" height="3" fill="#0078d7" />
              <rect x="15" y="4" width="3" height="2" fill="#0078d7" />
              <rect x="10" y="8" width="8" height="2" fill="#0078d7" />
              <rect x="4" y="11" width="4" height="2" fill="#0078d7" />
              <rect x="12" y="12" width="4" height="4" fill="#0078d7" />
              <rect x="20" y="11" width="6" height="2" fill="#0078d7" />
              <rect x="11" y="18" width="6" height="2" fill="#0078d7" />
              <rect x="18" y="15" width="2" height="6" fill="#0078d7" />
              <rect x="22" y="19" width="4" height="3" fill="#0078d7" />
              <rect x="11" y="22" width="3" height="4" fill="#0078d7" />
              <rect x="16" y="24" width="5" height="2" fill="#0078d7" />
              <rect x="23" y="24" width="3" height="3" fill="#0078d7" />
            </svg>
          </div>

          {/* 故障诊断指引与停机码 */}
          <div class="text-xs md:text-sm text-slate-100 font-light space-y-1.5 leading-relaxed">
            <p>
              关于此问题的详细信息和可能的解决办法，请访问 <span class="font-normal underline cursor-pointer">https://www.windows.com/stopcode</span>
            </p>
            <p class="pt-2 text-xs text-slate-200">
              如果联系支持人员，请向他们提供以下信息:
            </p>
            <div class="font-mono text-xs text-white">
              终止代码: {props.stopCode || 'CRITICAL_PROCESS_DIED'}
            </div>
            <div class="font-mono text-xs text-white">
              失败的操作: {props.text ? `${props.text}.sys` : 'xm_core_sandbox.sys'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
