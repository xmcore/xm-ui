/**
 * HeartTrafficLights — 爱心红绿灯窗口控制组件
 * 将经典 macOS 三色红绿灯（关闭/最小化/最大化）重塑为立体爱心形态，
 * 支持拟物高光、纯净扁平、线框描边三种质感，内置错峰心跳律动、失焦灰阶态、
 * 悬停微符号显影与点击冲击波纹反馈。
 * 遵循 SolidJS 2.0 规范与单文件 ≤ 300 行死锁红线。
 */
import { createSignal, onCleanup, For, Show } from 'solid-js';

export type HeartTrafficVariant = 'glossy' | 'flat' | 'outline';
export type HeartTrafficSize = 'xs' | 'sm' | 'md' | 'lg';
export type HeartTrafficAction = 'close' | 'minimize' | 'maximize';

export interface HeartTrafficLightsProps {
  /** 视觉质感：glossy（立体高光）| flat（纯净扁平）| outline（线框描边） */
  variant?: HeartTrafficVariant;
  /** 尺寸，默认 sm */
  size?: HeartTrafficSize;
  /** 是否开启心律呼吸微动效 */
  pulse?: boolean;
  /** 是否处于窗口失焦态（失焦呈浅灰，悬停自动恢复三色） */
  inactive?: boolean;
  /** 是否禁用交互 */
  disabled?: boolean;
  /** 间距（px），默认按 size 自适应 */
  gap?: number;
  /** 关闭红心点击回调 */
  onClose?: (e: MouseEvent) => void;
  /** 最小化黄心点击回调 */
  onMinimize?: (e: MouseEvent) => void;
  /** 最大化绿心点击回调 */
  onMaximize?: (e: MouseEvent) => void;
  /** 任意灯点击回调 */
  onAction?: (action: HeartTrafficAction, e: MouseEvent) => void;
  /** 自定义类名 */
  class?: string;
}

interface LightItem {
  key: HeartTrafficAction;
  label: string;
  color: string;
  borderColor: string;
  glowColor: string;
  delay: string;
}

const LIGHT_ITEMS: ReadonlyArray<LightItem> = [
  {
    key: 'close',
    label: '关闭',
    color: '#ff5f57',
    borderColor: '#e0443e',
    glowColor: 'rgba(255, 95, 87, 0.45)',
    delay: '0s',
  },
  {
    key: 'minimize',
    label: '最小化',
    color: '#febc2e',
    borderColor: '#d89e24',
    glowColor: 'rgba(254, 188, 46, 0.45)',
    delay: '0.18s',
  },
  {
    key: 'maximize',
    label: '最大化',
    color: '#28c840',
    borderColor: '#1aab29',
    glowColor: 'rgba(40, 200, 64, 0.45)',
    delay: '0.36s',
  },
];

const HEART_PATH =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

