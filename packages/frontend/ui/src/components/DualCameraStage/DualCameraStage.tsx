import { createEffect, createSignal, For, onSettled } from 'solid-js';
import { captureDualStageSnapshot } from './canvasCapture';
import {
  DEFAULT_PIP_MIN_HEIGHT,
  DEFAULT_PIP_MIN_WIDTH,
  RESIZE_HANDLES,
  clamp,
  computeResizedBox,
  round1,
  type DragMode,
} from './resizeHelper';
import {
  ASPECT_RATIO_DIMENSIONS,
  type DualCameraCaptureResult,
  type DualCameraFrameShape,
  type DualCameraLayoutConfig,
} from './types';

export interface DualCameraStageProps {
  /** 后置高清摄像头流（默认主画幅） */
  rearStream?: MediaStream | null;
  /** 前置摄像头流（默认副画幅同屏监看） */
  frontStream?: MediaStream | null;
  layout: DualCameraLayoutConfig;
  onLayoutChange?: (next: DualCameraLayoutConfig) => void;
  /** 是否允许指针拖拽与右下角缩放副画幅 */
  interactive?: boolean;
  /** 注册抓取合成画面的方法给父级调用 */
  onRegisterCapture?: (fn: () => Promise<DualCameraCaptureResult | null>) => void;
  class?: string;
}

function shapeRadiusClass(shape: DualCameraFrameShape): string {
  switch (shape) {
    case 'circle':
      return 'rounded-full';
    case 'pill':
      return 'rounded-[999px]';
    case 'rounded':
      return 'rounded-2xl';
    case 'rect':
    default:
      return 'rounded-none';
  }
}

