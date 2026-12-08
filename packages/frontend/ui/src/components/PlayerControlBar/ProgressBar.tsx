import { onCleanup, createSignal, createMemo, Show } from '../../utils/solidCompat';
import { DESKTOP_INK_CORE, DESKTOP_INK_STROKE_FILTER, DESKTOP_INK_TEXT_STYLE } from '../fx/RemoteArtifacts/desktopSurfaceInk';
import { PROGRESS_RANGE_HITBOX_CSS } from './progressBarHitboxCss';
import { useProgressBarGeometry, progressArcYAtX } from './useProgressBarGeometry';
import { WaveLyricTrack } from './WaveLyricTrack';

export interface ProgressBarProps {
  currentTime?: number;
  duration?: number;
  progress?: number;
  isDragging?: boolean;
  onSeek?: (progress: number) => void;
  controlsCenterX?: number;
  variant?: 'global' | 'mini';
  theme?: 'light' | 'transparent' | 'dark';
  currentText?: string;
  lyrics?: Array<{ time: number; text: string }>;
  showWaveLyric?: boolean;
  isStandalone?: boolean;
  surface?: 'desktop';
  onHostDiscCenterChange?: (barLocalCx: number, atControlsCx: number) => void;
  class?: string;
}

function formatTime(s: number = 0): string {
  if (!s || isNaN(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) {
    return `${h}:${m < 10 ? '0' : ''}${m}:${sec < 10 ? '0' : ''}${sec}`;
  }
  return `${m}:${sec < 10 ? '0' : ''}${sec}`;
}

export function ProgressBar(props: ProgressBarProps) {
  const theme = () => props.theme || 'light';
  const variant = () => props.variant || 'global';
  let containerRef: HTMLDivElement | undefined;
  let inputRef: HTMLInputElement | undefined;
  let svgRef: SVGSVGElement | undefined;

  const { svgWidth, getArcGeometry, pathD, toUserX } = useProgressBarGeometry(
    variant,
    () => containerRef,
    () => svgRef,
    () => props.controlsCenterX,
    () => props.isStandalone,
    props.onHostDiscCenterChange
  );

  const [isHovered, setIsHovered] = createSignal(false);
  const [hoverTimeStr, setHoverTimeStr] = createSignal('');
  const [hoverPixelX, setHoverPixelX] = createSignal(0);
  const [isLocalDragging, setIsLocalDragging] = createSignal(false);
  let dragTimeout: any = null;

  onCleanup(() => {
    if (dragTimeout) clearTimeout(dragTimeout);
  });

  const currentProgress = createMemo(() => {
    if (typeof props.progress === 'number') return Math.max(0, Math.min(1, props.progress));
    if (props.duration && props.duration > 0 && typeof props.currentTime === 'number') {
      return Math.max(0, Math.min(1, props.currentTime / props.duration));
    }
    return 0;
  });

  const dotPos = createMemo(() => {
    const p = currentProgress();
    const w = svgWidth();
    const targetX = w > 0 ? w * p : 0;
    return { x: targetX, y: progressArcYAtX(targetX, getArcGeometry()) };
  });

  const hoverY = () => progressArcYAtX(hoverPixelX(), getArcGeometry());

  /** 按指针在轨道上的横向位置计算进度（规避原生 range 在 thumb 附近点击不跳转） */
  function seekFromClientX(clientX: number) {
    if (!inputRef) return;
    const rect = inputRef.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    inputRef.value = String(ratio);
    setIsLocalDragging(true);
    props.onSeek?.(ratio);
    if (dragTimeout) clearTimeout(dragTimeout);
    dragTimeout = setTimeout(() => setIsLocalDragging(false), 800);
  }

  function handleInput(e: Event) {
    const val = +(e.currentTarget as HTMLInputElement).value;
    setIsLocalDragging(true);
    props.onSeek?.(val);
    if (dragTimeout) clearTimeout(dragTimeout);
    dragTimeout = setTimeout(() => setIsLocalDragging(false), 800);
  }

  function handlePointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    seekFromClientX(e.clientX);
  }

  function handleMouseMove(e: MouseEvent) {
    if (!inputRef) return;
    const rect = inputRef.getBoundingClientRect();
    if (rect.width <= 0) return;

    const mouseX = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const ratio = mouseX / rect.width;
    const localLeft = toUserX(rect.left);
    setHoverPixelX(Math.max(0, toUserX(e.clientX) - localLeft));

    const dur = props.duration || 0;
    setHoverTimeStr(formatTime(dur * ratio));
    setIsHovered(true);
  }

  const isLight = () => theme() === 'light';
  const onDesktop = () => props.surface === 'desktop';
  /** 透明叠层：白线 difference 反相，暗底变亮、亮底变暗 */
  const autoContrast = () => theme() === 'transparent' && !onDesktop();
  const trackBgColor = () => (onDesktop() ? DESKTOP_INK_CORE : autoContrast() ? '#ffffff' : isLight() ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.16)');
  const timeColor = () => (onDesktop() ? DESKTOP_INK_CORE : autoContrast() ? '#ffffff' : isLight() ? 'rgba(55, 65, 81, 0.65)' : 'rgba(255, 255, 255, 0.65)');
  const timeInk = () => (onDesktop() ? { ...DESKTOP_INK_TEXT_STYLE } : { color: timeColor(), 'mix-blend-mode': autoContrast() ? 'difference' : 'normal' });
  const trackFilter = () => (onDesktop() ? DESKTOP_INK_STROKE_FILTER : undefined);
  const trackBlend = () => (autoContrast() ? 'difference' : 'normal');

  return (
    <div
      ref={containerRef}
      class={`global-progress-container no-drag w-full h-4 flex items-center pointer-events-none ${
        variant() === 'global' && !props.isStandalone ? 'absolute -top-2 left-0 right-0 px-4' : 'relative px-0'
      } ${props.class || ''}`}
      data-tauri-drag-region="false"
      style={{ 'z-index': 10, overflow: 'visible' }}
    >
      <span
        class={`global-progress-time select-none text-center shrink-0 pointer-events-none h-4 leading-none flex items-center justify-center ${
          variant() === 'global' ? 'w-11 text-xs px-2' : 'mini-progress-time w-10 text-[11px] px-1 font-mono font-medium'
        }`}
        style={timeInk()}
      >
        {formatTime(props.currentTime)}
      </span>

      <div class="relative flex-1 h-4 overflow-visible pointer-events-none">
        {/* 悬浮时间气泡 */}
        <Show when={variant() !== 'mini' && isHovered() && hoverTimeStr()}>
          <div
            class="absolute pointer-events-none z-50 flex flex-col items-center select-none"
            style={{
              left: `${hoverPixelX().toFixed(1)}px`,
              top: `${(hoverY() - 8).toFixed(1)}px`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div
              class="px-2 py-0.5 text-white text-[11px] font-mono font-medium rounded-md whitespace-nowrap"
              style={{
                background: 'rgba(30, 41, 59, 0.92)',
                'backdrop-filter': 'blur(4px)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                'box-shadow': '0 4px 10px rgba(0, 0, 0, 0.4)',
              }}
            >
              {hoverTimeStr()}
            </div>
            <div
              class="w-0 h-0 border-x-4 border-x-transparent border-t-[5px]"
              style={{ 'border-t-color': 'rgba(30, 41, 59, 0.92)' }}
            />
          </div>
        </Show>

        <svg
          width="100%"
          height="16"
          class="absolute inset-0 pointer-events-none overflow-visible"
          style={{ 'mix-blend-mode': trackBlend() }}
        >
          <path
            d={pathD()}
            fill="none"
            stroke={trackBgColor()}
            stroke-width="2"
            stroke-linecap="round"
            style={{ filter: trackFilter() }}
          />
        </svg>
        <svg ref={svgRef} width="100%" height="16" class="absolute inset-0 pointer-events-none overflow-visible">
          <Show when={props.showWaveLyric !== false}>
            <WaveLyricTrack
              svgWidth={svgWidth()}
              getArcGeometry={getArcGeometry}
              isStandalone={props.isStandalone}
              theme={theme()}
              currentText={props.currentText}
              lyrics={props.lyrics}
              currentTime={props.currentTime}
              variant={variant()}
            />
          </Show>

          {/* 高亮播放导轨 */}
          <path
            d={pathD()}
            fill="none"
            stroke="var(--brand-primary, var(--brand, #ef4444))"
            stroke-width="2.5"
            stroke-linecap="round"
            pathLength="100"
            stroke-dasharray="100 100"
            stroke-dashoffset={100 * (1 - currentProgress())}
            style={{
              filter: trackFilter(),
              transition: isLocalDragging() || props.isDragging || variant() === 'mini'
                ? 'none'
                : 'stroke-dashoffset 0.08s linear',
            }}
          />

          {/* 进度游标小圆点 */}
          <g
            transform={`translate(${dotPos().x.toFixed(1)}, ${dotPos().y.toFixed(1)})`}
            style={{
              transition: isLocalDragging() || props.isDragging || variant() === 'mini'
                ? 'none'
                : 'transform 0.08s linear',
            }}
          >
            <circle
              r={isHovered() || isLocalDragging() || props.isDragging ? '7.5' : '5.0'}
              fill="var(--brand-primary, var(--brand, #ef4444))"
              opacity={isHovered() || isLocalDragging() || props.isDragging ? '0.45' : '0.22'}
              style={{ transition: 'r 0.15s ease, opacity 0.15s ease' }}
            />
            <circle
              r={isHovered() || isLocalDragging() || props.isDragging ? '4.2' : '3.2'}
              fill="#ffffff"
              stroke="var(--brand-primary, var(--brand, #ef4444))"
              stroke-width={isHovered() || isLocalDragging() || props.isDragging ? '2.0' : '1.5'}
              style={{
                filter: isHovered() || isLocalDragging() || props.isDragging
                  ? 'drop-shadow(0 0 6px var(--brand-primary, var(--brand, #ef4444)))'
                  : 'drop-shadow(0 0 3px rgba(0, 0, 0, 0.4))',
                transition: 'r 0.15s ease, stroke-width 0.15s ease, filter 0.15s ease',
              }}
            />
          </g>
        </svg>

        <style>{PROGRESS_RANGE_HITBOX_CSS}</style>
        <input
          ref={inputRef}
          type="range"
          min="0"
          max="1"
          step="0.001"
          value={currentProgress()}
          onInput={handleInput}
          onPointerDown={handlePointerDown}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          class="progress-range-hitbox absolute w-full opacity-0 cursor-pointer pointer-events-auto"
          style={{
            height: '28px',
            top: '-6px',
            left: 0,
            right: 0,
            margin: 0,
            padding: 0,
            'z-index': 10,
          }}
        />
      </div>

      <span
        class={`global-progress-time select-none text-center shrink-0 pointer-events-none h-4 leading-none flex items-center justify-center ${
          variant() === 'global' ? 'w-11 text-xs px-2' : 'mini-progress-time w-10 text-[11px] px-1 font-mono font-medium'
        }`}
        style={timeInk()}
      >
        {formatTime(props.duration)}
      </span>
    </div>
  );
}
