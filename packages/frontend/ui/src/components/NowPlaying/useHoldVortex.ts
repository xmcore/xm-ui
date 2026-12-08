import { createSignal, onCleanup } from '../../utils/solidCompat';
import { DETACH_DRAG_START_EVENT } from './vinylDetach';

export interface UseHoldVortexOptions {
  enabled?: boolean;
  onTriggerVortex?: () => void;
  onMouseDown?: (e: MouseEvent) => void;
}

export function useHoldVortex(options: UseHoldVortexOptions) {
  let pressTimer: ReturnType<typeof setTimeout> | null = null;
  let progressInterval: ReturnType<typeof setInterval> | null = null;
  const [countdown, setCountdown] = createSignal(0);
  const [phaseText, setPhaseText] = createSignal('');
  const [isSwallowing, setIsSwallowing] = createSignal(false);

  const startHoldSequence = (e: MouseEvent | PointerEvent) => {
    options.onMouseDown?.(e as MouseEvent);
    if (!options.enabled || pressTimer || isSwallowing()) return;
    setCountdown(1);
    setPhaseText('启动 3D 星图听歌...');
    // 与「长按拖到桌面」共存：按住不动 = 进入星图；按住后拖动 = 拖出，立即取消本计时
    window.addEventListener(DETACH_DRAG_START_EVENT, cancelHoldSequence, { once: true });

    let progress = 0;
    progressInterval = setInterval(() => {
      progress += 0.2;
      if (progress >= 0.5) {
        setPhaseText('开启星云穿越！');
      }
      if (progress >= 1.0) {
        if (progressInterval) clearInterval(progressInterval);
      }
    }, 100);

    pressTimer = setTimeout(() => {
      if (progressInterval) clearInterval(progressInterval);
      setPhaseText('穿越进入 3D 听歌...');
      setIsSwallowing(true);
      options.onTriggerVortex?.();

      setTimeout(() => {
        setIsSwallowing(false);
        setCountdown(0);
        pressTimer = null;
      }, 400);
    }, 750);
  };

  const cancelHoldSequence = () => {
    window.removeEventListener(DETACH_DRAG_START_EVENT, cancelHoldSequence);
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
    if (!isSwallowing()) {
      setCountdown(0);
      setPhaseText('');
    }
  };

  onCleanup(() => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      pressTimer = null;
    }
    if (progressInterval) {
      clearInterval(progressInterval);
      progressInterval = null;
    }
  });

  return {
    countdown,
    phaseText,
    isSwallowing,
    startHoldSequence,
    cancelHoldSequence,
  };
}
