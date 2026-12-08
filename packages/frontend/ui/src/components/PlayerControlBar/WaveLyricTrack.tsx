/**
 * WaveLyricTrack.tsx — 水流推进动量时光歌词系统 (Fluid Momentum Wave Lyric Stream)
 * 1. 连续流体传送带：前一句顺流推向最右侧出场，新一句从左侧平原推上波峰浪尖，后一句自左侧迎浪推入；
 * 2. 零闪烁绝对平滑：680ms 流体阻尼插值驱动真实物理位移；
 * 3. 🌟 连续物理渐变流光与多模主题适配：
 *    - 透明/深色沉浸模式：纯白发光高光浪尖 + drop-shadow 水晕滤镜；
 *    - 浅色工具卡片模式：高质感深灰流光，高对比度不晕染；
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 260 行规范。
 */
import { createUniqueId, For } from '../../utils/solidCompat';
import { useWaveLyricStream, type WaveLyricTrackProps } from './useWaveLyricStream';

export type { WaveLyricTrackProps };

export function WaveLyricTrack(props: WaveLyricTrackProps) {
  const uid = createUniqueId();
  const fullTrackId = `wave-lyric-full-track-${uid}`;
  const glowFilterId = `wave-lyric-glow-${uid}`;
  const gradientId = `wave-lyric-gradient-${uid}`;
  const maskGradId = `wave-lyric-mask-grad-${uid}`;
  const maskId = `wave-lyric-mask-${uid}`;

  const { isCompact, fullPathData, gradientStops, activeEntities } = useWaveLyricStream(props);

  const isLight = () => props.theme === 'light';
  const unifiedFontSize = () => (isCompact() ? '8.8px' : '10.5px');
  const unifiedFontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const unifiedLetterSpacing = () => (isCompact() ? '0.015em' : '0.025em');
  const unifiedFontWeight = () => (isCompact() ? '550' : '600');

  const textColor = () => (isLight() ? '#374151' : '#ffffff');

  return (
    <g class="wave-lyric-track pointer-events-none select-none overflow-visible">
      <defs>
        {/* 全长贝塞尔起伏基准轨道 */}
        <path id={fullTrackId} d={fullPathData()} fill="none" />

        {/* 🌟 核心：从最左纯透明 ➔ 中间高光 ➔ 最右纯透明物理流光渐变 */}
        <linearGradient
          id={gradientId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={props.svgWidth || 800}
          y2="0"
        >
          <stop offset="0%" stop-color={textColor()} stop-opacity="0" />
          <stop offset={`${gradientStops().leftZeroPct}%`} stop-color={textColor()} stop-opacity="0" />
          <stop offset={`${gradientStops().peakStartPct}%`} stop-color={textColor()} stop-opacity="1" />
          <stop offset={`${gradientStops().peakEndPct}%`} stop-color={textColor()} stop-opacity="1" />
          <stop offset={`${gradientStops().rightZeroPct}%`} stop-color={textColor()} stop-opacity="0" />
          <stop offset="100%" stop-color={textColor()} stop-opacity="0" />
        </linearGradient>

        {/* 🌟 物理级黑白遮罩蒙版：确保文字阴影与一切滤镜在两端也 100% 绝对纯透明消融 */}
        <linearGradient
          id={maskGradId}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={props.svgWidth || 800}
          y2="0"
        >
          <stop offset="0%" stop-color="#000000" />
          <stop offset={`${gradientStops().leftZeroPct}%`} stop-color="#000000" />
          <stop offset={`${gradientStops().peakStartPct}%`} stop-color="#ffffff" />
          <stop offset={`${gradientStops().peakEndPct}%`} stop-color="#ffffff" />
          <stop offset={`${gradientStops().rightZeroPct}%`} stop-color="#000000" />
          <stop offset="100%" stop-color="#000000" />
        </linearGradient>

        <mask id={maskId}>
          <rect x="0" y="-40" width="100%" height="90" fill={`url(#${maskGradId})`} />
        </mask>

        {/* 浪尖纯白发光水晕滤镜 (深色/透明模式开启) */}
        <filter id={glowFilterId} x="-20%" y="-30%" width="140%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation={isCompact() ? '0.5' : '0.9'} flood-color={isLight() ? 'rgba(0,0,0,0.1)' : '#ffffff'} flood-opacity="0.95" />
          <feDropShadow dx="0" dy="0.8" stdDeviation={isCompact() ? '1.0' : '1.6'} flood-color="rgba(0,0,0,0.85)" flood-opacity="0.95" />
        </filter>
      </defs>

      {/* 渲染所有正在流动的歌词实体 */}
      <g mask={`url(#${maskId})`}>
        <For keyed={false} each={activeEntities()}>
          {(item) => (
            <text
              font-size={unifiedFontSize()}
              letter-spacing={unifiedLetterSpacing()}
              filter={item().isPeak ? `url(#${glowFilterId})` : undefined}
              style={{
                'font-family': unifiedFontFamily,
                'font-size': unifiedFontSize(),
                'font-weight': unifiedFontWeight(),
                'line-height': '1',
                opacity: item().opacity,
                fill: `url(#${gradientId})`,
                'text-shadow': isLight() ? 'none' : '0 1px 3px rgba(0,0,0,0.85)',
              }}
            >
              <textPath
                href={`#${fullTrackId}`}
                startOffset={item().xPct}
                text-anchor="middle"
                fill={`url(#${gradientId})`}
              >
                {item().text}
              </textPath>
            </text>
          )}
        </For>
      </g>
    </g>
  );
}

export default WaveLyricTrack;
