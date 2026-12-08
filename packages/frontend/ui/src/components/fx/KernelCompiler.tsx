import { onSettled, createSignal, For, Show } from 'solid-js'

export interface KernelCompilerProps {
  /** 编译任务自定义标语/模块名 */
  text?: string
  /** 编译并发线程数，默认 32 */
  threads?: number
}

const TEMPLATES = [
  { tag: 'CC', path: 'arch/x86/kernel/process_64.c' },
  { tag: 'CC', path: 'arch/x86/mm/fault.c' },
  { tag: 'RUSTC', path: 'xm_bot4_core/src/weixin_uia/driver.rs' },
  { tag: 'RUSTC', path: 'xm_core/src/filesystem/sandbox.rs' },
  { tag: 'LD', path: 'drivers/net/ethernet/intel/e1000e/e1000e.ko' },
  { tag: 'CC', path: 'fs/ext4/super.c' },
  { tag: 'CC', path: 'net/ipv4/tcp_input.c' },
  { tag: 'AR', path: 'lib/libcrypto_engine.a' },
  { tag: 'CC', path: 'kernel/sched/fair.c' },
  { tag: 'RUSTC', path: 'xm_sentinel/backend/src/curtain.rs' },
  { tag: 'CC', path: 'security/selinux/hooks.c' },
  { tag: 'LD', path: 'vmlinux.o' },
  { tag: 'OBJCOPY', path: 'arch/x86/boot/vmlinux.bin' },
  { tag: 'DEPMOD', path: 'modules.dep.bin' },
  { tag: 'CC', path: 'drivers/gpu/drm/nouveau/nouveau_drm.c' },
  { tag: 'RUSTC', path: 'target/release/deps/libtokio-49b81.rlib' },
  { tag: 'CC', path: 'crypto/aes_generic.c' },
  { tag: 'LD', path: 'drivers/crypto/xm_accel.ko' },
]

export function KernelCompiler(props: KernelCompilerProps) {
  let scrollRef: HTMLDivElement | undefined
  const [logs, setLogs] = createSignal<Array<{ id: number; tag: string; path: string; time: string }>>([])
  const [progress, setProgress] = createSignal(12.4)
  const [elapsed, setElapsed] = createSignal(42)

  onSettled(() => {
    let count = 0
    // 1. 高速滚屏生成器
    const timer = setInterval(() => {
      count++
      const now = new Date().toISOString().substring(11, 19)
      const tpl = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)]
      const customSuffix = props.text && Math.random() > 0.7 ? ` [TARGET: ${props.text}]` : ''
      const entry = {
        id: count,
        tag: tpl.tag,
        path: tpl.path + customSuffix,
        time: now,
      }

      setLogs((prev) => {
        const next = [...prev, entry]
        return next.length > 150 ? next.slice(next.length - 150) : next
      })

      // 平滑自动滚到底部
      if (scrollRef) {
        scrollRef.scrollTop = scrollRef.scrollHeight
      }

      // 进度条缓慢前行，达到 96% 后循环慢走
      setProgress((p) => (p >= 96.5 ? 96.5 : +(p + 0.15).toFixed(1)))
    }, 45)

    // 2. 耗时时钟
    const timeTimer = setInterval(() => {
      setElapsed((e) => e + 1)
    }, 1000)

    return () => {
      clearInterval(timer)
      clearInterval(timeTimer)
    };
  })

  const formatElapsed = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const tagColor = (tag: string) => {
    switch (tag) {
      case 'RUSTC': return 'text-amber-400 font-bold'
      case 'LD': return 'text-cyan-400 font-bold'
      case 'AR': return 'text-purple-400 font-bold'
      case 'OBJCOPY': return 'text-rose-400 font-bold'
      default: return 'text-emerald-400 font-bold'
    }
  }

  return (
    <div class="relative w-full h-full bg-white text-slate-700 font-mono text-xs select-none flex flex-col overflow-hidden">
      {/* 终端顶部标题栏 */}
      <div class="h-9 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full bg-rose-500 inline-block" />
          <span class="w-3 h-3 rounded-full bg-amber-500 inline-block" />
          <span class="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
          <span class="ml-2 text-slate-600 text-[11px] font-semibold">
            root@xm-node-04: /usr/src/linux-6.10.8# make -j{props.threads || 32}
          </span>
        </div>
        <div class="text-[11px] text-slate-500 flex items-center gap-3">
          <span class="flex items-center gap-1">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            BUILD ACTIVE
          </span>
          <span>ELAPSED: {formatElapsed(elapsed())}</span>
        </div>
      </div>

      {/* 自定义任务目标横幅 */}
      <Show when={props.text}>
        <div class="px-4 py-1.5 bg-emerald-50 border-b border-emerald-200 text-emerald-700 text-xs flex items-center justify-between shrink-0">
          <span class="truncate">⚙️ CURRENT PIPELINE TARGET: <strong class="text-slate-900">{props.text}</strong></span>
          <span class="text-[11px] text-emerald-600">ISOLATED SANDBOX</span>
        </div>
      </Show>

      {/* 滚屏编译日志内容区 */}
      <div ref={scrollRef} class="flex-1 p-4 overflow-y-auto space-y-1 scroll-smooth xm-scrollbar bg-white">
        <div class="text-slate-500 text-[11px] pb-2 border-b border-slate-200">
          ::: SYNCING CLUSTER REPOSITORIES & TOOLCHAINS (GCC 14.2.0 • RUSTC 1.81.0) :::
        </div>
        <For keyed={false} each={logs()}>
          {(item) => (
            <div class="leading-relaxed flex items-baseline gap-2 hover:bg-slate-50 px-1 rounded-sm">
              <span class="text-slate-400 text-[10px] shrink-0">[{item().time}]</span>
              <span class={`w-14 shrink-0 text-right ${tagColor(item().tag)}`}>[{item().tag}]</span>
              <span class="text-slate-800 truncate">{item().path}</span>
            </div>
          )}
        </For>
        {/* 动态输入光标 */}
        <div class="flex items-center gap-1.5 text-emerald-600 pt-1">
          <span>&gt;</span>
          <span class="w-2 h-4 bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* 底部进度与资源监视栏 */}
      <div class="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
        <div class="w-full sm:w-1/2 flex items-center gap-3">
          <span class="text-[11px] text-slate-600 shrink-0">{progress()}%</span>
          <div class="flex-1 bg-slate-200 rounded-full h-2 overflow-hidden border border-slate-300">
            <div 
              class="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 h-full rounded-full transition-all duration-100"
              style={{ width: `${progress()}%` }}
            />
          </div>
          <span class="text-[11px] text-slate-500 shrink-0">
            ({Math.round((progress() / 100) * 4096)}/4096 jobs)
          </span>
        </div>
        <div class="flex items-center gap-4 text-[11px] text-slate-500">
          <span>THREADS: {props.threads || 32}</span>
          <span>MEM: 14.8GB / 32GB</span>
          <span class="text-emerald-600">LOAD AVG: 31.84</span>
        </div>
      </div>
    </div>
  )
}
