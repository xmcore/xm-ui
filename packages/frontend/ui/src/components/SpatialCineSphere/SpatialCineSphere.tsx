/**
 * SpatialCineSphere — 3D 桌面全息空间球体影视轮播引擎
 * 严格遵循 docs/standards/solidjs-2-import-rules.md，单文件 ≤ 300 行
 */
import { createSignal, createMemo, onCleanup, onSettled, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { SpatialCineSphereProps, CineSphereItem } from './types'
import { computeFibonacciSphereNodes, extractHitBoxesFromDoms } from './math'
import { syncSpatialHitBoxesToRust, setSpatialInteractive } from './spatialBridge'
import styles from './SpatialCineSphere.module.css'

export function SpatialCineSphere(props: SpatialCineSphereProps): JSX.Element {
  let containerRef!: HTMLDivElement
  const domRefs = new Map<string | number, HTMLElement>()

  // 旋转与阻尼物理量
  const [yaw, setYaw] = createSignal(0)
  const [pitch, setPitch] = createSignal(0)
  const [isInteracting, setIsInteracting] = createSignal(false)
  const [_hoveredItem, setHoveredItem] = createSignal<CineSphereItem | null>(null)

  let lastPointerX = 0
  let lastPointerY = 0
  let velYaw = 0
  let velPitch = 0
  let rafId: number | null = null
  let lastTime = 0

  const radius = () => props.radius ?? 820
  const autoRotateSpeed = () => (props.autoRotateSpeed ?? 4.2) / 60

  // 斐波那契球面节点实时排布
  const nodes = createMemo(() => {
    return computeFibonacciSphereNodes(props.items, radius(), yaw(), pitch())
  })

  // ════ 主物理与自转循环 ════
  const loop = (time: number) => {
    if (!lastTime) lastTime = time
    lastTime = time

    if (!isInteracting()) {
      // 弹性与阻尼衰减
      velYaw *= 0.93
      velPitch *= 0.93

      if (props.autoRotate !== false && Math.abs(velYaw) < 0.05) {
        setYaw((y) => (y + autoRotateSpeed()) % 360)
      } else {
        setYaw((y) => (y + velYaw) % 360)
      }
      setPitch((p) => Math.max(-55, Math.min(55, p + velPitch)))
    }

    // 在桌面叠加层模式下，每隔数帧同步热区至 Rust WM_NCHITTEST
    if (props.desktopOverlayMode !== false && domRefs.size > 0) {
      const hitboxes = extractHitBoxesFromDoms(domRefs)
      syncSpatialHitBoxesToRust(hitboxes)
    }

    rafId = requestAnimationFrame(loop)
  }

  onSettled(() => {
    rafId = requestAnimationFrame(loop)
  })

  onCleanup(() => {
    if (rafId) cancelAnimationFrame(rafId)
    domRefs.clear()
  })

  // ════ 手势与鼠标拖拽 ════
  const handlePointerDown = (e: PointerEvent) => {
    if (props.activePlayingItem) return
    setIsInteracting(true)
    lastPointerX = e.clientX
    lastPointerY = e.clientY
    velYaw = 0
    velPitch = 0
    containerRef.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isInteracting()) return
    const dx = e.clientX - lastPointerX
    const dy = e.clientY - lastPointerY
    lastPointerX = e.clientX
    lastPointerY = e.clientY

    const factor = 0.28
    const dYaw = dx * factor
    const dPitch = -dy * factor

    velYaw = dYaw * 0.75
    velPitch = dPitch * 0.75

    setYaw((y) => (y + dYaw) % 360)
    setPitch((p) => Math.max(-55, Math.min(55, p + dPitch)))
    props.onAngleChange?.(yaw(), pitch())
  }

  const handlePointerUp = (e: PointerEvent) => {
    setIsInteracting(false)
    try {
      containerRef.releasePointerCapture(e.pointerId)
    } catch {}
  }

  // ════ 卡片交互事件 ════
  const handleCardClick = (item: CineSphereItem, e: MouseEvent) => {
    e.stopPropagation()
    // 触发全局独占交互锁
    setSpatialInteractive(true)
    props.onItemClick?.(item)
  }

  const handleCardEnter = (item: CineSphereItem) => {
    setHoveredItem(item)
    props.onItemHover?.(item)
  }

  const handleCardLeave = () => {
    setHoveredItem(null)
    props.onItemHover?.(null)
  }

  return (
    <div
      ref={containerRef}
      class={[styles.viewport, props.class].filter(Boolean).join(' ')}
      style={props.style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 3D 虚拟天球总装舞台 */}
      <div class={styles.sphereStage}>
        <For keyed={false} each={nodes()}>
          {(node) => (
            <div
              ref={(el) => {
                if (el) domRefs.set(node().item.id, el)
                else domRefs.delete(node().item.id)
              }}
              class={styles.cardNode}
              style={{
                transform: `translate3d(${node().x}px, ${node().y}px, ${node().z}px) rotateY(${node().rotY}deg) rotateX(${node().rotX}deg) scale(${node().scale})`,
                opacity: node().opacity,
                'pointer-events': node().isFront ? 'auto' : 'none',
                'z-index': Math.round(node().z + 2000),
                filter: node().isFront ? 'none' : 'blur(2px)',
              }}
              onClick={(e) => handleCardClick(node().item, e)}
              onMouseEnter={() => handleCardEnter(node().item)}
              onMouseLeave={handleCardLeave}
            >
              <div class={styles.cardInner}>
                <img
                  src={node().item.coverUrl}
                  alt={node().item.title}
                  class={styles.cardPoster}
                  loading="lazy"
                />
                <Show when={node().item.badge}>
                  <div class={styles.cardBadge}>{node().item.badge}</div>
                </Show>
                <Show when={node().item.rating}>
                  <div class={styles.cardRating}>★ {node().item.rating}</div>
                </Show>
                <div class={styles.cardOverlay}>
                  <div class={styles.cardTitle}>{node().item.title}</div>
                  <Show when={node().item.subtitle}>
                    <div class={styles.cardSubtitle}>{node().item.subtitle}</div>
                  </Show>
                </div>
              </div>
            </div>
          )}
        </For>
      </div>

      {/* 嵌入式 HUD 浮层插槽（空隙交互、顶部控制条、搜索等） */}
      {props.children}

      {/* 弧面全息影院播放巨幕 */}
      <Show when={props.activePlayingItem}>
        <div class={styles.hologramCinemaModal}>
          <div class={styles.cinemaCurvedScreen}>
            <div class={styles.cinemaHeader}>
              <div class="flex items-center gap-3">
                <span class="i-carbon-play-filled-alt text-xl text-indigo-400" />
                <span class="text-white font-bold text-lg">
                  {props.activePlayingItem!.title}
                </span>
                <span class="text-xs px-2 py-0.5 rounded bg-[rgba(99,102,241,0.2)] text-indigo-300 border border-[rgba(99,102,241,0.3)]">
                  全息 3D 沉浸放映
                </span>
              </div>
              <button
                class={styles.closeButton}
                onClick={() => {
                  setSpatialInteractive(false)
                  props.onClosePlaying?.()
                }}
                title="退出全息放映"
              >
                ✕
              </button>
            </div>
            {/* 播放器画面底座 */}
            <div class="flex-1 w-full relative flex items-center justify-center bg-[rgba(0,0,0,0.9)]">
              <Show
                when={props.activePlayingItem!.backdropUrl}
                fallback={
                  <img
                    src={props.activePlayingItem!.coverUrl}
                    class="w-full h-full object-contain blur-sm opacity-40"
                  />
                }
              >
                <img
                  src={props.activePlayingItem!.backdropUrl}
                  class="w-full h-full object-cover"
                />
              </Show>
              <div class="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[rgba(0,0,0,0.8)] via-transparent to-transparent">
                <div class="w-18 h-18 rounded-full bg-[rgba(99,102,241,0.9)] hover:bg-indigo-500 text-white flex items-center justify-center cursor-pointer shadow-[0_16px_36px_rgba(99,102,241,0.5)] hover:scale-105 transition-all">
                  <span class="i-carbon-play text-3xl ml-1" />
                </div>
                <div class="text-[rgba(255,255,255,0.8)] text-sm mt-4 font-medium tracking-wider">
                  正在初始化硬件加速解码流 · 尊享 4K 空间立体巨幕
                </div>
              </div>
            </div>
          </div>
        </div>
      </Show>
    </div>
  )
}
