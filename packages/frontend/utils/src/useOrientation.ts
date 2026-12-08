/**
 * useOrientation.ts — 全生态统一屏幕方向与 360° 全向自适应原语
 * 遵循 docs/standards/mobile-adaptation.md 规范与 Solid 2.0 响应式契约
 */
import { createSignal } from 'solid-js';

export type ScreenOrientationType =
  | 'portrait-primary'
  | 'portrait-secondary'
  | 'landscape-primary'
  | 'landscape-secondary';

export interface ScreenOrientationState {
  angle: number;
  type: ScreenOrientationType;
  isPortrait: boolean;
  isLandscape: boolean;
  isReversePortrait: boolean; // 180° 倒立竖屏
  isReverseLandscape: boolean; // 270° 反向横屏
}

function getInitialOrientation(): ScreenOrientationState {
  if (typeof window === 'undefined') {
    return {
      angle: 0,
      type: 'portrait-primary',
      isPortrait: true,
      isLandscape: false,
      isReversePortrait: false,
      isReverseLandscape: false,
    };
  }

  const screenOrientation = window.screen?.orientation;
  let angle = 0;
  let type: ScreenOrientationType = 'portrait-primary';

  if (screenOrientation) {
    angle = screenOrientation.angle || 0;
    type = (screenOrientation.type as ScreenOrientationType) || 'portrait-primary';
  } else if (typeof window.orientation === 'number') {
    angle = window.orientation;
  }

  // 判定是否横屏
  const isLandscape =
    type.includes('landscape') ||
    Math.abs(angle) === 90 ||
    angle === 270 ||
    window.innerWidth > window.innerHeight;

  const isPortrait = !isLandscape;
  const isReversePortrait = isPortrait && (angle === 180 || type === 'portrait-secondary');
  const isReverseLandscape = isLandscape && (angle === 270 || angle === -90 || type === 'landscape-secondary');

  return {
    angle,
    type,
    isPortrait,
    isLandscape,
    isReversePortrait,
    isReverseLandscape,
  };
}

const [globalOrientation, setGlobalOrientation] = createSignal<ScreenOrientationState>(
  getInitialOrientation()
);

if (typeof window !== 'undefined') {
  const updateOrientation = () => {
    const newState = getInitialOrientation();
    const curr = globalOrientation();
    if (curr.angle !== newState.angle || curr.type !== newState.type || curr.isLandscape !== newState.isLandscape) {
      setGlobalOrientation(newState);
    }
  };

  // 1. 标准 Screen Orientation API
  if (window.screen?.orientation?.addEventListener) {
    window.screen.orientation.addEventListener('change', updateOrientation, { passive: true });
  }

  // 2. 传统 orientationchange 事件
  window.addEventListener('orientationchange', updateOrientation, { passive: true });

  // 3. 窗口 resize 兜底（处理某些 Web 容器旋转时不触发 orientationchange）
  window.addEventListener('resize', updateOrientation, { passive: true });
}

/**
 * 全生态统一屏幕方向响应式原语
 */
export function useScreenOrientation() {
  return globalOrientation;
}