export function DualCameraStage(props: DualCameraStageProps) {
  let stageRef: HTMLDivElement | undefined;
  let primaryVideoRef: HTMLVideoElement | undefined;
  let secondaryVideoRef: HTMLVideoElement | undefined;
  const [dragging, setDragging] = createSignal<DragMode | null>(null);
  let dragStart = { px: 0, py: 0, boxX: 0, boxY: 0, boxW: 0, boxH: 0, moved: false };

  const primaryStream = () => (props.layout.swapped ? props.frontStream : props.rearStream);
  const secondaryStream = () => (props.layout.swapped ? props.rearStream : props.frontStream);

  createEffect(
    () => primaryStream(),
    (stream) => {
      if (primaryVideoRef) {
        primaryVideoRef.srcObject = stream ?? null;
        if (stream) void primaryVideoRef.play().catch(() => {});
      }
    },
  );

  createEffect(
    () => secondaryStream(),
    (stream) => {
      if (secondaryVideoRef) {
        secondaryVideoRef.srcObject = stream ?? null;
        if (stream) void secondaryVideoRef.play().catch(() => {});
      }
    },
  );

  const captureComposite = () =>
    captureDualStageSnapshot({
      layout: props.layout,
      primaryVideo: primaryVideoRef,
      secondaryVideo: secondaryVideoRef,
      hasPrimaryStream: Boolean(primaryStream()),
      hasSecondaryStream: Boolean(secondaryStream()),
    });

  onSettled(() => {
    props.onRegisterCapture?.(captureComposite);
    const handleMove = (ev: PointerEvent) => {
      const mode = dragging();
      if (!mode || !stageRef || !props.onLayoutChange) return;
      const rect = stageRef.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (Math.hypot(ev.clientX - dragStart.px, ev.clientY - dragStart.py) >= 5) {
        dragStart.moved = true;
      }
      if (!dragStart.moved) return;

      const dxPct = ((ev.clientX - dragStart.px) / rect.width) * 100;
      const dyPct = ((ev.clientY - dragStart.py) / rect.height) * 100;
      const sec = props.layout.secondary;

      if (mode === 'move') {
        const nextX = clamp(dragStart.boxX + dxPct, 0, 100 - sec.width);
        const nextY = clamp(dragStart.boxY + dyPct, 0, 100 - sec.height);
        props.onLayoutChange({
          ...props.layout,
          mode: props.layout.mode === 'pip' || props.layout.mode === 'free' ? props.layout.mode : 'free',
          secondary: { ...sec, x: round1(nextX), y: round1(nextY) },
        });
      } else {
        const box = computeResizedBox(
          mode,
          { x: dragStart.boxX, y: dragStart.boxY, w: dragStart.boxW, h: dragStart.boxH },
          dxPct,
          dyPct,
        );
        props.onLayoutChange({
          ...props.layout,
          mode: 'free',
          secondary: { ...sec, ...box },
        });
      }
    };
    const handleUp = () => {
      const mode = dragging();
      setDragging(null);
      if (mode === 'move' && !dragStart.moved && props.interactive !== false) {
        props.onLayoutChange?.({ ...props.layout, swapped: !props.layout.swapped });
      }
    };
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  });

  const startDrag = (mode: DragMode, ev: PointerEvent) => {
    if (props.interactive === false) return;
    ev.stopPropagation();
    setDragging(mode);
    const sec = props.layout.secondary;
    dragStart = { px: ev.clientX, py: ev.clientY, boxX: sec.x, boxY: sec.y, boxW: sec.width, boxH: sec.height, moved: false };
  };

  const handleSecondaryPointerDown = (ev: PointerEvent) => {
    if (props.interactive === false) return;
    if (canDragSecondary()) {
      startDrag('move', ev);
    } else {
      ev.stopPropagation();
      props.onLayoutChange?.({ ...props.layout, swapped: !props.layout.swapped });
    }
  };

  const secondaryClipStyle = () => {
    const s = props.layout.secondary;
    const isFloating = props.layout.mode === 'pip' || props.layout.mode === 'free';
    const base: Record<string, string> = {
      left: `${s.x}%`,
      top: `${s.y}%`,
      width: `${isFloating ? Math.max(DEFAULT_PIP_MIN_WIDTH, s.width) : s.width}%`,
      height: `${isFloating ? Math.max(DEFAULT_PIP_MIN_HEIGHT, s.height) : s.height}%`,
      'z-index': String(s.zIndex),
    };
    if (isFloating) {
      base['min-width'] = `${DEFAULT_PIP_MIN_WIDTH}%`;
      base['min-height'] = `${DEFAULT_PIP_MIN_HEIGHT}%`;
    }
    if (props.layout.mode === 'diagonal') {
      base['clip-path'] = 'polygon(52% 0%, 100% 0%, 100% 100%, 36% 100%)';
    }
    return base;
  };

  const canDragSecondary = () =>
    props.interactive !== false && (props.layout.mode === 'pip' || props.layout.mode === 'free');

  return (
    <div
      ref={stageRef}
      class={[
        'relative overflow-hidden rounded-2xl border border-[rgba(var(--brand-rgb),0.22)] bg-gray-50 select-none shadow-sm',
        props.class,
      ]}
      style={{ 'aspect-ratio': ASPECT_RATIO_DIMENSIONS[props.layout.aspectRatio].css }}
    >
      <div
        class={['absolute inset-0 overflow-hidden', shapeRadiusClass(props.layout.primary.shape)]}
        style={{
          left: `${props.layout.primary.x}%`,
          top: `${props.layout.primary.y}%`,
          width: `${props.layout.primary.width}%`,
          height: `${props.layout.primary.height}%`,
          'z-index': String(props.layout.primary.zIndex),
        }}
      >
        <video
          ref={primaryVideoRef}
          autoplay
          playsinline
          muted
          class={[
            'w-full h-full object-cover',
            { 'scale-x-[-1]': props.layout.primary.mirror, hidden: !primaryStream() },
          ]}
        />
        {!primaryStream() && (
          <div class="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500 gap-2 p-4 text-center">
            <i class="i-carbon-camera text-3xl text-[var(--brand)]" />
            <span class="text-xs font-medium text-gray-700">
              {props.layout.swapped ? '前置主摄待接入' : '后置高清主摄待接入'}
            </span>
            <span class="text-[11px] text-gray-400">支持 1080p / 4K 高清直出</span>
          </div>
        )}
        <span class="absolute left-2.5 bottom-2.5 px-2 py-0.5 rounded-md bg-[rgba(var(--brand-rgb),0.88)] text-white text-[10px] font-medium whitespace-nowrap shadow-xs">
          {props.layout.swapped ? '前置' : '后置高清'}
        </span>
      </div>

      <div
        onPointerDown={handleSecondaryPointerDown}
        title={props.interactive !== false ? '点击对换前后置，拖拽可调整位置' : undefined}
        class={[
          'absolute overflow-hidden border-2 border-[rgba(var(--brand-rgb),0.55)] bg-white shadow-lg transition-shadow',
          shapeRadiusClass(props.layout.secondary.shape),
          props.interactive !== false ? 'cursor-pointer hover:border-[var(--brand)]' : '',
        ]}
        style={secondaryClipStyle()}
      >
        <video
          ref={secondaryVideoRef}
          autoplay
          playsinline
          muted
          class={[
            'w-full h-full object-cover',
            { 'scale-x-[-1]': props.layout.secondary.mirror, hidden: !secondaryStream() },
          ]}
        />
        {!secondaryStream() && (
          <div class="w-full h-full flex flex-col items-center justify-center bg-[var(--brand-10)] text-gray-600 gap-1 p-1.5 text-center">
            <i class="i-carbon-user-avatar text-lg text-[var(--brand)] shrink-0" />
            <span class="text-[10px] font-medium text-[var(--brand)] leading-tight truncate max-w-full">
              {props.layout.swapped ? '后置副画面' : '前置监看'}
            </span>
          </div>
        )}
        <span class="absolute left-1.5 top-1.5 px-1.5 py-0.5 rounded bg-[var(--brand)] text-white text-[9px] leading-none font-medium whitespace-nowrap shadow-xs">
          {props.layout.swapped ? '后置' : '前置'}
        </span>
        {canDragSecondary() && (
          <For keyed={false} each={RESIZE_HANDLES}>
            {(handle) => (
              <div
                onPointerDown={(e) => startDrag(handle().dir, e)}
                title={handle().title}
                class={`absolute ${handle().class}`}
              />
            )}
          </For>
        )}
      </div>
    </div>
  );
}
