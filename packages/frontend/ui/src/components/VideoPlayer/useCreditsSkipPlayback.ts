/**
 * useCreditsSkipPlayback.ts — 片头片尾跳过执行逻辑（@xmcore/ui VideoPlayer 内部）
 *
 * 铁律：
 * 1. **绝不阻塞起播**：只在拿到元数据后才 seek，且只在首次执行一次。
 * 2. **断点续播优先**：调用方若已有续播点，由调用方决定是否传 introEnd；本 Hook 不覆盖已发生的 seek。
 * 3. **片尾只触发一次**：到点回调后立即置位，杜绝 timeupdate 高频重复触发。
 */

import { createEffect, createSignal } from 'solid-js';
import type { VideoSkipPoints } from './types';

export interface CreditsSkipPlaybackOptions {
  skipPoints: () => VideoSkipPoints | undefined;
  currentTime: () => number;
  duration: () => number;
  isPlaying: () => boolean;
  getVideo: () => HTMLVideoElement | undefined;
  /** 执行 seek（走宿主统一的 seek 通道，兼容流式 seek 偏移） */
  seekTo: (seconds: number) => void;
}

export interface CreditsSkipPlaybackState {
  /** 片头已跳过的时间点，null 表示尚未跳过 */
  introSkippedAt: () => number | null;
  /** 片尾是否已触发过切集 */
  outroTriggered: () => boolean;
  /** 当前展示的提示（null 不展示） */
  notice: () => SkipNotice | null;
  /** 撤销当前提示所代表的跳过 */
  undo: () => void;
  /** 关闭提示 */
  dismiss: () => void;
}

export interface SkipNotice {
  kind: 'intro' | 'outro';
  /** 被跳过的秒数，用于文案 */
  seconds: number;
}

/** 提示自动消失时长 */
const NOTICE_MS = 3200;

export function createCreditsSkipPlayback(
  options: CreditsSkipPlaybackOptions,
): CreditsSkipPlaybackState {
  const [introSkippedAt, setIntroSkippedAt] = createSignal<number | null>(null);
  const [outroTriggered, setOutroTriggered] = createSignal(false);
  const [notice, setNotice] = createSignal<SkipNotice | null>(null);
  let noticeTimer: ReturnType<typeof setTimeout> | undefined;
  let lastKey = '';

  function showNotice(next: SkipNotice | null) {
    if (noticeTimer) clearTimeout(noticeTimer);
    setNotice(next);
    if (next) {
      noticeTimer = setTimeout(() => setNotice(null), NOTICE_MS);
    }
  }

  /**
   * 阶段一：读取（skipPoints / 时长 / 播放头），阶段二：写入（seek / notice）。
   * 片头只在视频真正开始播放后才执行，避免打断 play() 导致停在首帧。
   */
  createEffect(
    () => {
      const points = options.skipPoints();
      const duration = options.duration();
      const playing = options.isPlaying();
      return { points, duration, playing };
    },
    ({ points, duration, playing }) => {
      if (!points || duration <= 0) return;

      // 新一段跳过契约（换集）：重置执行状态
      const key = `${points.introEnd ?? ''}|${points.outroStart ?? ''}`;
      if (key !== lastKey) {
        lastKey = key;
        setIntroSkippedAt(null);
        setOutroTriggered(false);
      }

      // ---- 片头：仅首次、仅在真正播放后执行 ----
      const introEnd = points.introEnd;
      if (
        typeof introEnd === 'number' &&
        introEnd > 1 &&
        introEnd < duration - 5 &&
        introSkippedAt() === null &&
        playing
      ) {
        const video = options.getVideo();
        if (video && video.currentTime < introEnd - 1) {
          setIntroSkippedAt(introEnd);
          options.seekTo(introEnd);
          showNotice({ kind: 'intro', seconds: introEnd });
        }
      }
    },
  );

  /** 阶段一：读取播放头，阶段二：片尾到点回调（只触发一次） */
  createEffect(
    () => {
      const points = options.skipPoints();
      const time = options.currentTime();
      const duration = options.duration();
      return { points, time, duration };
    },
    ({ points, time, duration }) => {
      if (!points || duration <= 0) return;
      const outroStart = points.outroStart;
      if (typeof outroStart !== 'number' || outroTriggered()) return;
      const lead = points.outroLeadSeconds ?? 2;
      if (time + lead < outroStart) return;

      setOutroTriggered(true);
      showNotice({ kind: 'outro', seconds: Math.max(0, duration - outroStart) });
      points.onOutroReached?.();
    },
  );

  function undo() {
    const current = notice();
    if (!current) return;
    const points = options.skipPoints();
    if (current.kind === 'intro') {
      // 撤销片头：退回起播
      setIntroSkippedAt(null);
      options.seekTo(0);
    } else {
      // 撤销片尾：允许继续播放到自然结束
      setOutroTriggered(false);
    }
    points?.onUndo?.(current.kind);
    showNotice(null);
  }

  function dismiss() {
    showNotice(null);
  }

  return {
    introSkippedAt,
    outroTriggered,
    notice,
    undo,
    dismiss,
  };
}
