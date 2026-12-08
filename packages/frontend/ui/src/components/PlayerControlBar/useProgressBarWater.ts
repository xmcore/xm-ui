/**
 * useProgressBarWater.ts — 进度条水面与波浪偏移状态管理器 (0 CPU 消耗)
 * 遵循 page-modular.md 单文件 300 行死锁红线。
 */
import { createSignal } from '../../utils/solidCompat';

export function useProgressBarWater() {
  const [waterOffset] = createSignal<number>(0);

  return {
    waterOffset,
  };
}
