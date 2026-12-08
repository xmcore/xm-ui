/**
 * @xmcore/ui 桌面独立透明扫码取景器悬浮窗口组件
 * 严格死锁单文件 <= 300 行红线 (铁律 35)
 */
import { createSignal, onCleanup, Show } from 'solid-js'
import { onSettled } from '../../utils/solidCompat'
import { Button } from '../Button'
import { IconButton } from '../IconButton'

export interface ScreenQrScannerLensWindowProps {
  brandColor?: string
  hint?: string
  intervalMs?: number
  onClose?: () => void
}

export function ScreenQrScannerLensWindow(props: ScreenQrScannerLensWindowProps) {
  const [scanning, setScanning] = createSignal(true)
  const [successCode, setSuccessCode] = createSignal<string | null>(null)
  let timer: any = null
  let viewfinderEl: HTMLDivElement | undefined

  const brand = () => props.brandColor || 'var(--brand, #07c160)'

  const invokeTauri = async (cmd: string, args: Record<string, any> = {}) => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      try {
        const { invoke } = await import('@tauri-apps/api/core')
        return await invoke(cmd, args)
      } catch (err) {
        console.warn(`[LensWindow] Tauri invoke ${cmd} 警告:`, err)
      }
    }
    return null
  }

  const emitTauri = async (event: string, payload: any = {}) => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      try {
        const { emit } = await import('@tauri-apps/api/event')
        await emit(event, payload)
      } catch (err) {
        console.warn(`[LensWindow] Tauri emit ${event} 警告:`, err)
      }
    }
  }

  const closeWindow = async () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    await emitTauri('xm:qr-scanner:closed', {})
    props.onClose?.()
    await invokeTauri('xm_core_close_qr_scanner_window')
  }

  const triggerSuccess = async (code: string) => {
    if (successCode()) return
    setSuccessCode(code)
    setScanning(false)
    if (timer) {
      clearInterval(timer)
      timer = null
    }

    // 播放 A5 提示音 (880Hz)
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime)
      gain.gain.setValueAtTime(0.15, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.18)
    } catch (_) {}

    // 通知主窗口并关闭独立取景窗
    await emitTauri('xm:qr-scanner:success', { code })
    setTimeout(async () => {
      await invokeTauri('xm_core_close_qr_scanner_window')
    }, 450)
  }

  const probeFrame = async () => {
    if (successCode() || !viewfinderEl) return

    try {
      const rect = viewfinderEl.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const left = Math.round((window.screenX + rect.left) * dpr)
      const top = Math.round((window.screenY + (window.outerHeight - window.innerHeight) + rect.top) * dpr)
      const width = Math.round(rect.width * dpr)
      const height = Math.round(rect.height * dpr)

      if (width <= 0 || height <= 0) return

      const dataUrl = await invokeTauri('xm_core_capture_scanner_rect', {
        left,
        top,
        width,
        height,
      })

      if (dataUrl && typeof dataUrl === 'string') {
        if ('BarcodeDetector' in window) {
          try {
            const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] })
            const img = new Image()
            img.src = dataUrl
            await img.decode()
            const barcodes = await detector.detect(img)
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              await triggerSuccess(barcodes[0].rawValue)
            }
          } catch (_) {}
        }
      }
    } catch (_) {}
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeWindow()
    }
  }

  onSettled(() => {
    // 强制当前窗口透明
    document.documentElement.style.background = 'transparent'
    document.body.style.background = 'transparent'
    const root = document.getElementById('root')
    if (root) root.style.background = 'transparent'

    window.addEventListener('keydown', handleKeyDown)
    timer = setInterval(probeFrame, props.intervalMs || 180)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (timer) clearInterval(timer)
    }
  })

  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  return (
    <div
      class="w-screen h-screen flex flex-col items-center justify-between select-none overflow-hidden"
      style={{
        background: 'transparent',
      }}
    >
      {/* 顶部可拖拽操作栏 */}
      <div
        data-tauri-drag-region
        class="w-full flex items-center justify-between px-3.5 py-2 cursor-move bg-[rgba(15,15,18,0.85)] backdrop-blur-md text-[rgba(255,255,255,0.92)] shadow-md"
      >
        <div data-tauri-drag-region class="flex items-center gap-1.5 pointer-events-none">
          <span class="i-carbon-scan-alt text-sm text-[var(--brand,#07c160)] animate-pulse" />
          <span class="text-xs font-medium tracking-wide">
            {props.hint || '微信扫码取景器 · 拖动覆盖二维码'}
          </span>
        </div>
        <div class="flex items-center pointer-events-auto" style={{ '-webkit-app-region': 'no-drag' }}>
          <IconButton
            icon="i-carbon-close"
            size="sm"
            variant="ghost"
            onClick={closeWindow}
            title="关闭取景器 (ESC)"
          />
        </div>
      </div>

      {/* 中央 100% 物理镂空取景器 */}
      <div class="relative flex items-center justify-center my-auto">
        <div
          ref={viewfinderEl}
          class="relative rounded-2xl overflow-hidden transition-all duration-300"
          style={{
            width: '240px',
            height: '240px',
            background: 'transparent',
            'box-shadow': '0 0 0 9999px rgba(0, 0, 0, 0.42)',
          }}
        >
          {/* 四角高精科技直角切边 */}
          <div
            class="absolute top-0 left-0 w-6 h-6 border-t-[3.5px] border-l-[3.5px] rounded-tl-lg pointer-events-none"
            style={{ 'border-color': brand() }}
          />
          <div
            class="absolute top-0 right-0 w-6 h-6 border-t-[3.5px] border-r-[3.5px] rounded-tr-lg pointer-events-none"
            style={{ 'border-color': brand() }}
          />
          <div
            class="absolute bottom-0 left-0 w-6 h-6 border-b-[3.5px] border-l-[3.5px] rounded-bl-lg pointer-events-none"
            style={{ 'border-color': brand() }}
          />
          <div
            class="absolute bottom-0 right-0 w-6 h-6 border-b-[3.5px] border-r-[3.5px] rounded-br-lg pointer-events-none"
            style={{ 'border-color': brand() }}
          />

          {/* 激光雷达扫描往复动画线 */}
          <Show when={scanning() && !successCode()}>
            <div
              class="absolute left-2 right-2 pointer-events-none animate-scan-laser"
              style={{
                height: '2px',
                background: `linear-gradient(90deg, transparent, ${brand()}, transparent)`,
                'box-shadow': `0 0 12px 2px ${brand()}`,
              }}
            />
          </Show>

          {/* 成功识别特效：绿光圈爆发 + 勾选完成 */}
          <Show when={successCode()}>
            <div class="absolute inset-0 flex flex-col items-center justify-center bg-[rgba(0,0,0,0.65)] backdrop-blur-sm animate-scale-in">
              <div class="w-14 h-14 rounded-full flex items-center justify-center bg-[#07c160] text-white shadow-lg shadow-[rgba(7,193,96,0.5)] mb-2">
                <span class="i-carbon-checkmark text-3xl font-bold" />
              </div>
              <span class="text-white text-xs font-semibold tracking-wider">
                二维码已识别，正在授权...
              </span>
            </div>
          </Show>
        </div>
      </div>

      {/* 底部引导栏与取消按钮（绝对水平居中，文字永不折行） */}
      <div
        class="w-full flex flex-col items-center justify-center pb-4 pt-2 gap-2 pointer-events-auto bg-[rgba(15,15,18,0.75)] backdrop-blur-md px-4"
        style={{ '-webkit-app-region': 'no-drag' }}
      >
        <div class="px-3 py-1 rounded-full bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.85)] text-[11px] flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap">
          <span class="i-carbon-cursor-1 text-xs text-[var(--brand,#07c160)] flex-shrink-0" />
          <span class="text-center font-medium">移动取景框至微信登录二维码，即可秒级识别</span>
        </div>
        <Button
          size="sm"
          variant="secondary"
          icon="i-carbon-close"
          onClick={closeWindow}
          style={{ "border-radius": "999px", padding: "2px 14px", "font-size": "11px" }}
        >
          取消扫码
        </Button>
      </div>

      <style>{`
        @keyframes xm-scan-laser-glow {
          0% {
            top: 6px;
            opacity: 0.85;
          }
          50% {
            top: calc(100% - 10px);
            opacity: 1;
          }
          100% {
            top: 6px;
            opacity: 0.85;
          }
        }
        .animate-scan-laser {
          animation: xm-scan-laser-glow 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes xm-scale-in {
          from {
            transform: scale(0.85);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-scale-in {
          animation: xm-scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  )
}
