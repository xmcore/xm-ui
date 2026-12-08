/**
 * MediaRangeCutter — 辅助计算函数与声学仿真波形数据
 */

/** 限制数值在 [min, max] 区间 */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/** 格式化秒数为 mm:ss 或 s.s 形式 */
export function formatDuration(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  return `${secs}.${ms}s`;
}

/** 格式化高精度时间戳 (例如 01:23.4) */
export function formatTimestamp(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${tenths}`;
}

/**
 * 生成拟真立体声波晶柱高度 (20% ~ 95%)
 * 采用多尺度连续声学谐波合成 (宏观乐章起伏 + 节拍律动 + 微动态细节)，保证缩放时波峰绝对锚定且连续平滑
 */
export function generateWaveBars(count = 76): number[] {
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    // 1. 宏观旋律包络 (决定前奏、主歌、高潮副歌的能量山脉)
    const macro = Math.sin(t * Math.PI * 3.4) * 0.32 + Math.cos(t * Math.PI * 5.6) * 0.22 + Math.sin(t * Math.PI * 1.2) * 0.18;
    // 2. 小节律动中频 (模拟节拍重音与鼓点起伏)
    const rhythm = Math.sin(t * Math.PI * 22.0) * 0.15 + Math.cos(t * Math.PI * 44.0) * 0.08;
    // 3. 微动态谐波纹理 (基于连续时间 t 的声波毛刺与质感，在任何采样率下波形绝对稳定不抖动)
    const texture = Math.sin(t * Math.PI * 110.0) * 0.06 + Math.cos(t * Math.PI * 228.0) * 0.04;

    const combined = Math.abs(macro + rhythm + texture) + 0.18;
    return Math.max(20, Math.min(96, Math.floor(combined * 88)));
  });
}

/** 统一手柄拖拽计算函数 */
export function calculateDraggedRange(params: {
  mode: 'start' | 'end' | 'middle';
  deltaSec: number;
  initialStart: number;
  initialDuration: number;
  total: number;
  minDur: number;
  maxDur: number;
}): { start: number; duration: number; end: number } {
  const { mode, deltaSec, initialStart, initialDuration, total, minDur, maxDur } = params;
  if (mode === 'start') {
    const curEnd = initialStart + initialDuration;
    let newStart = clamp(initialStart + deltaSec, 0, curEnd - minDur);
    let newDuration = curEnd - newStart;
    if (newDuration > maxDur) {
      newStart = curEnd - maxDur;
      newDuration = maxDur;
    }
    return {
      start: Number(newStart.toFixed(1)),
      duration: Number(newDuration.toFixed(1)),
      end: Number(curEnd.toFixed(1)),
    };
  } else if (mode === 'end') {
    const curStart = initialStart;
    let newEnd = clamp(curStart + initialDuration + deltaSec, curStart + minDur, total);
    let newDuration = newEnd - curStart;
    if (newDuration > maxDur) {
      newDuration = maxDur;
      newEnd = curStart + maxDur;
    }
    return {
      start: Number(curStart.toFixed(1)),
      duration: Number(newDuration.toFixed(1)),
      end: Number(newEnd.toFixed(1)),
    };
  } else {
    const curDur = initialDuration;
    const maxStart = total - curDur;
    const newStart = clamp(initialStart + deltaSec, 0, maxStart);
    return {
      start: Number(newStart.toFixed(1)),
      duration: Number(curDur.toFixed(1)),
      end: Number((newStart + curDur).toFixed(1)),
    };
  }
}
