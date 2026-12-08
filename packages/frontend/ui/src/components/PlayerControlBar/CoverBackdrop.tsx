import { Show } from '../../utils/solidCompat';

export interface CoverBackdropProps {
  show?: boolean;
  coverUrl?: string;
}

export function CoverBackdrop(props: CoverBackdropProps) {
  return (
    <Show when={props.show && props.coverUrl}>
      <div class="absolute inset-0 pointer-events-none overflow-hidden z-0 w-full h-full rounded-[inherit]">
        <div
          class="absolute pointer-events-none transition-all duration-700"
          style={{
            top: '-28px',
            left: '-28px',
            right: '-28px',
            bottom: '-28px',
            width: 'calc(100% + 56px)',
            height: 'calc(100% + 56px)',
            'background-image': `url("${props.coverUrl}")`,
            'background-size': 'cover',
            'background-position': 'center',
            filter: 'blur(20px) brightness(0.65) saturate(1.4)',
            transform: 'scale(1.08)',
            transition: 'background-image 0.7s ease, opacity 0.5s ease',
          }}
        />
        <div
          class="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.65) 0%, rgba(10, 15, 28, 0.78) 100%)',
            'border-radius': 'inherit',
          }}
        />
      </div>
    </Show>
  );
}
