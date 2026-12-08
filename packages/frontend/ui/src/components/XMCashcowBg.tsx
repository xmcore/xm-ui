import { createMemo, For, onSettled, Show, type JSX } from 'solid-js';

export type XMCashcowBgPattern = 'grid' | 'dots' | 'none';
export type XMCashcowBgIntensity = 'subtle' | 'medium' | 'vivid';

export interface XMCashcowBgProps {
  /** 背景底纹类型：细网格 | 点阵 | 无，默认 'none'（保持线条背景极致干净） */
  pattern?: XMCashcowBgPattern;
  /** 线条清晰度浓度：轻柔 | 适中 | 鲜明，默认 'medium' */
  intensity?: XMCashcowBgIntensity;
  /** 是否开启流光动画，默认 true */
  animated?: boolean;
  /** 是否展示创意丝带平行线束，默认 true */
  showCurves?: boolean;
  /** 是否展示角落精密同心弧与坐标锚点，默认 true */
  showGlow?: boolean;
  /** 流光动画速度倍率（0.5 ~ 3），默认 1 */
  speed?: number;
  /** 自定义主题色（默认读取当前产品 var(--brand)） */
  color?: string;
  /** 前景内容插槽 */
  children?: JSX.Element;
  /** 容器自定义类名 */
  class?: string;
}

const INTENSITY_MAP: Record<XMCashcowBgIntensity, { line: number; beam: number; pattern: number }> = {
  subtle: { line: 0.1, beam: 0.35, pattern: 0.025 },
  medium: { line: 0.16, beam: 0.58, pattern: 0.035 },
  vivid: { line: 0.24, beam: 0.82, pattern: 0.05 },
};

const RIBBON_OFFSETS = [-28, -14, 0, 14, 28];

/**
 * XMCashcowBg — 干净创意线条组合商业动效背景
 * 零模糊色块，纯白底板上由平行丝带流光线束、精密同心弧与坐标锚点构成。
 */
