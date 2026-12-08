import { onSettled, createSignal, Show } from 'solid-js'

export interface BiosPostProps {
  /** 自定义硬件节点标记或机房编号 */
  text?: string
  /** 内存上限 (MB)，默认 65536 (64GB) */
  targetMemoryMb?: number
}

export function BiosPost(props: BiosPostProps) {
  const [memKb, setMemKb] = createSignal(1024)
  const [stage, setStage] = createSignal(1)
  let timer: any = null

  const targetMem = (props.targetMemoryMb || 65536) * 1024

  onSettled(() => {
    // 内存递增跑码
    timer = setInterval(() => {
      setMemKb((m) => {
        if (m >= targetMem) {
          setStage(2)
          return targetMem
        }
        const step = Math.floor(targetMem / 30)
        return Math.min(targetMem, m + step)
      })
    }, 45)

    return () => {
      if (timer) clearInterval(timer)
    };
  })

  return (
    <div class="relative w-full h-full bg-white text-slate-800 font-mono text-xs md:text-sm select-none p-6 md:p-10 overflow-y-auto leading-relaxed">
      {/* 顶部 BIOS 经典厂商声明与能量星标识 */}
      <div class="flex items-start justify-between border-b border-[rgba(255,255,255,0.2)] pb-4 mb-4">
        <div>
          <h1 class="text-white text-base md:text-lg font-bold tracking-widest">
            STARCODE XM-BIOS (TM) V4.16.0
          </h1>
          <p class="text-slate-400 text-xs">
            Copyright (C) 1985-2026, StarCode Corporation. All Rights Reserved.
          </p>
          <p class="text-slate-500 text-xs mt-1">
            ACPI 6.4a BIOS Build #9824-RELEASE (X86_64 UEFI MODE)
          </p>
        </div>
        <div class="hidden sm:block text-right text-[10px] text-slate-500 border border-slate-700 px-3 py-1">
          ENERGY STAR<br />COMPLIANT
        </div>
      </div>

      {/* 硬件自检流水 */}
      <div class="space-y-1.5 text-slate-300">
        <div>CPU: AMD EPYC 9654 96-Core Processor @ 3.70 GHz</div>
        <div>CPU ID: 00A10F11 Patch ID: 08A10114 Microcode Updated</div>
        <div class="text-white font-semibold">
          Memory Testing: {memKb().toLocaleString()}K OK
          <Show when={stage() >= 2}>
            <span class="text-emerald-400 ml-2">(Dual Channel DDR5 5600MHz ECC OK)</span>
          </Show>
        </div>

        <Show when={stage() >= 2}>
          <div class="pt-2 text-slate-400">--- Initializing Storage &amp; Subsystems ---</div>
          <div>Detecting NVMe M.2 Drive 0 ... STARCODE NVMe 2048GB [PCIe 4.0 x4 OK]</div>
          <div>Detecting NVMe M.2 Drive 1 ... NONE</div>
          <div>USB 3.2 xHCI Controllers Initialized ... 4 Hubs, 8 Ports Online</div>
          <div>Network Controller: Intel I225-V 2.5GbE Ethernet [MAC: 00:1A:2B:3C:4D:5E]</div>

          <Show when={props.text}>
            <div class="pt-2 text-amber-300">
              [ENCLAVE]: Secure Node Verification: <span class="text-white font-bold">{props.text}</span> [VERIFIED]
            </div>
          </Show>

          <div class="pt-3 text-slate-400">--- System POST Summary ---</div>
          <div class="text-xs text-slate-300">
            Base Memory: 640K • Extended Memory: {(targetMem / 1024 / 1024).toFixed(0)}GB • Shadow RAM: 256K Cached
          </div>
          <div class="text-emerald-400 font-semibold pt-2">
            ALL HARDWARE STATUS: NORMAL • BOOT SEQUENCE STANDBY
          </div>
        </Show>

        {/* 动态高频呼吸下划线光标 */}
        <div class="pt-4 flex items-center text-white">
          <span class="text-slate-500 mr-2">Press &lt;DEL&gt; to enter SETUP, &lt;F11&gt; to enter Boot Menu</span>
          <span class="inline-block w-2.5 h-4 bg-white animate-pulse" />
        </div>
      </div>
    </div>
  )
}
