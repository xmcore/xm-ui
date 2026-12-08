import { Show, type JSX } from '../../utils/solidCompat';
import { halfPlaneToCssPolygon, type HalfKeep } from './diagonalClipGeometry';
import { normalizeStyleKeys } from './styleKeys';

export interface DiagonalTextHalfProps {
  text: string;
  /** tl：只露左上三角 | br：只露右下三角 */
  keep: HalfKeep;
  /** 切口倾角（度）。正方形容器用默认 45°，切口正好穿过右上角与左下角 */
  angle?: number;
  /** 切口退让量（占边长百分比，默认 0 严丝合缝；1~2 可留出发丝白缝） */
  gap?: number;
  /**
   * @deprecated 早期「实色块遮罩」方案的背景色参数。现改为 clip-path 半平面裁剪，
   * 不再依赖背景色，此值仅为兼容旧调用保留，不产生任何渲染效果。
   */
  maskColor?: string;
  class?: string;
  textClass?: string;
  /** 裁剪前整字平移（占容器边长 %），用于斜切徽标里黑/白沿中缝略错开 */
  shiftX?: number;
  shiftY?: number;
  /** 作用于内层字形（字号、字重等）；驼峰与短横线键名均可，内部统一归一化 */
  textStyle?: JSX.CSSProperties;
  /** 白字黑边：底层描边 + 顶层白色填充（浅底上仍可见） */
  outlined?: boolean;
  /** 描边色，仅 `outlined` 时生效 */
  outlineColor?: string;
  /** 描边总宽（px，默认 2；字形外侧可见约一半），仅 `outlined` 时生效 */
  outlineWidth?: number;
}

/**
 * 斜对角半字：把整字按 45° 半平面裁掉不需要的一半。
 *
 * - 用 `clip-path: polygon()` 做真·半平面裁剪，不依赖实色遮罩，深色底 / 换肤同样正确；
 * - 根节点自带 `absolute inset-0` 铺满父容器，调用方只需把两层叠在同一 relative 盒子里，
 *   不会再出现「内部强制 relative 覆盖调用方 absolute 导致两字上下堆叠」的错位。
 */
export function DiagonalTextHalf(props: DiagonalTextHalfProps) {
  const clipStyle = (): JSX.CSSProperties => ({
    'clip-path': halfPlaneToCssPolygon(props.keep, props.angle ?? 45, props.gap ?? 0),
  });

  /** 一律输出短横线键：Solid 2.0 的 style 对象走 setProperty，驼峰键会被静默丢弃 */
  const innerStyle = (): JSX.CSSProperties => {
    const base = normalizeStyleKeys(props.textStyle as Record<string, unknown> | undefined);
    const sx = props.shiftX ?? 0;
    const sy = props.shiftY ?? 0;
    if (sx !== 0 || sy !== 0) {
      base.transform = `translate(${sx}%, ${sy}%)`;
    }
    return base as JSX.CSSProperties;
  };

  /** 底层：只画描边（描边以字形轮廓为中线，内侧一半稍后被顶层白字盖住） */
  const strokeLayerStyle = (): JSX.CSSProperties => ({
    color: 'transparent',
    '-webkit-text-fill-color': 'transparent',
    '-webkit-text-stroke-width': `${props.outlineWidth ?? 2}px`,
    '-webkit-text-stroke-color': props.outlineColor ?? 'var(--text-primary, #111827)',
  });

  /** 顶层：纯白填充，不带描边 */
  const fillLayerStyle = (): JSX.CSSProperties => ({
    color: '#ffffff',
    '-webkit-text-fill-color': '#ffffff',
    '-webkit-text-stroke-width': '0',
  });

  return (
    <span
      aria-hidden="true"
      class={`pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden leading-none ${props.class || ''}`}
      style={clipStyle()}
    >
      <Show
        when={props.outlined}
        fallback={
          <span class={props.textClass} style={innerStyle()}>
            {props.text}
          </span>
        }
      >
        <span class={`relative inline-flex items-center justify-center leading-none ${props.textClass || ''}`} style={innerStyle()}>
          <span style={strokeLayerStyle()}>{props.text}</span>
          <span class="absolute inset-0 flex items-center justify-center" style={fillLayerStyle()}>
            {props.text}
          </span>
        </span>
      </Show>
    </span>
  );
}
