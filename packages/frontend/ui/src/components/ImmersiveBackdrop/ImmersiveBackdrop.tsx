/**
 * ImmersiveBackdrop.tsx — 全景沉浸式全局背景渲染中枢
 * 对齐影视(xm-cinehub)与音乐(某内部产品)全景沉浸架构规范：
 * 1. 彻底打破侧边栏与内容区的视觉割裂，背景横贯全窗铺满
 * 2. 双槽位无缝交叉淡入淡出（0.8s 丝滑渐变，零闪烁）
 * 3. 动态光影遮罩与滤镜（支持电影感渐变、模糊、亮度与饱和度调节）
 */
import { createSignal, createEffect, Show, JSX } from '../../utils/solidCompat';
import {
  currentBackdrop,
  backdropHeight,
  backdropBlur,
  backdropBrightness,
  backdropSaturate,
  backdropMode,
  backdropOverlay,
  type ImmersiveBackdropConfig,
} from './backdropStore';
import './ImmersiveBackdrop.css';

export interface ImmersiveBackdropProps extends ImmersiveBackdropConfig {
  /** 背景图片 URL 或响应式获取函数 */
  url?: string | null | (() => string | null | undefined);
  /** 显隐控制，默认 true */
  visible?: boolean | (() => boolean);
  /** 当无背景图时的兜底插槽（例如音乐无封面时的径向微光底座） */
  fallback?: JSX.Element;
  children?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
}

export function ImmersiveBackdrop(props: ImmersiveBackdropProps) {
  // 计算当前有效的背景 URL（优先使用组件受控 prop，未传则读取全局 store）
  const resolveUrlProp = () => {
    if (typeof props.url === 'function') {
      return (props.url as any)() || '';
    }
    return props.url;
  };

  const effectiveUrl = () => {
    const propVal = resolveUrlProp();
    if (propVal !== undefined && propVal !== '') {
      return propVal;
    }
    return currentBackdrop() || '';
  };

  const resolveVisibleProp = () => {
    if (typeof props.visible === 'function') {
      return props.visible();
    }
    return props.visible ?? true;
  };

  const [slotA, setSlotA] = createSignal<string>(effectiveUrl() || '');
  const [slotB, setSlotB] = createSignal<string>('');
  const [activeSlot, setActiveSlot] = createSignal<'A' | 'B'>('A');

  const effectiveMode = () => props.mode ?? backdropMode() ?? 'banner';
  const effectiveHeight = () => {
    if (effectiveMode() === 'fullscreen') return '100%';
    return props.height ?? backdropHeight();
  };
  const effectiveBlur = () => props.blur ?? backdropBlur() ?? 0;
  const effectiveBrightness = () => props.brightness ?? backdropBrightness() ?? 1;
  const effectiveSaturate = () => props.saturate ?? backdropSaturate() ?? 1;
  const effectiveOverlay = () => props.overlay ?? backdropOverlay() ?? 'cinematic';
  const effectiveVisible = () => resolveVisibleProp();

  // 双槽位交叉淡入淡出机制（Solid 2.0 两阶段 Effect，避免同一跟踪域读写死循环）
  createEffect(
    () => ({ nextUrl: effectiveUrl() || '', visible: effectiveVisible() }),
    ({ nextUrl, visible }) => {
      if (!nextUrl || !visible) {
        setSlotA('');
        setSlotB('');
        return;
      }

      const curSlot = activeSlot();
      if (curSlot === 'A') {
        if (slotA() === nextUrl) return;
        setSlotB(nextUrl);
        setActiveSlot('B');
      } else {
        if (slotB() === nextUrl) return;
        setSlotA(nextUrl);
        setActiveSlot('A');
      }
    }
  );

  const filterStyle = () => {
    const filters: string[] = [];
    const b = effectiveBlur();
    const br = effectiveBrightness();
    const s = effectiveSaturate();
    if (b > 0) filters.push(`blur(${b}px)`);
    if (br !== 1) filters.push(`brightness(${br})`);
    if (s !== 1) filters.push(`saturate(${s})`);
    return filters.length > 0 ? filters.join(' ') : 'none';
  };

  return (
    <div
      class={`xm-immersive-backdrop ${
        effectiveMode() === 'fullscreen' ? 'xm-immersive-backdrop-fullscreen' : ''
      } ${props.class || ''}`}
      style={{
        height: effectiveHeight(),
        ...(props.style || {}),
      }}
      aria-hidden="true"
    >
      {/* 槽位 A：支持 img + no-referrer，彻底终结第三方 CDN 防盗链 403 */}
      <div
        class={`xm-immersive-backdrop-layer ${
          activeSlot() === 'A' && slotA() && effectiveVisible()
            ? 'xm-immersive-backdrop-visible'
            : ''
        }`}
        style={{
          filter: filterStyle(),
        }}
      >
        <Show when={slotA()}>
          <img
            src={slotA()}
            alt=""
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            class="w-full h-full object-cover object-center pointer-events-none select-none"
          />
        </Show>
      </div>

      {/* 槽位 B：支持 img + no-referrer，彻底终结第三方 CDN 防盗链 403 */}
      <div
        class={`xm-immersive-backdrop-layer ${
          activeSlot() === 'B' && slotB() && effectiveVisible()
            ? 'xm-immersive-backdrop-visible'
            : ''
        }`}
        style={{
          filter: filterStyle(),
        }}
      >
        <Show when={slotB()}>
          <img
            src={slotB()}
            alt=""
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            class="w-full h-full object-cover object-center pointer-events-none select-none"
          />
        </Show>
      </div>

      {/* 光影遮罩 */}
      <Show when={effectiveOverlay() === 'cinematic'}>
        <div class="xm-immersive-backdrop-overlay-cinematic" />
      </Show>
      <Show when={effectiveOverlay() === 'dim'}>
        <div class="xm-immersive-backdrop-overlay-dim" />
      </Show>

      {/* 无封面或无背景时的兜底渲染插槽 */}
      <Show when={!effectiveUrl() && effectiveVisible()}>
        {props.fallback}
      </Show>

      {props.children}
    </div>
  );
}
