/**
 * MediaCubeFace.tsx — 3D 立体魔方单面渲染零件
 * 严格控制在 300 行死锁红线以内
 */
import { Show, type JSX } from '../../utils/solidCompat';
import type { MediaCubeFaceId, MediaCubeFaceConfig } from './types';

export interface MediaCubeFaceProps {
  face: MediaCubeFaceId;
  config?: Partial<MediaCubeFaceConfig>;
  coverUrl: string;
  isPlaying: boolean;
  showGlow?: boolean;
  showCornerAnchors?: boolean;
  showFaceBorder?: boolean;
  glowColor?: string;
  slot?: JSX.Element;
  onClick?: (face: MediaCubeFaceId, e: MouseEvent) => void;
}

export function MediaCubeFace(props: MediaCubeFaceProps) {
  const shouldBlur = () => {
    const enabled = props.config?.blurOnPlay === true;
    return enabled && props.isPlaying;
  };

  const blurPx = () => props.config?.blurAmount ?? 16;
  const overlayBg = () => props.config?.overlayColor ?? 'rgba(15, 15, 22, 0.65)';

  return (
    <div
      class={`xm-cube-face xm-cube-face-${props.face} ${props.showFaceBorder ? 'xm-cube-face-glow' : ''}`}
      style={{
        '--cube-glow-color': props.config?.borderColor || props.glowColor || 'var(--brand, #e11d48)',
      }}
      onClick={(e) => props.onClick?.(props.face, e)}
    >
      {/* ═══ 1. 底图背景层 ═══ */}
      <div
        class="absolute inset-0 bg-cover bg-center transition-all duration-700 ease-out will-change-transform"
        style={{
          'background-image': props.coverUrl ? `url("${props.coverUrl}")` : undefined,
          'background-color': '#111827',
          filter: shouldBlur()
            ? `blur(${blurPx()}px) brightness(0.65) saturate(1.25)`
            : props.isPlaying
              ? 'brightness(0.92) saturate(1.08)'
              : 'none',
          transform: shouldBlur() ? 'scale(1.08)' : 'scale(1.0)',
        }}
      />

      {/* ═══ 2. 播放态轻遮罩（仅 blurOnPlay 时启用强毛玻璃） ═══ */}
      <div
        class="absolute inset-0 transition-opacity duration-500 ease-out pointer-events-none"
        style={{
          'background-color': shouldBlur() ? overlayBg() : props.isPlaying ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 0, 0, 0.04)',
          'backdrop-filter': shouldBlur() ? `blur(${blurPx() * 0.75}px)` : 'none',
        }}
      />

      {/* ═══ 3. 可选四角装饰（默认关闭） ═══ */}
      <Show when={props.showCornerAnchors}>
        <div class="xm-cube-corner-dot top-2 left-2" />
        <div class="xm-cube-corner-dot top-2 right-2" />
        <div class="xm-cube-corner-dot bottom-2 left-2" />
        <div class="xm-cube-corner-dot bottom-2 right-2" />
      </Show>

      {/* ═══ 4. 独立插槽内容层 (Slot Content) ═══ */}
      <div class="relative z-10 w-full h-full p-3 flex flex-col items-center justify-center text-center overflow-hidden box-border">
        {/* 若有传入自定义 slot 或 config.slot，则优先渲染 */}
        <Show when={props.slot || props.config?.slot} fallback={
          <Show when={props.config?.title || props.config?.subtitle}>
            <div class="flex flex-col items-center justify-center gap-1.5 max-w-full px-2">
              <Show when={props.config?.title}>
                <h4 class="text-sm font-bold text-white drop-shadow-md truncate max-w-full">
                  {props.config!.title}
                </h4>
              </Show>
              <Show when={props.config?.subtitle}>
                <p class="text-xs text-[rgba(255,255,255,0.7)] truncate max-w-full">
                  {props.config!.subtitle}
                </p>
              </Show>
            </div>
          </Show>
        }>
          {props.slot || props.config?.slot}
        </Show>
      </div>
    </div>
  );
}
