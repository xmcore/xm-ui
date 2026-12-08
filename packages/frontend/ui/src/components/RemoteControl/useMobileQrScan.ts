/**
 * 浏览器摄像头扫码（BarcodeDetector），供移动控制端填连接码
 */
import { createSignal, onCleanup, onSettled } from 'solid-js'

export function useMobileQrScan(opts: {
  open: () => boolean
  onDetected: (raw: string) => void
  videoRef: () => HTMLVideoElement | undefined
}) {
  const [cameraError, setCameraError] = createSignal<string | null>(null)
  const [scanning, setScanning] = createSignal(false)
  let stream: MediaStream | null = null
  let raf = 0
  let detector: { detect: (s: ImageBitmapSource) => Promise<{ rawValue?: string }[]> } | null = null

  const stop = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    setScanning(false)
    stream?.getTracks().forEach((t) => t.stop())
    stream = null
    const el = opts.videoRef()
    if (el) el.srcObject = null
  }

  const tick = async () => {
    raf = 0
    if (!opts.open() || !detector) return
    const el = opts.videoRef()
    if (!el || el.readyState < 2) {
      raf = requestAnimationFrame(tick)
      return
    }
    try {
      const codes = await detector.detect(el)
      const raw = codes[0]?.rawValue
      if (raw) {
        opts.onDetected(raw)
        stop()
        return
      }
    } catch {
      /* 帧失败继续 */
    }
    raf = requestAnimationFrame(tick)
  }

  onSettled(() => {
    if (!opts.open()) {
      stop()
      return
    }
    void (async () => {
      setCameraError(null)
      if (typeof window === 'undefined' || !('BarcodeDetector' in window)) {
        setCameraError('当前浏览器不支持摄像头扫码，请手动输入连接码')
        return
      }
      try {
        detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] })
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        const el = opts.videoRef()
        if (el) {
          el.srcObject = stream
          await el.play()
        }
        setScanning(true)
        raf = requestAnimationFrame(tick)
      } catch {
        setCameraError('无法打开摄像头，请检查权限后重试')
        stop()
      }
    })()
    return stop
  })

  onCleanup(stop)

  return { cameraError, scanning }
}