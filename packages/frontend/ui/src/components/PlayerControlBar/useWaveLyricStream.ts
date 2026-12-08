/**
 * useWaveLyricStream.ts — 水流推进动量时光歌词实体运算与连续渐变调度 Hook
 * 原汁原味实现：左侧迎浪排队句 + 中间拱顶波峰高光句 + 右侧顺流出场句 (三段式流体传送带)
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 260 行规范。
 */
import { createMemo, createSignal, createEffect, onCleanup, createTrackedEffect } from '../../utils/solidCompat';
import type { ArcGeometry } from './useProgressBarGeometry';

export interface WaveLyricTrackProps {
  svgWidth: number;
  getArcGeometry: () => ArcGeometry | null;
  verticalOffset?: number;
  isStandalone?: boolean;
  variant?: 'global' | 'mini';
  theme?: 'light' | 'transparent' | 'dark';
  currentText?: string;
  lyrics?: Array<{ time: number; text: string }>;
  currentTime?: number;
}

export interface LyricStreamEntity {
  id: string;
  text: string;
  xPct: string;
  opacity: number;
  isPeak: boolean;
}

export function useWaveLyricStream(props: WaveLyricTrackProps) {
  const geo = () => props.getArcGeometry();
  const isCompact = createMemo(() => props.variant === 'mini' || (props.svgWidth > 0 && props.svgWidth < 560));
  const vOffset = () => props.verticalOffset ?? (isCompact() ? 5.0 : 7.5);

  // 1. 全长贝塞尔起伏基准轨道
  const fullPathData = createMemo(() => {
    const g = geo();
    const w = props.svgWidth || 800;
    if (!g) {
      const y = (12 - vOffset()).toFixed(1);
      return `M 0 ${y} L ${w} ${y}`;
    }
    const { localCx, x1, x2, c1, c2, yBase, yPeak } = g;
    const vo = vOffset();
    const yB = (yBase - vo).toFixed(1);
    const yP = (yPeak - vo).toFixed(1);

    return `M 0 ${yB} L ${x1.toFixed(1)} ${yB} C ${(x1 + c1).toFixed(1)} ${yB}, ${(localCx - c2).toFixed(1)} ${yP}, ${localCx.toFixed(1)} ${yP} C ${(localCx + c2).toFixed(1)} ${yP}, ${(x2 - c1).toFixed(1)} ${yB}, ${x2.toFixed(1)} ${yB} L ${w.toFixed(1)} ${yB}`;
  });

  // 2. 流体换句过渡引擎 (Fluid Transition Engine)
  const [transitionT, setTransitionT] = createSignal<number>(1.0);
  const [targetIdx, setTargetIdx] = createSignal<number>(-1);

  let lastKnownIdx = -1;
  let animRafId: number | null = null;

  // 歌词表切换（切歌）时重置流体状态，避免沿用上首歌的行索引
  createEffect(
    () => {
      const list = props.lyrics ?? [];
      return list.length
        ? `${list.length}:${list[0]?.time ?? 0}:${list[0]?.text ?? ''}:${list[list.length - 1]?.text ?? ''}`
        : 'empty';
    },
    () => {
      lastKnownIdx = -1;
      setTargetIdx(-1);
      setTransitionT(1.0);
      if (animRafId !== null) {
        cancelAnimationFrame(animRafId);
        animRafId = null;
      }
    },
  );

  // 计算当前激活的歌词行索引
  const activeLyricIndex = createMemo(() => {
    const list = props.lyrics;
    if (!list || list.length === 0) return -1;
    const cur = props.currentTime ?? 0;
    let idx = -1;
    for (let i = 0; i < list.length; i++) {
      if (cur >= list[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  });

  createTrackedEffect(() => {
    const currentIdx = activeLyricIndex();
    if (lastKnownIdx === -1) {
      lastKnownIdx = currentIdx;
      setTargetIdx(currentIdx);
      setTransitionT(1.0);
      return;
    }

    if (currentIdx !== lastKnownIdx) {
      const prev = lastKnownIdx;
      lastKnownIdx = currentIdx;

      if (Math.abs(currentIdx - prev) > 1) {
        setTargetIdx(currentIdx);
        setTransitionT(1.0);
        return;
      }

      setTargetIdx(currentIdx);
      setTransitionT(0.0);

      if (animRafId !== null) cancelAnimationFrame(animRafId);
      const startTime = performance.now();
      const duration = 680;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const raw = Math.min(1.0, elapsed / duration);
        const t = 1.0 - Math.pow(1.0 - raw, 3);
        setTransitionT(t);

        if (raw < 1.0) {
          animRafId = requestAnimationFrame(step);
        } else {
          animRafId = null;
          setTransitionT(1.0);
        }
      };
      animRafId = requestAnimationFrame(step);
    }
  });

  onCleanup(() => {
    if (animRafId !== null) cancelAnimationFrame(animRafId);
  });

  // 3. 当前句内播放推进比例
  const lineProgress = createMemo(() => {
    const list = props.lyrics;
    const idx = targetIdx();
    const t = props.currentTime ?? 0;
    if (!list || !list.length || idx < 0 || idx >= list.length) return 0.5;

    const curLine = list[idx];
    const nextLine = list[idx + 1];
    const start = curLine.time;
    const end = nextLine ? nextLine.time : start + 5.5;
    const span = Math.max(0.8, end - start);
    return Math.max(0, Math.min(1.0, (t - start) / span));
  });

  // 4. 格式化歌词文本
  const formatText = (str: string) => {
    const s = (str || '').trim();
    const maxLen = isCompact() ? 15 : 22;
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
  };

  // 5. 🌟 动态计算覆盖左、中、右三段歌词宏观全景的【纯透明 ➔ 纯白 ➔ 纯透明】大渐变色带
  const gradientStops = createMemo(() => {
    const w = Math.max(1, props.svgWidth || 800);
    const g = geo();
    const compact = isCompact();

    const localCx = g ? g.localCx : w / 2;
    // 覆盖左、中、右三段歌词全域的宏观翼展宽度
    const wingSpan = compact ? 180 : 280;
    const peakSpan = compact ? 36 : 56;

    const leftZero = Math.max(0, localCx - wingSpan);
    const peakStart = Math.max(leftZero + 15, localCx - peakSpan);
    const peakEnd = Math.min(w, localCx + peakSpan);
    const rightZero = Math.min(w, localCx + wingSpan);

    return {
      leftZeroPct: ((leftZero / w) * 100).toFixed(2),
      peakStartPct: ((peakStart / w) * 100).toFixed(2),
      peakEndPct: ((peakEnd / w) * 100).toFixed(2),
      rightZeroPct: ((rightZero / w) * 100).toFixed(2),
    };
  });

  // 6. 核心：四通道流体平滑位移实体计算 (左排队句 + 中拱顶句 + 右出场句)
  const activeEntities = createMemo<LyricStreamEntity[]>(() => {
    const lines = props.lyrics || [];
    const curIdx = targetIdx();
    const t = transitionT();
    const p = lineProgress();
    const g = geo();
    const w = Math.max(1, props.svgWidth || 800);
    const compact = isCompact();

    // 无动态歌词时，回退到静态标题/曲目信息居中流淌
    if (!lines.length || curIdx < 0) {
      const fallback = props.currentText ? props.currentText.trim() : '';
      if (!fallback) return [];
      const localCx = g ? g.localCx : w / 2;
      return [{
        id: 'fallback-static',
        text: fallback,
        xPct: `${((localCx / w) * 100).toFixed(2)}%`,
        opacity: 1.0,
        isPeak: true,
      }];
    }

    const localCx = g ? g.localCx : w / 2;
    const pad = compact ? 22 : 32;
    const leftAnchor = g ? g.x1 - pad : localCx - 140;
    const rightAnchor = g ? g.x2 + pad : localCx + 140;
    const drift = (p - 0.5) * (compact ? 8 : 14);

    const list: LyricStreamEntity[] = [];

    // 实体 A：老退场句 (curIdx - 2)，在换句前半程淡出
    const oldIdx = curIdx - 2;
    if (oldIdx >= 0 && oldIdx < lines.length && t < 1.0) {
      const text = formatText(lines[oldIdx].text);
      const posX = rightAnchor + (compact ? 30 : 45) + (compact ? 40 : 60) * t;
      const opacity = Math.max(0, 1.0 - t * 1.5);
      if (opacity > 0.01) {
        list.push({ id: `line-${oldIdx}`, text, xPct: `${((posX / w) * 100).toFixed(2)}%`, opacity, isPeak: false });
      }
    }

    // 实体 B：刚唱完顺流推向右侧出场的上一句 (curIdx - 1)
    const prevIdx = curIdx - 1;
    if (prevIdx >= 0 && prevIdx < lines.length) {
      const text = formatText(lines[prevIdx].text);
      const startX = localCx;
      const targetX = rightAnchor + (compact ? 30 : 45);
      const posX = startX + (targetX - startX) * t + drift * (1.0 - t * 0.5);
      list.push({ id: `line-${prevIdx}`, text: `~  ${text}`, xPct: `${((posX / w) * 100).toFixed(2)}%`, opacity: 1.0, isPeak: t < 0.25 });
    }

    // 实体 C：顺水推上中间拱顶的当前句 (curIdx)
    if (curIdx >= 0 && curIdx < lines.length) {
      const text = formatText(lines[curIdx].text);
      const startX = leftAnchor - (compact ? 20 : 30);
      const targetX = localCx;
      const posX = startX + (targetX - startX) * t + drift * t;
      list.push({ id: `line-${curIdx}`, text, xPct: `${((posX / w) * 100).toFixed(2)}%`, opacity: 1.0, isPeak: t > 0.45 });
    }

    // 实体 D：从左侧深远平原排队推进的下一句 (curIdx + 1)
    const nxtIdx = curIdx + 1;
    if (nxtIdx >= 0 && nxtIdx < lines.length) {
      const text = formatText(lines[nxtIdx].text);
      const startX = leftAnchor - (compact ? 140 : 180);
      const targetX = leftAnchor - (compact ? 20 : 30);
      const posX = startX + (targetX - startX) * t + drift * 0.5;
      const opacity = Math.min(1.0, 0.45 + t * 0.55);
      list.push({ id: `line-${nxtIdx}`, text: `${text}  ~`, xPct: `${((posX / w) * 100).toFixed(2)}%`, opacity, isPeak: false });
    }

    return list;
  });

  return {
    isCompact,
    fullPathData,
    gradientStops,
    activeEntities,
  };
}
