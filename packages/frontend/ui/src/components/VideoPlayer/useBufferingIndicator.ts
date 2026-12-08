/**
 * 缓冲指示去抖：微卡顿（< delayMs）绝不弹「正在缓冲」遮罩，杜绝每几秒闪一次
 * 供 @xmcore/ui VideoPlayer 复用；用户主动拖动进度条时仍可立即显示
 */
import { createSignal, onCleanup } from 'solid-js';

export interface BufferingIndicator {
  buffering: () => boolean;
  /** 立即显示（切源 / 用户拖动定位 / 解析中） */
  setBuffering: (v: boolean) => void;
  /** 网络/解码等待：延迟 delayMs 后仍未恢复才提示 */
  markWaiting: () => void;
  /** 已可播 / 正在播放：立刻收起 */
  markPlaying: () => void;
}

export function createBufferingIndicator(delayMs = 700): BufferingIndicator {
  const [buffering, setBufferingRaw] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clearTimer = () => {
    if (timer) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  const setBuffering = (v: boolean) => {
    clearTimer();
    setBufferingRaw(v);
  };

  const markWaiting = () => {
    if (buffering() || timer) return;
    timer = setTimeout(() => {
      timer = undefined;
      setBufferingRaw(true);
    }, delayMs);
  };

  const markPlaying = () => {
    clearTimer();
    if (buffering()) setBufferingRaw(false);
  };

  onCleanup(clearTimer);

  return { buffering, setBuffering, markWaiting, markPlaying };
}
