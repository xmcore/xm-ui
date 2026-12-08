/**
 * RemoteCanvas — 远程控制桌面高保真视口与输入捕获零件
 * 严格遵循 docs/standards/ 规范，单文件严格 ≤ 300 行
 */
import { createSignal, onCleanup, onSettled, Show, createEffect, createTrackedEffect } from 'solid-js'
import type { RemoteCanvasProps, RemoteInputEvent } from './types'
import { RemoteQualityHud } from './RemoteQualityHud'
import { useRemoteTouch } from './useRemoteTouch'

export function RemoteCanvas(props: RemoteCanvasProps) {
  let containerRef: HTMLDivElement | undefined
  const [videoRef, setVideoRef] = createSignal<HTMLVideoElement | null>(null)
  const [imageRef, setImageRef] = createSignal<HTMLImageElement | null>(null)
  const [frameCanvasRef, setFrameCanvasRef] = createSignal<HTMLCanvasElement | null>(null)

  const [naturalSize, setNaturalSize] = createSignal<{ width: number; height: number }>({
    width: props.targetWidth || 1920,
    height: props.targetHeight || 1080,
  })

  // 绑定 MediaStream 视频流（ref 以信号驱动，避免 effect 读非响应式变量）
  createTrackedEffect(() => {
    const el = videoRef()
    const stream = props.stream
    if (el && stream && el.srcObject !== stream) {
      el.srcObject = stream
      el.play().catch(() => {})
    }
  })

  // 顺风耳：音量 / 静音随偏好实时生效（autoplay 需非静音时由用户手势解锁）
  createTrackedEffect(() => {
    const el = videoRef()
    if (!el) return
    const on = props.audioEnabled === true
    el.muted = !on
    el.volume = Math.min(1, Math.max(0, props.volume ?? 0.8))
    if (on) el.play().catch(() => {})
  })

  // 局域网 / 备用：Blob 或 Uint8Array 帧绘制到 canvas（规避 blob: URL 被 CSP img-src 拦截）
  let bitmapPending = false
  const drawBinaryFrame = async (data: Blob | Uint8Array) => {
    const canvas = frameCanvasRef()
    if (!canvas || bitmapPending) return
    bitmapPending = true
    try {
      const blob = data instanceof Blob ? data : new Blob([data as Uint8Array], { type: 'image/jpeg' })
      if (typeof createImageBitmap === 'function') {
        const bmp = await createImageBitmap(blob)
        if (canvas.width !== bmp.width || canvas.height !== bmp.height) {
          canvas.width = bmp.width
          canvas.height = bmp.height
          setNaturalSize({ width: bmp.width, height: bmp.height })
        }
        canvas.getContext('2d')?.drawImage(bmp, 0, 0)
        bmp.close()
      }
    } catch { /* 单帧失败保留上一帧 */ } finally {
      bitmapPending = false
    }
  }

  createEffect(
    () => ({ data: props.stream ? null : props.frameData, canvas: frameCanvasRef() }),
    (next) => {
      if (next.canvas && next.data && typeof next.data !== 'string') {
        void drawBinaryFrame(next.data as Blob | Uint8Array)
      }
    },
  )

  // 计算归一化坐标 (rx, ry)
  const computeNormalizedCoords = (e: MouseEvent): { rx: number; ry: number; x: number; y: number } | null => {
    const targetElement = videoRef() || frameCanvasRef() || imageRef()
    if (!targetElement) return null
    const rect = targetElement.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null

    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top

    const rx = Math.max(0, Math.min(1, clickX / rect.width))
    const ry = Math.max(0, Math.min(1, clickY / rect.height))
    const x = Math.round(rx * naturalSize().width)
    const y = Math.round(ry * naturalSize().height)

    return { rx, ry, x, y }
  }

  const emitInput = (event: RemoteInputEvent) => {
    if (props.interactive === false) return
    props.onInputEvent?.(event)
  }

  // 触屏操控：手势翻译为鼠标事件；双指捏合只缩放本地画面（看清小字再点），不打扰远端
  const mediaEl = () => videoRef() || frameCanvasRef() || imageRef()
  const touch = useRemoteTouch({
    container: () => containerRef,
    media: mediaEl,
    mode: () => props.touchMode || 'direct',
    enabled: () => true,
    emit: emitInput,
  })
  const viewStyle = () => {
    const v = touch.view()
    return { transform: `translate(${v.tx}px, ${v.ty}px) scale(${v.scale})`, 'transform-origin': 'center' }
  }
  // 触控板模式的本地虚拟光标：零延迟跟手，不等远端画面回传
  const cursorStyle = () => {
    const el = mediaEl() as HTMLElement | null
    const c = touch.cursor()
    if (!el) return {}
    return {
      left: `${el.offsetLeft + c.rx * el.offsetWidth}px`,
      top: `${el.offsetTop + c.ry * el.offsetHeight}px`,
      transform: `scale(${1 / touch.view().scale})`,
      'transform-origin': 'top left',
      filter: 'drop-shadow(0 0 1px #000)',
    }
  }

  // 鼠标移动按动画帧合并，避免每次 move 都走 DC（高频事件风暴）
  let pendingMove: RemoteInputEvent | null = null
  let moveRaf = 0
  const flushMove = () => {
    moveRaf = 0
    if (pendingMove) {
      emitInput(pendingMove)
      pendingMove = null
    }
  }
  const handleMouseMove = (e: MouseEvent) => {
    const coords = computeNormalizedCoords(e)
    if (!coords) return
    pendingMove = { type: 'mousemove', rx: coords.rx, ry: coords.ry, x: coords.x, y: coords.y }
    if (!moveRaf) moveRaf = requestAnimationFrame(flushMove)
  }

  const handleMouseDown = (e: MouseEvent) => {
    const coords = computeNormalizedCoords(e)
    if (!coords) return
    emitInput({ type: 'mousedown', button: e.button, rx: coords.rx, ry: coords.ry, x: coords.x, y: coords.y })
  }

  const handleMouseUp = (e: MouseEvent) => {
    const coords = computeNormalizedCoords(e)
    if (!coords) return
    emitInput({ type: 'mouseup', button: e.button, rx: coords.rx, ry: coords.ry, x: coords.x, y: coords.y })
  }

  // 右键已由 mousedown/mouseup(button=2) 完整表达，此处仅阻止本机浏览器菜单，不再重复下发 contextmenu
  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault()
  }

  const handleWheel = (e: WheelEvent) => {
    e.preventDefault()
    emitInput({ type: 'scroll', deltaX: e.deltaX, deltaY: e.deltaY })
  }

  // 焦点在输入框（如移动端控制坞的文字输入）时不转发，避免同一次按键被发两遍
  const typingLocally = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null
    return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (props.interactive === false || typingLocally(e)) return
    if (e.key === 'Tab' || e.key === 'F5' || (e.ctrlKey && (e.key === 'r' || e.key === 'w' || e.key === 'f'))) {
      e.preventDefault()
    }
    emitInput({ type: 'keydown', key: e.key, code: e.code })
  }

  const handleKeyUp = (e: KeyboardEvent) => {
    if (props.interactive === false || typingLocally(e)) return
    emitInput({ type: 'keyup', key: e.key, code: e.code })
  }

  const handleLoadedMetadata = () => {
    const el = videoRef()
    if (el && el.videoWidth && el.videoHeight) {
      setNaturalSize({ width: el.videoWidth, height: el.videoHeight })
    }
  }

  onSettled(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  })

  onCleanup(() => {
    if (moveRaf) cancelAnimationFrame(moveRaf)
  })

  const getMediaClass = () => {
    const mode = props.displayMode || 'fit'
    if (mode === 'stretch') return 'w-full h-full object-fill'
    if (mode === 'original') return 'max-w-none'
    return 'max-w-full max-h-full object-contain'
  }

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      class={`relative w-full h-full bg-slate-900 select-none touch-none overflow-hidden outline-none flex items-center justify-center ${props.class || ''}`}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={handleContextMenu}
      onWheel={handleWheel}
    >
      <div class="absolute inset-0 flex items-center justify-center" style={viewStyle()}>
      {/* 1. WebRTC 视频流（含可选远端系统声音） */}
      <Show when={props.stream}>
        <video
          ref={setVideoRef}
          autoplay
          playsinline
          class={getMediaClass()}
          onLoadedMetadata={handleLoadedMetadata}
        />
      </Show>

      {/* 2a. 二进制帧（局域网 WebSocket）→ canvas 渲染 */}
      <Show when={!props.stream && props.frameData && typeof props.frameData !== 'string'}>
        <canvas ref={setFrameCanvasRef} class={getMediaClass()} />
      </Show>

      {/* 2b. 字符串帧（dataURL / http）→ img */}
      <Show when={!props.stream && typeof props.frameData === 'string' && props.frameData}>
        <img ref={setImageRef} src={props.frameData as string} alt="Remote Desktop" class={getMediaClass()} />
      </Show>

      <Show when={touch.touched() && props.touchMode === 'trackpad' && mediaEl()}>
        <span class="i-carbon-cursor-1 absolute z-10 pointer-events-none text-white text-xl" style={cursorStyle()} />
      </Show>
      </div>

      {/* 3. 待连接占位屏 */}
      <Show when={!props.stream && !props.frameData}>
        <div class="flex flex-col items-center justify-center text-slate-400 gap-3">
          <div class="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
            <span class="i-carbon-screen text-2xl" />
          </div>
          <span class="text-xs font-medium">正在建立高保真远程通道...</span>
        </div>
      </Show>

      {/* 4. 左下角网络质量 HUD 指示 */}
      <Show when={props.metrics}>
        <div class="absolute bottom-3 left-3 z-20 pointer-events-none">
          <RemoteQualityHud metrics={props.metrics!} />
        </div>
      </Show>
    </div>
  )
}
