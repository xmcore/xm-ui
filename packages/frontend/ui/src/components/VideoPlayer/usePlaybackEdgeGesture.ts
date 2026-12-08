import { createSignal, onCleanup } from 'solid-js';
import { createTrackedEffect, onSettled } from '../../utils/solidCompat';
import type { PlaybackGestureKind } from './PlaybackEdgeGestureHud';
import {
  clampPlaybackBrightness,
  loadPlaybackBrightness,
  savePlaybackBrightness,
} from './playbackBrightness';
import { probePlaybackHostBrightness, writeHostPlaybackBrightness } from './playbackHostBridge';

export interface UsePlaybackEdgeGestureOptions {
  getContainer: () => HTMLElement | undefined;
  getVolume: () => number;
  onVolumeChange: (v: number) => void;
  onBrightnessChange: (b: number) => void;
  /** 为 true 时阻止单击切换播放（正在拖动手势） */
  onGestureActiveChange?: (active: boolean) => void;
}

const EDGE_FRAC = 0.22;
const HIDE_MS = 900;

export function usePlaybackEdgeGesture(opts: UsePlaybackEdgeGestureOptions) {
  const [brightness, setBrightness] = createSignal(loadPlaybackBrightness());
  const [hudKind, setHudKind] = createSignal<PlaybackGestureKind | null>(null);
  const [hudValue, setHudValue] = createSignal(0);
  const [hudVisible, setHudVisible] = createSignal(false);
  const [hudSide, setHudSide] = createSignal<'left' | 'right'>('left');

  let hideTimer: ReturnType<typeof setTimeout> | undefined;
  let touchSide: 'left' | 'right' | null = null;
  let touchStartY = 0;
  let gestureActive = false;
  let hostBright = false;

  onSettled(() => {
    void probePlaybackHostBrightness().then((ok) => {
      hostBright = ok;
    });
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
    };
  });

  const flashHud = (kind: PlaybackGestureKind, value: number, side: 'left' | 'right') => {
    setHudKind(kind);
    setHudValue(value);
    setHudSide(side);
    setHudVisible(true);
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => setHudVisible(false), HIDE_MS);
  };

  const applyBrightness = (next: number) => {
    const b = savePlaybackBrightness(next);
    setBrightness(b);
    opts.onBrightnessChange(b);
    if (hostBright) void writeHostPlaybackBrightness(b);
    flashHud('brightness', (b - 0.25) / (1.5 - 0.25), 'left');
  };

  const applyVolume = (next: number) => {
    const v = Math.min(1, Math.max(0, next));
    opts.onVolumeChange(v);
    flashHud('volume', v, 'right');
  };

  const sideAtX = (rect: DOMRect, clientX: number): 'left' | 'right' | null => {
    const x = clientX - rect.left;
    if (x <= rect.width * EDGE_FRAC) return 'left';
    if (x >= rect.width * (1 - EDGE_FRAC)) return 'right';
    return null;
  };

  const bindWheel = (el: HTMLElement) => {
    const onWheel = (e: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      const side = sideAtX(rect, e.clientX);
      if (!side) return;
      e.preventDefault();
      e.stopPropagation();
      const delta = -e.deltaY * 0.0025;
      if (side === 'left') {
        applyBrightness(brightness() + delta);
      } else {
        applyVolume(opts.getVolume() + delta);
      }
      opts.onGestureActiveChange?.(true);
      setTimeout(() => opts.onGestureActiveChange?.(false), 120);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  };

  const bindTouch = (el: HTMLElement) => {
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const rect = el.getBoundingClientRect();
      const side = sideAtX(rect, e.touches[0].clientX);
      if (!side) return;
      touchSide = side;
      touchStartY = e.touches[0].clientY;
      gestureActive = false;
    };
    const onMove = (e: TouchEvent) => {
      if (!touchSide || e.touches.length !== 1) return;
      const dy = touchStartY - e.touches[0].clientY;
      if (Math.abs(dy) < 6) return;
      e.preventDefault();
      gestureActive = true;
      opts.onGestureActiveChange?.(true);
      const delta = dy * 0.004;
      if (touchSide === 'left') {
        applyBrightness(brightness() + delta);
      } else {
        applyVolume(opts.getVolume() + delta);
      }
      touchStartY = e.touches[0].clientY;
    };
    const onEnd = () => {
      touchSide = null;
      setTimeout(() => {
        gestureActive = false;
        opts.onGestureActiveChange?.(false);
      }, 80);
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('touchend', onEnd);
    el.addEventListener('touchcancel', onEnd);
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
    };
  };

  createTrackedEffect(() => {
    const el = opts.getContainer();
    if (!el) return;
    const unWheel = bindWheel(el);
    const unTouch = bindTouch(el);
    return () => {
      unWheel();
      unTouch();
    };
  });

  onCleanup(() => {
    if (hideTimer) clearTimeout(hideTimer);
  });

  return {
    brightness,
    hudKind,
    hudValue,
    hudVisible,
    hudSide,
    isGesturing: () => gestureActive,
    setBrightness: (b: number) => applyBrightness(clampPlaybackBrightness(b)),
  };
}