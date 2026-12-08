import { onSettled, createEffect, onCleanup } from '../../utils/solidCompat';

export interface SpectrumVisualizerProps {
  isPlaying: boolean;
  color?: string;
  size?: number;
}

function resolveCanvasColor(el: HTMLElement, rawColor?: string): string {
  const c = (rawColor || '').trim();
  if (c && !c.startsWith('var(')) return c;
  if (typeof window !== 'undefined') {
    const brand = getComputedStyle(el).getPropertyValue('--brand').trim();
    if (brand) return brand;
  }
  return '#2f7ef6';
}

export function SpectrumVisualizer(props: SpectrumVisualizerProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let ctx: CanvasRenderingContext2D | null = null;
  let animId: number | null = null;
  let phase = 0;
  let isRunning = false;

  const render = () => {
    if (!isRunning || !canvasRef || !ctx) return;
    const w = canvasRef.width;
    const h = canvasRef.height;
    ctx.clearRect(0, 0, w, h);

    phase += 0.05;
    const centerX = w / 2;
    const centerY = h / 2;
    const radius = Math.min(w, h) * 0.34;
    const barCount = 48;
    const colorHex = resolveCanvasColor(canvasRef, props.color);

    ctx.save();
    ctx.lineCap = 'round';

    ctx.beginPath();
    for (let i = 0; i < barCount; i++) {
      const angle = (i / barCount) * Math.PI * 2;
      const amp = Math.sin(phase + i * 0.3) * 10 + 10;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      ctx.moveTo(centerX + cosA * radius, centerY + sinA * radius);
      ctx.lineTo(centerX + cosA * (radius + amp), centerY + sinA * (radius + amp));
    }
    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.28;
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.globalAlpha = 0.92;
    ctx.stroke();

    ctx.restore();

    animId = requestAnimationFrame(render);
  };

  const syncPlayback = (playing: boolean) => {
    if (!canvasRef || !ctx) return;
    if (playing) {
      if (!isRunning) {
        isRunning = true;
        animId = requestAnimationFrame(render);
      }
    } else {
      isRunning = false;
      if (animId) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      ctx.clearRect(0, 0, canvasRef.width, canvasRef.height);
    }
  };

  onSettled(() => {
    if (!canvasRef) return;
    ctx = canvasRef.getContext('2d');
    if (!ctx) return;
    syncPlayback(Boolean(props.isPlaying));
  });

  createEffect(
    () => Boolean(props.isPlaying),
    (playing) => {
      syncPlayback(playing);
    },
  );

  onCleanup(() => {
    isRunning = false;
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
  });

  return (
    <canvas
      ref={canvasRef}
      width={props.size || 340}
      height={props.size || 340}
      class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
    />
  );
}

export default SpectrumVisualizer;
