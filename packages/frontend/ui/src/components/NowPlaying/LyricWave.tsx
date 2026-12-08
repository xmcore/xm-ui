import { createMemo } from '../../utils/solidCompat';
import { DEFAULT_LYRIC_COLORS, getLyricArcPaths } from './LyricWave.paths';
export interface LyricWaveProps {
  lyric?: string;
  prevLyric?: string;
  nextLyric?: string;
  title?: string;
  artist?: string;
  album?: string;
  isNebulaMode?: boolean;
  currentLyricIndex?: number;
  lyricsList?: Array<{ time: number; text: string }>;
  onLyricClick?: (index: number) => void;
}

export function LyricWave(props: LyricWaveProps) {
  const paths = createMemo(() => getLyricArcPaths(!!props.isNebulaMode));

  const activeIdx = () => props.currentLyricIndex ?? 0;
  const list = () => props.lyricsList || [];

  // 上一句已播放歌词 (外圈)
  const prevText = createMemo(() => {
    if (props.prevLyric) return props.prevLyric;
    if (list().length > 0) {
      const idx = activeIdx() - 1;
      return idx >= 0 && idx < list().length ? list()[idx].text : '';
    }
    return '';
  });

  // 当前正在播放歌词 (中圈高亮)
  const currentText = createMemo(() => {
    if (props.lyric) return props.lyric;
    if (list().length > 0) {
      const idx = activeIdx();
      return idx >= 0 && idx < list().length ? list()[idx].text : (props.title || '');
    }
    return props.title || '';
  });

  // 下一句预备歌词 (内圈)
  const nextText = createMemo(() => {
    if (props.nextLyric) return props.nextLyric;
    if (list().length > 0) {
      const idx = activeIdx() + 1;
      return idx >= 0 && idx < list().length ? list()[idx].text : '';
    }
    return '';
  });

  // 底部未来歌词 / 歌手元数据
  const bottomText1 = createMemo(() => {
    if (list().length > 0) {
      const idx = activeIdx() + 2;
      return idx >= 0 && idx < list().length ? list()[idx].text : (props.artist ? `~ ${props.artist} ~` : '');
    }
    return props.artist ? `~ ${props.artist} ~` : '';
  });

  const bottomText2 = createMemo(() => {
    if (list().length > 0) {
      const idx = activeIdx() + 3;
      return idx >= 0 && idx < list().length ? list()[idx].text : (props.album ? `《${props.album}》` : '');
    }
    return props.album ? `《${props.album}》` : '';
  });

  const bottomText3 = createMemo(() => {
    if (list().length > 0) {
      const idx = activeIdx() + 4;
      return idx >= 0 && idx < list().length ? list()[idx].text : '';
    }
    return '';
  });

  return (
    <div class="circular-lyric-svg-wrap lyric-fade-idle">
      <svg
        viewBox={paths().viewBox}
        class={`circular-lyric-svg ${props.isNebulaMode ? 'nebula-lyric-scale' : ''}`}
      >
        <defs>
          <path id="inner-arc-path" d={paths().innerArcD} fill="none" />
          <path id="middle-arc-path" d={paths().middleArcD} fill="none" />
          <path id="outer-arc-path" d={paths().outerArcD} fill="none" />
          <path id="bottom-inner-path" d={paths().bottomInnerD} fill="none" />
          <path id="bottom-middle-path" d={paths().bottomMiddleD} fill="none" />
          <path id="bottom-outer-path" d={paths().bottomOuterD} fill="none" />
          <linearGradient id="lyric-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color={DEFAULT_LYRIC_COLORS[0]} />
            <stop offset="50%" stop-color={DEFAULT_LYRIC_COLORS[1]} />
            <stop offset="100%" stop-color={DEFAULT_LYRIC_COLORS[2]} />
          </linearGradient>
        </defs>

        {/* === 上半部分同心弧形歌词 === */}
        <text
          class="circular-text-prev"
          style={{ display: prevText() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx() - 1)}
        >
          <textPath href="#outer-arc-path" startOffset="50%" text-anchor="middle">
            {prevText()}
          </textPath>
        </text>

        <text
          class="circular-text-top"
          style={{ display: currentText() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx())}
        >
          <textPath href="#middle-arc-path" startOffset="50%" text-anchor="middle">
            {currentText()}
          </textPath>
        </text>

        <text
          class="circular-text-next"
          style={{ display: nextText() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx() + 1)}
        >
          <textPath href="#inner-arc-path" startOffset="50%" text-anchor="middle">
            {nextText()}
          </textPath>
        </text>

        {/* === 下半部分同心弧形歌词 / 元数据 === */}
        <text
          class="circular-text-future2"
          style={{ display: bottomText1() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx() + 2)}
        >
          <textPath href="#bottom-inner-path" startOffset="50%" text-anchor="middle">
            {bottomText1()}
          </textPath>
        </text>

        <text
          class="circular-text-future3"
          style={{ display: bottomText2() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx() + 3)}
        >
          <textPath href="#bottom-middle-path" startOffset="50%" text-anchor="middle">
            {bottomText2()}
          </textPath>
        </text>

        <text
          class="circular-text-future4"
          style={{ display: bottomText3() ? 'inline' : 'none' }}
          onClick={() => props.onLyricClick?.(activeIdx() + 4)}
        >
          <textPath href="#bottom-outer-path" startOffset="50%" text-anchor="middle">
            {bottomText3()}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export default LyricWave;
