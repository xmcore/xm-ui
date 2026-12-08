import { Show } from '../../utils/solidCompat';
import { MusicParticles } from '../MusicParticles';

export interface FirepowerCompanionProps {
  size: number;
  discWidth: number;
  particleColor: string;
  colors?: string[];
  isPlaying: boolean;
}

/**
 * FirepowerCompanion — 一键火力全开伴生流光微粒与 GPU 光环
 * 紧凑小尺寸采用纯 GPU CSS 变换（0% CPU/JS 开销，60 FPS 永不掉帧）
 * 较大尺寸采用轻量级 MusicParticles 伴生环绕
 */
export function FirepowerCompanion(props: FirepowerCompanionProps) {
  const haloSize = () => props.size + 14;

  return (
    <Show
      when={props.size > 64}
      fallback={
        <div
          class="firepower-companion-halo pointer-events-none"
          style={{
            width: `${haloSize()}px`,
            height: `${haloSize()}px`,
            left: `calc(50% - ${haloSize() / 2}px)`,
            top: `calc(50% - ${haloSize() / 2}px)`,
            background: `radial-gradient(circle, transparent 42%, ${props.particleColor}25 68%, transparent 95%)`,
          }}
        >
          <div class="firepower-sparks-orbit">
            <div
              class="spark-dot absolute w-1.5 h-1.5 rounded-full"
              style={{
                top: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#fbbf24',
                'box-shadow': '0 0 6px #f59e0b, 0 0 10px #fbbf24',
              }}
            />
            <div
              class="spark-dot absolute w-1 h-1 rounded-full"
              style={{
                bottom: '1px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#38bdf8',
                'box-shadow': '0 0 6px #0284c7',
              }}
            />
            <div
              class="spark-dot absolute w-1.5 h-1.5 rounded-full"
              style={{
                top: '50%',
                right: '0',
                transform: 'translateY(-50%)',
                background: '#ec4899',
                'box-shadow': '0 0 6px #db2777',
              }}
            />
            <div
              class="spark-dot absolute w-1 h-1 rounded-full"
              style={{
                top: '50%',
                left: '0',
                transform: 'translateY(-50%)',
                background: '#a855f7',
                'box-shadow': '0 0 6px #9333ea',
              }}
            />
          </div>
        </div>
      }
    >
      <MusicParticles
        isPlaying={true}
        beatIntensity={props.isPlaying ? 0.8 : 0.4}
        type="random"
        color={props.particleColor}
        colors={props.colors}
        size={props.discWidth}
        sizeOffset={40}
      />
    </Show>
  );
}
