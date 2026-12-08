/**
 * @xmcore/ui 桌面端透明扫码取景器控制器 Hook
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */
import { createSignal, onCleanup } from 'solid-js'
import { onSettled, createEffect, createTrackedEffect } from '../../utils/solidCompat'
import type { ScreenQrScannerProps } from './types'

export function useScreenQrScanner(props: ScreenQrScannerProps) {
  const [scanning, setScanning] = createSignal(false)
  const [successCode, setSuccessCode] = createSignal<string | null>(null)
  let timer: any = null
  let viewfinderEl: HTMLDivElement | undefined

  // 1. 调用 Tauri 原生命令安全封装
  const invokeTauri = async (cmd: string, args: Record<string, any> = {}) => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      try {
        const { invoke } = await import('@tauri-apps/api/core')
        return await invoke(cmd, args)
      } catch (err) {
        console.warn(`[useScreenQrScanner] Tauri invoke ${cmd} 警告:`, err)
      }
    }
    return null
  }

  // 2. 核心探测帧逻辑
  const probeFrame = async () => {
    if (!props.open || successCode() || !viewfinderEl) return

    try {
      const rect = viewfinderEl.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const left = Math.round((window.screenX + rect.left) * dpr)
      const top = Math.round((window.screenY + (window.outerHeight - window.innerHeight) + rect.top) * dpr)
      const width = Math.round(rect.width * dpr)
      const height = Math.round(rect.height * dpr)

      if (width <= 0 || height <= 0) return

      // 从 Rust GDI 毫秒级抓取取景器下方的物理屏幕像素
      const dataUrl = await invokeTauri('xm_core_capture_scanner_rect', {
        left,
        top,
        width,
        height,
      })

      if (dataUrl && typeof dataUrl === 'string') {
        await decodeQrFromDataUrl(dataUrl)
      }
    } catch (err) {
      // 捕获异常静默重试，避免打断扫描帧循环
    }
  }

  // 3. 从 Base64 图像解码二维码
  const decodeQrFromDataUrl = async (dataUrl: string) => {
    if (typeof window === 'undefined') return

    // 优先使用 Chromium / WebView2 原生内置硬件级 BarcodeDetector
    if ('BarcodeDetector' in window) {
      try {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] })
        const img = new Image()
        img.src = dataUrl
        await img.decode()
        const barcodes = await detector.detect(img)
        if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
          triggerSuccess(barcodes[0].rawValue)
        }
      } catch (_) {}
    }
  }

  // 4. 成功捕获处理
  const triggerSuccess = (code: string) => {
    if (successCode()) return
    setSuccessCode(code)
    setScanning(false)
    if (timer) clearInterval(timer)

    // 触感或声效反馈
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, ctx.currentTime) // A5 清脆提示音
      gain.gain.setValueAtTime(0.12, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch (_) {}

    setTimeout(() => {
      props.onSuccess(code)
    }, 400)
  }

  let unlistenSuccess: (() => void) | null = null
  let unlistenClosed: (() => void) | null = null

  // 监听独立取景窗口事件
  const setupWindowEvents = async () => {
    if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
      try {
        const { listen } = await import('@tauri-apps/api/event')
        unlistenSuccess = await listen<any>('xm:qr-scanner:success', (ev) => {
          const raw = typeof ev.payload === 'string' ? ev.payload : ev.payload?.code
          if (raw) {
            triggerSuccess(raw)
          }
        })
        unlistenClosed = await listen('xm:qr-scanner:closed', () => {
          props.onClose()
        })
      } catch (_) {}
    }
  }

  const cleanupWindowEvents = () => {
    if (unlistenSuccess) {
      unlistenSuccess()
      unlistenSuccess = null
    }
    if (unlistenClosed) {
      unlistenClosed()
      unlistenClosed = null
    }
  }

  // 5. 监听 open 状态，进出独立取景窗与扫描模式
  createTrackedEffect(() => {
    if (props.open) {
      setSuccessCode(null)
      setScanning(true)
      invokeTauri('xm_core_open_qr_scanner_window')
      void setupWindowEvents()

      // 仅在非桌面端环境 (纯 Web 降级) 启动探测器，桌面端由独立悬浮小窗自驱探测
      const isDesktop = typeof window !== 'undefined' && Boolean((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__)
      if (!isDesktop) {
        const interval = props.intervalMs || 200
        timer = setInterval(probeFrame, interval)
      }
    } else {
      setScanning(false)
      if (timer) {
        clearInterval(timer)
        timer = null
      }
      invokeTauri('xm_core_close_qr_scanner_window')
      cleanupWindowEvents()
    }
  })

  // 快捷键 ESC 退出
  const handleKeyDown = (e: KeyboardEvent) => {
    if (props.open && e.key === 'Escape') {
      props.onClose()
      invokeTauri('xm_core_close_qr_scanner_window')
    }
  }

  onSettled(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (timer) clearInterval(timer)
      cleanupWindowEvents()
      invokeTauri('xm_core_close_qr_scanner_window')
    }
  })

  onCleanup(() => {
    if (timer) clearInterval(timer)
    cleanupWindowEvents()
    invokeTauri('xm_core_close_qr_scanner_window')
  })

  return {
    scanning,
    successCode,
    setViewfinderRef: (el: HTMLDivElement) => {
      viewfinderEl = el
    },
  }
}
