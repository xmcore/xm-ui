/**
 * useAudioPlayer.ts — 全生态通用高保真音频硬件播放中枢与播控生命周期 Hook
 * 
 * 核心设计（秉承“造汽车沉淀零件”工业级思想）：
 * 1. 硬件级单曲循环：底层与 HTMLAudioElement.loop 属性双向死锁联动，
 *    在解码器与音频硬件缓冲区实现零延时、无顿挫无缝循环，杜绝前端 onended 异步竞争与卡顿停滞；
 * 2. 完备播放模式状态机：单曲循环 (single)、列表循环 (loop)、随机播放 (random)、顺序播放 (sequence)；
 * 3. 稳健生命周期防死锁：原生 pause/ended 竞争防御、缓冲状态感知与群集音频排他守护 (xm-cluster-audio-stop)；
 * 4. 原生集成 useStoredVolume 音量持久化与跨标签页同步；
 * 5. 遵循单文件 ≤ 300 行死锁红线规范。
 */

import { createSignal, createMemo, createEffect, onSettled } from '../utils/solidCompat';
import { useStoredVolume, DEFAULT_VOLUME_STORAGE_KEY } from './useStoredVolume';

import type { AudioPlayMode, UseAudioPlayerOptions, AudioPlayerController } from './useAudioPlayerTypes';
export type { AudioPlayMode, UseAudioPlayerOptions, AudioPlayerController };

const PLAY_MODES: AudioPlayMode[] = ['single', 'loop', 'random', 'sequence'];

export function useAudioPlayer(options: UseAudioPlayerOptions = {}): AudioPlayerController {
  let player: HTMLAudioElement | null = null;
  const [isPlaying, setIsPlaying] = createSignal(false);
  const [isBuffering, setIsBuffering] = createSignal(false);
  const [currentTime, setCurrentTime] = createSignal(0);
  const [duration, setDuration] = createSignal(0);
  const [progress, setProgress] = createSignal(0);
  const [playMode, setPlayModeSignal] = createSignal<AudioPlayMode>(options.defaultPlayMode || 'single');

  const { volume, isMuted, effectiveVolume, setVolume, toggleMute } = useStoredVolume({
    storageKey: options.storageKey || DEFAULT_VOLUME_STORAGE_KEY,
  });

  const syncHardwareLoop = (mode: AudioPlayMode) => {
    if (player) {
      player.loop = mode === 'single';
    }
  };

  const setPlayMode = (mode: AudioPlayMode) => {
    setPlayModeSignal(mode);
    syncHardwareLoop(mode);
  };

  const togglePlayMode = (): AudioPlayMode => {
    const nextIdx = (PLAY_MODES.indexOf(playMode()) + 1) % PLAY_MODES.length;
    const next = PLAY_MODES[nextIdx];
    setPlayMode(next);
    return next;
  };

  const setupPlayerEvents = (audio: HTMLAudioElement) => {
    audio.loop = playMode() === 'single';
    audio.volume = effectiveVolume();

    audio.onloadstart = () => { if (audio.src) setIsBuffering(true); };
    audio.onwaiting = () => setIsBuffering(true);
    audio.oncanplay = () => setIsBuffering(false);
    audio.onplaying = () => {
      setIsBuffering(false);
      setIsPlaying(true);
      options.onPlayStateChange?.(true);
    };
    audio.onpause = () => {
      setIsBuffering(false);
      setIsPlaying(false);
      options.onPlayStateChange?.(false);
    };
    audio.ontimeupdate = () => {
      const cur = audio.currentTime || 0;
      const dur = audio.duration || duration() || 0;
      setCurrentTime(cur);
      if (dur > 0) {
        setDuration(dur);
        setProgress(Math.min(1, Math.max(0, cur / dur)));
      }
    };
    audio.onloadedmetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    audio.onended = () => {
      // 🛡️ 硬件级双重保险：若处于单曲循环，即使浏览器罕见抛出 ended 事件，也立即重置并秒级复播
      if (playMode() === 'single') {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        setIsPlaying(true);
      } else {
        setIsPlaying(false);
        options.onNext?.();
      }
    };
    audio.onerror = (e) => {
      setIsBuffering(false);
      setIsPlaying(false);
      options.onError?.(e);
    };
  };

  const getOrCreatePlayer = (): HTMLAudioElement => {
    if (!player && typeof window !== 'undefined') {
      player = new Audio();
      setupPlayerEvents(player);
    }
    return player!;
  };

  const play = async () => {
    const p = getOrCreatePlayer();
    if (!p.src) return;
    try {
      setIsBuffering(true);
      p.loop = playMode() === 'single';
      p.volume = effectiveVolume();
      await p.play();
      setIsPlaying(true);
      setIsBuffering(false);
    } catch (err) {
      setIsBuffering(false);
      setIsPlaying(false);
      throw err;
    }
  };

  const pause = () => {
    if (player) {
      player.pause();
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying()) {
      pause();
    } else {
      void play().catch(() => {});
    }
  };

  const seekTo = (pct: number) => {
    if (!player) return;
    const dur = player.duration || duration();
    if (dur > 0) {
      const target = Math.max(0, Math.min(dur, pct * dur));
      player.currentTime = target;
      setCurrentTime(target);
      setProgress(pct);
    }
  };

  const seekToSec = (sec: number) => {
    if (!player) return;
    const dur = player.duration || duration() || 1;
    const target = Math.max(0, Math.min(dur, sec));
    player.currentTime = target;
    setCurrentTime(target);
    setProgress(target / dur);
  };

  // 响应式监听音量变化并直接注入播放器
  createEffect(
    () => effectiveVolume(),
    (vol) => {
      if (player) player.volume = vol;
    }
  );

  // 响应式监听动态音频 URL
  if (options.src) {
    createEffect(
      () => options.src!(),
      (newUrl) => {
        if (!newUrl) {
          pause();
          setCurrentTime(0);
          setProgress(0);
          setDuration(0);
          return;
        }
        const p = getOrCreatePlayer();
        p.src = newUrl;
        syncHardwareLoop(playMode());
        if (options.autoPlay) {
          void p.play().catch(() => {});
        }
      }
    );
  }

  onSettled(() => {
    const handleClusterStop = () => {
      if (player && !player.paused) {
        player.pause();
        setIsPlaying(false);
      }
    };
    window.addEventListener('xm-cluster-audio-stop', handleClusterStop);
    return () => {
      window.removeEventListener('xm-cluster-audio-stop', handleClusterStop);
      if (player) {
        player.pause();
        player.src = '';
        player = null;
      }
    };
  });

  const controlBarProps = createMemo(() => ({
    isPlaying: isPlaying(),
    currentTime: currentTime(),
    duration: duration(),
    progress: progress(),
    volume: volume(),
    isMuted: isMuted(),
    playMode: playMode(),
    onTogglePlay: togglePlay,
    onSeek: seekTo,
    onVolumeChange: setVolume,
    onToggleMute: toggleMute,
    onTogglePlayMode: () => { togglePlayMode(); },
    onPrev: options.onPrev,
    onNext: options.onNext,
  }));

  return {
    isPlaying,
    isBuffering,
    currentTime,
    duration,
    progress,
    playMode,
    volume,
    isMuted,
    effectiveVolume,
    setPlayMode,
    togglePlayMode,
    play,
    pause,
    togglePlay,
    seekTo,
    seekToSec,
    setVolume,
    toggleMute,
    getAudioElement: () => player,
    controlBarProps,
  };
}

export default useAudioPlayer;