export function HeartTrafficLights(props: HeartTrafficLightsProps) {
  const [groupHovered, setGroupHovered] = createSignal(false);
  const [rippleKey, setRippleKey] = createSignal<HeartTrafficAction | null>(null);
  let rippleTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (rippleTimer !== undefined) clearTimeout(rippleTimer);
  });

  const pxSize = () => {
    switch (props.size ?? 'sm') {
      case 'xs':
        return 13;
      case 'sm':
        return 16;
      case 'md':
        return 20;
      case 'lg':
        return 24;
    }
  };

  const gapPx = () => {
    if (props.gap !== undefined) return props.gap;
    switch (props.size ?? 'sm') {
      case 'xs':
        return 6;
      case 'sm':
        return 8;
      case 'md':
        return 10;
      case 'lg':
        return 12;
    }
  };

  const handleLightClick = (item: LightItem, e: MouseEvent) => {
    if (props.disabled) return;
    e.stopPropagation();
    setRippleKey(item.key);
    if (rippleTimer !== undefined) clearTimeout(rippleTimer);
    rippleTimer = setTimeout(() => setRippleKey(null), 460);

    props.onAction?.(item.key, e);
    if (item.key === 'close') props.onClose?.(e);
    else if (item.key === 'minimize') props.onMinimize?.(e);
    else props.onMaximize?.(e);
  };

  const renderGlyph = (action: HeartTrafficAction) => {
    if (action === 'close') {
      return (
        <path
          d="M9.4 9.4l5.2 5.2M14.6 9.4l-5.2 5.2"
          stroke="currentColor"
          stroke-width="2.1"
          stroke-linecap="round"
        />
      );
    }
    if (action === 'minimize') {
      return (
        <path
          d="M8.5 11.5h7"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
        />
      );
    }
    return (
      <path
        d="M12 8.2v6.6M8.7 11.5h6.6"
        stroke="currentColor"
        stroke-width="2.1"
        stroke-linecap="round"
      />
    );
  };

  return (
    <div
      role="group"
      aria-label="窗口控制按钮"
      onMouseEnter={() => setGroupHovered(true)}
      onMouseLeave={() => setGroupHovered(false)}
      class={[
        'xm-heart-traffic inline-flex items-center select-none',
        { 'opacity-50 pointer-events-none': props.disabled },
        props.class || '',
      ]}
      style={{ gap: `${gapPx()}px` }}
    >
      <style>{`
        @keyframes xm-heart-traffic-pulse {
          0%, 100% { transform: scale(1); }
          25% { transform: scale(1.13); }
          45% { transform: scale(0.96); }
          65% { transform: scale(1.06); }
        }
        @keyframes xm-heart-ripple {
          0% { transform: scale(0.9); opacity: 0.85; }
          100% { transform: scale(1.75); opacity: 0; }
        }
        .xm-heart-item-pulse {
          animation: xm-heart-traffic-pulse 2.2s ease-in-out infinite;
        }
        .xm-heart-btn:hover {
          transform: translateY(-1px) scale(1.14);
        }
        .xm-heart-btn:active {
          transform: scale(0.88);
        }
        .xm-heart-ripple-ring {
          animation: xm-heart-ripple 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <For keyed={false} each={LIGHT_ITEMS}>
        {(item) => {
          const isMuted = () => Boolean(props.inactive && !groupHovered());
          const variant = () => props.variant ?? 'glossy';
          const fill = () => {
            if (isMuted()) return variant() === 'outline' ? 'transparent' : '#d1d5db';
            if (variant() === 'outline') return groupHovered() ? item().color : 'transparent';
            return item().color;
          };
          const stroke = () => {
            if (isMuted()) return '#9ca3af';
            return variant() === 'outline' ? item().color : item().borderColor;
          };
          const glyphColor = () => {
            if (variant() === 'outline' && !groupHovered()) return item().color;
            return 'rgba(69, 10, 10, 0.78)';
          };

          return (
            <button
              type="button"
              aria-label={item().label}
              title={item().label}
              disabled={props.disabled}
              onClick={(e) => handleLightClick(item(), e)}
              class={[
                'xm-heart-btn relative inline-flex items-center justify-center p-0 border-0 bg-transparent cursor-pointer transition-transform duration-200 focus:outline-none',
                { 'xm-heart-item-pulse': Boolean(props.pulse && !isMuted()) },
              ]}
              style={{
                width: `${pxSize()}px`,
                height: `${pxSize()}px`,
                'animation-delay': props.pulse ? item().delay : undefined,
                filter:
                  !isMuted() && groupHovered()
                    ? `drop-shadow(0 2px 6px ${item().glowColor})`
                    : undefined,
              }}
            >
              <Show when={rippleKey() === item().key}>
                <svg
                  class="xm-heart-ripple-ring absolute inset-0 w-full h-full pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path d={HEART_PATH} stroke={item().color} stroke-width="2" />
                </svg>
              </Show>

              <svg
                class="w-full h-full overflow-visible transition-all duration-200"
                viewBox="0 0 24 24"
              >
                <path
                  d={HEART_PATH}
                  fill={fill()}
                  stroke={stroke()}
                  stroke-width={variant() === 'outline' ? '2' : '1.1'}
                />
                <Show when={variant() === 'glossy' && !isMuted()}>
                  <ellipse
                    cx="8.2"
                    cy="7.6"
                    rx="2.1"
                    ry="1.15"
                    transform="rotate(-25 8.2 7.6)"
                    fill="rgba(255,255,255,0.52)"
                  />
                </Show>
                <Show when={groupHovered() && !props.disabled}>
                  <g style={{ color: glyphColor() }}>{renderGlyph(item().key)}</g>
                </Show>
              </svg>
            </button>
          );
        }}
      </For>
    </div>
  );
}

export default HeartTrafficLights;