export function XMCashcowBg(props: XMCashcowBgProps) {
  const patternType = () => props.pattern ?? 'none';
  const intensityCfg = createMemo(() => INTENSITY_MAP[props.intensity ?? 'medium']);
  const isAnimated = () => props.animated !== false;
  const showCurves = () => props.showCurves !== false;
  const showAccents = () => props.showGlow !== false;
  const brandColor = () => props.color || 'var(--brand, #0ea5e9)';
  const durationSec = () => {
    const sp = Number(props.speed ?? 1);
    const safeSpeed = Number.isFinite(sp) && sp > 0 ? Math.min(Math.max(sp, 0.3), 3) : 1;
    return Math.round((10 / safeSpeed) * 10) / 10;
  };

  onSettled(() => {
    if (typeof document === 'undefined') return;
    const id = 'xm-cashcow-bg-keyframes';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
@keyframes xm-cashcow-beam { 0% { stroke-dashoffset: 960; } 100% { stroke-dashoffset: 0; } }
.xm-cashcow-beam { stroke-dasharray: 180 780; animation: xm-cashcow-beam var(--xm-bg-dur, 10s) linear infinite; }
.xm-cashcow-beam-alt { stroke-dasharray: 110 850; animation: xm-cashcow-beam calc(var(--xm-bg-dur, 10s) * 1.35) linear infinite reverse; }
@media (prefers-reduced-motion: reduce) { .xm-cashcow-beam, .xm-cashcow-beam-alt { animation: none; } }
`;
    document.head.appendChild(style);
    return () => style.remove();
  });

  const patternStyle = createMemo<JSX.CSSProperties>(() => {
    const alpha = intensityCfg().pattern;
    if (patternType() === 'dots') {
      return {
        'background-image': `radial-gradient(rgba(15, 23, 42, ${alpha * 2.4}) 1px, transparent 1px)`,
        'background-size': '20px 20px',
        'mask-image': 'radial-gradient(ellipse 85% 80% at 50% 50%, #000 30%, transparent 100%)',
      };
    }
    if (patternType() === 'grid') {
      return {
        'background-image': `linear-gradient(to right, rgba(15, 23, 42, ${alpha}) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, ${alpha}) 1px, transparent 1px)`,
        'background-size': '36px 36px',
        'mask-image': 'radial-gradient(ellipse 85% 80% at 50% 50%, #000 30%, transparent 100%)',
      };
    }
    return {};
  });

  return (
    <div
      class={[
        'relative w-full h-full overflow-hidden bg-white select-none',
        props.children ? 'flex items-center justify-center' : 'absolute inset-0 pointer-events-none',
        props.class,
      ]}
      style={{ '--xm-bg-dur': `${durationSec()}s` } as JSX.CSSProperties}
    >
      {/* 可选极细底纹 */}
      <Show when={patternType() !== 'none'}>
        <div class="absolute inset-0 pointer-events-none" style={patternStyle()} />
      </Show>

      {/* 纯净矢量创意线条层（零模糊色块） */}
      <svg
        class="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="xm-cashcow-line-fade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color={brandColor()} stop-opacity="0" />
            <stop offset="22%" stop-color={brandColor()} stop-opacity="1" />
            <stop offset="78%" stop-color={brandColor()} stop-opacity="1" />
            <stop offset="100%" stop-color={brandColor()} stop-opacity="0" />
          </linearGradient>
        </defs>

        {/* 1. 左上/右下精密制图同心弧与十字锚点 */}
        <Show when={showAccents()}>
          <g stroke={brandColor()} fill="none" stroke-opacity={intensityCfg().line * 0.85}>
            <circle cx="88" cy="54" r="56" stroke-width="1" stroke-dasharray="4 6" />
            <circle cx="88" cy="54" r="88" stroke-width="0.9" />
            <path d="M 82 54 L 94 54 M 88 48 L 88 60" stroke-width="1.2" />

            <circle cx="716" cy="268" r="64" stroke-width="1" />
            <circle cx="716" cy="268" r="102" stroke-width="0.9" stroke-dasharray="3 7" />
            <path d="M 710 268 L 722 268 M 716 262 L 716 274" stroke-width="1.2" />
          </g>
        </Show>

        {/* 2. 平行丝带创意曲线束 + 流动光脉冲 */}
        <Show when={showCurves()}>
          <g fill="none">
            <For keyed={false} each={RIBBON_OFFSETS}>
              {(offset, idx) => {
                const dy = offset();
                const d = `M -40 ${252 + dy} C 190 ${120 + dy * 0.7}, 460 ${295 - dy * 0.6}, 840 ${82 + dy}`;
                const weight = 1 - Math.abs(dy) / 42;
                return (
                  <>
                    <path
                      d={d}
                      stroke="url(#xm-cashcow-line-fade)"
                      stroke-opacity={intensityCfg().line * (0.45 + weight * 0.75)}
                      stroke-width={idx === 2 ? '1.6' : '1.1'}
                    />
                    <Show when={isAnimated() && (idx === 1 || idx === 2 || idx === 3)}>
                      <path
                        d={d}
                        stroke="url(#xm-cashcow-line-fade)"
                        stroke-opacity={intensityCfg().beam * (idx === 2 ? 1 : 0.65)}
                        stroke-width={idx === 2 ? '2' : '1.3'}
                        stroke-linecap="round"
                        class={idx === 2 ? 'xm-cashcow-beam' : 'xm-cashcow-beam-alt'}
                      />
                    </Show>
                  </>
                );
              }}
            </For>

            {/* 反向轻盈交叉辅线 */}
            <path
              d="M -40 76 C 240 180, 540 36, 840 168"
              stroke="url(#xm-cashcow-line-fade)"
              stroke-opacity={intensityCfg().line * 0.65}
              stroke-width="1"
              stroke-dasharray="5 7"
            />
          </g>
        </Show>
      </svg>

      {/* 前景内容插槽 */}
      <Show when={props.children}>
        <div class="relative z-10 w-full flex items-center justify-center p-4">
          {props.children}
        </div>
      </Show>
    </div>
  );
}
export default XMCashcowBg;
