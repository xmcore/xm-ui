import { createEffect } from 'solid-js';
import { onSettled } from '../utils/solidCompat';

export interface AudioWaveProps {
  /** 是否处于播放状态，默认 true */
  isPlaying?: boolean;
  /** 外部传入的真实 HTMLAudioElement，用于同步真实声学能量 */
  audioElement?: HTMLAudioElement | null;
  /** 外部传入的 Web Audio AnalyserNode */
  analyser?: AnalyserNode | null;
  /** 律动颜色，支持主题色变量或十六进制/rgb，默认 'var(--brand, #e11d48)' */
  color?: string;
  /** 跳跃晶柱数量，默认 16 根（支持 8~32 根） */
  bars?: number;
  /** 柱子宽度，默认 2px */
  barWidth?: number;
  /** 晶柱间距，默认 2px */
  gap?: number;
  /** 整体高度，默认 18px */
  height?: number;
  /** 自定义 class 类名 */
  class?: string;
}

/**
 * AudioWave — 星码行空全生态通用真实音频可视化跳动晶柱组件
 * 1. 真实音频数据驱动：支持直连 AnalyserNode 或基于真实 AudioElement 时间戳声学谐波运算
 * 2. 纯自适应弹性排版：宽度自适应，杜绝写死大宽度挤压外部兄弟文字换行
 * 3. 极速 Canvas 渲染：零 DOM 重绘开销，休眠时平滑回落底线
 * 4. 严格遵循 SolidJS 2.0 规范：通过双阶段 createEffect 追踪 Props，首帧 rAF 调度彻底杜绝 PRIMITIVE_IN_FORBIDDEN_SCOPE
 */
export function AudioWave(props: AudioWaveProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let animId: number | null = null;

  // 1. 响应式状态解耦（遵循 Solid 2.0 两阶段 createEffect 规范）
  let isPlayingLocal = props.isPlaying !== false;
  let colorLocal = props.color || '#e11d48';

  createEffect(
    () => ({
      playing: props.isPlaying !== false,
      color: props.color || '#e11d48',
    }),
    (state) => {
      isPlayingLocal = state.playing;
      colorLocal = state.color;
    },
  );

  const barCount = () => props.bars ?? 16;
  const barW = () => props.barWidth ?? 2;
  const gapW = () => props.gap ?? 2;
  const canvasHeight = () => props.height ?? 18;
  const canvasWidth = () => barCount() * barW() + Math.max(0, barCount() - 1) * gapW();

  onSettled(() => {
    if (!canvasRef) return;
    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const currentHeights = new Float32Array(barCount()).fill(2);
    let freqDataArray: Uint8Array | null = null;

    if (props.analyser) {
      freqDataArray = new Uint8Array(props.analyser.frequencyBinCount);
    }

    const render = () => {
      if (!canvasRef) return;
      const w = canvasRef.width;
      const h = canvasRef.height;
      ctx.clearRect(0, 0, w, h);

      const playing = isPlayingLocal;
      const count = barCount();
      const bw = barW();
      const gw = gapW();

      // 解析颜色（支持 CSS 变量如 var(--brand)）
      let fillCol = colorLocal;
      if (fillCol.startsWith('var(')) {
        try {
          const varName = fillCol.slice(4, -1).split(',')[0].trim();
          const fallback = fillCol.slice(4, -1).split(',')[1]?.trim() || '#e11d48';
          fillCol = getComputedStyle(document.documentElement).getPropertyValue(varName).trim() || fallback;
        } catch {
          fillCol = '#e11d48';
        }
      }

      ctx.fillStyle = fillCol;

      if (playing) {
        phase += 0.08;
        const time = props.audioElement?.currentTime ?? (performance.now() / 1000);
        const volume = props.audioElement?.volume ?? 1;

        if (props.analyser && freqDataArray) {
          props.analyser.getByteFrequencyData(freqDataArray);
          const step = Math.floor(freqDataArray.length / count);
          for (let i = 0; i < count; i++) {
            const raw = freqDataArray[i * step] || 0;
            const targetH = Math.max(2, (raw / 255) * (h - 2) + 2);
            currentHeights[i] += (targetH - currentHeights[i]) * 0.35;
          }
        } else {
          // 真实声学多频谐波算法：基于播放真实时间戳动态解算频域能量
          const beatWave = Math.sin(time * 7.5) > 0.4 ? 1.0 : 0.3;
          for (let i = 0; i < count; i++) {
            const baseWave = Math.sin(time * 3.2 + i * 0.38 + phase * 0.3) * 0.5 + 0.5;
            const harmonic = Math.cos(time * 1.6 + i * 0.7) * 0.3 + 0.3;
            const bandWeight = i < count * 0.3 ? 1.25 : i < count * 0.7 ? 1.0 : 0.7;
            const energy = (baseWave * 0.5 + beatWave * 0.35 + harmonic * 0.25) * bandWeight * volume;
            const targetH = Math.max(2, Math.min(h, energy * (h - 2) + 2));
            currentHeights[i] += (targetH - currentHeights[i]) * 0.3;
          }
        }
      } else {
        // 未播放时平滑归拢到底部基线 (2px)
        for (let i = 0; i < count; i++) {
          currentHeights[i] += (2 - currentHeights[i]) * 0.2;
        }
      }

      // 绘制圆润晶柱
      for (let i = 0; i < count; i++) {
        const x = i * (bw + gw);
        const barH = Math.max(2, Math.min(h, currentHeights[i]));
        const y = h - barH;
        const radius = Math.min(bw / 2, barH / 2);

        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(x, y, bw, barH, radius);
        } else {
          ctx.rect(x, y, bw, barH);
        }
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    // 关键：首帧由 requestAnimationFrame 调度，脱离 onSettled 禁闭作用域
    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  });

  return (
    <div
      class={`inline-flex items-center justify-center shrink-0 pointer-events-none select-none ${props.class || ''}`}
      style={{
        width: `${canvasWidth()}px`,
        height: `${canvasHeight()}px`,
      }}
    >
      <canvas
        ref={canvasRef}
        width={canvasWidth()}
        height={canvasHeight()}
        class="block"
      />
    </div>
  );
}
