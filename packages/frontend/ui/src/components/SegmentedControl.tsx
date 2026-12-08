import { onCleanup, createMemo, createSignal, createEffect, onSettled, For, Show, type JSX, createTrackedEffect } from '../utils/solidCompat';
import { isDark } from '@xmcore/theme';
/**
 * SegmentedControl — 胶囊滑动分段器
 *
 * 用于平滑切换的一组互斥项（如月度/年度切换），具有平滑的弹簧滑块背景动画。
 */

export interface SegmentedControlOption {
  value: string;
  label: string | JSX.Element;
  badge?: JSX.Element | ((selected: boolean) => JSX.Element) | number | string;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (val: string) => void;
  class?: string;
  size?: 'sm' | 'md' | 'lg';
  /** 造型风格：'pill'（默认全圆椭圆跑道胶囊）或 'rounded'（现代圆角矩形 rounded-xl） */
  shape?: 'pill' | 'rounded';
  fullWidth?: boolean;
  /** 非 fullWidth 时按文案收窄，不测死 min-width（工具栏分段器宜用 sm+dense） */
  dense?: boolean;
  theme?: 'light' | 'dark' | 'auto';
  glass?: boolean;
}

export function SegmentedControl(props: SegmentedControlProps) {
  const isFullWidth = () => props.fullWidth || props.class?.includes('w-full');
  const isRounded = () => props.shape === 'rounded';
  const radiusContainer = () => (isRounded() ? 'rounded-xl' : 'rounded-full');
  const radiusItem = () => (isRounded() ? 'rounded-lg' : 'rounded-full');
  let containerRef!: HTMLDivElement;
  const [sliderStyle, setSliderStyle] = createSignal({});

  const sizeClasses = {
    sm: `p-1 text-xs h-8 ${radiusContainer()}`,
    md: `p-1.5 text-sm h-11 ${radiusContainer()}`,
    lg: `p-2 text-base h-14 ${radiusContainer()}`,
  };

  const optionSizeClasses = {
    sm: `px-3.5 ${radiusItem()}`,
    md: `px-5 ${radiusItem()}`,
    lg: `px-8 ${radiusItem()}`,
  };

  const sliderInsetClasses = {
    sm: `top-1 bottom-1 ${radiusItem()}`,
    md: `top-1.5 bottom-1.5 ${radiusItem()}`,
    lg: `top-2 bottom-2 ${radiusItem()}`,
  };

  const validOptions = createMemo(() => (props.options || []).filter(Boolean));
  const activeIndex = createMemo(() => validOptions().findIndex(o => o && o.value === props.value));

  const updateSlider = () => {
    if (!containerRef) return;
    const index = activeIndex();
    if (index === -1) {
      setSliderStyle({ width: '0px', opacity: 0 });
      return;
    }
    
    // 使用 requestAnimationFrame 确保在浏览器完成当前帧布局后再读取 offset
    requestAnimationFrame(() => {
      const buttons = Array.from(containerRef.querySelectorAll('button'));
      const target = buttons[index];
      if (target && target.offsetWidth > 0) {
        setSliderStyle({
          width: `${target.offsetWidth}px`,
          transform: `translateX(${target.offsetLeft}px)`,
          opacity: 1
        });
      }
    });
  };

  // 监听 activeIndex 变化，在组件顶层响应式上下文运行 Effect
  createTrackedEffect(() => {
    activeIndex();
    updateSlider();
  });

  onSettled(() => {
    // 核心修复：使用 ResizeObserver 监听容器尺寸变化（解决字体加载、窗口缩放、动态渲染导致的对齐丢失）
    if (containerRef) {
      const observer = new ResizeObserver(() => updateSlider());
      observer.observe(containerRef);
      return () => observer.disconnect();
    }
  });

  const isDarkTheme = () => {
    if (props.theme === 'dark') return true;
    if (props.theme === 'light') return false;
    return isDark();
  };

  const isGlass = () => !!props.glass;

  const optionPadClass = () => {
    const size = props.size || 'md'
    if (isFullWidth() && size === 'sm') return `px-1.5 ${radiusItem()}`
    if (isFullWidth() && size === 'md') return `px-2 ${radiusItem()}`
    return optionSizeClasses[size]
  }

  const optionWidthClass = () => {
    if (isFullWidth()) return 'min-w-0 flex-1 px-0 text-[11px] leading-tight'
    if (props.dense || props.size === 'sm') return 'min-w-0 whitespace-nowrap'
    return 'min-w-[110px] whitespace-nowrap'
  }

  return (
    <div 
      class={`relative inline-flex items-center shadow-sm border ${
        isGlass()
          ? 'bg-[rgba(var(--bg-card-rgb,255,255,255),0.18)] backdrop-blur-md border-[color-mix(in_srgb,var(--text-primary)_14%,transparent)]'
          : isDarkTheme()
          ? 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.1)]'
          : 'bg-[var(--bg-elevated)] border-[var(--border)]'
      } ${isFullWidth() ? 'w-full max-w-full min-w-0 flex overflow-hidden' : 'w-fit'} ${sizeClasses[props.size || 'md']} ${props.class || ''}`}
      ref={containerRef!}
    >
      {/* 动态滑块 */}
      <div 
        class={`absolute left-0 transition-all duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] pointer-events-none ${
          isGlass()
            ? 'bg-[var(--brand,#3b82f6)] backdrop-blur-md border border-[color-mix(in_srgb,#ffffff_25%,transparent)] shadow-[0_2px_10px_rgba(0,0,0,0.15)]'
            : 'bg-[var(--brand,var(--product-brand,#3b82f6))] shadow-sm'
        } ${sliderInsetClasses[props.size || 'md']}`}
        style={sliderStyle()}
      />
      
      {/* 选项组 */}
      <For each={validOptions()} keyed={(option: any) => option?.value ?? option?.id ?? option?.key ?? option?.label ?? option}>
        {(rawOption) => {
          const opt = () => (typeof rawOption === 'function' ? (rawOption as any)() : rawOption);
          const isSelected = createMemo(() => props.value === opt()?.value);
          return (
            <button
              type="button"
              class={`relative z-10 flex items-center justify-center gap-1 font-bold transition-colors duration-200 outline-none self-stretch ${optionWidthClass()} ${
                isFullWidth() ? optionPadClass() : optionSizeClasses[props.size || 'md']
              } ${props.size === 'sm' && !isFullWidth() ? 'text-[11px]' : ''} ${
                isSelected()
                  ? 'text-white font-extrabold'
                  : isDarkTheme()
                  ? 'text-[rgba(255,255,255,0.88)] hover:text-white'
                  : isGlass()
                  ? 'text-[var(--text-primary)] opacity-80 hover:opacity-100'
                  : 'text-[var(--text-primary)] opacity-60 hover:opacity-100'
              }`}
              onClick={(e) => {
                e.preventDefault();
                const v = opt()?.value;
                if (v !== undefined) {
                  props.onChange(v);
                  setTimeout(() => updateSlider(), 0);
                  requestAnimationFrame(() => updateSlider());
                }
              }}
            >
              {opt()?.label}
              <Show when={opt()?.badge !== undefined && opt()?.badge !== null}>
                <span class="ml-1">
                  {typeof opt()?.badge === 'function'
                    ? (opt()?.badge as any)(isSelected())
                    : typeof opt()?.badge === 'number' || typeof opt()?.badge === 'string'
                    ? (
                      <span
                        class={`px-1.5 py-0.2 rounded-full text-[10px] font-mono transition-colors ${
                          isSelected()
                            ? 'bg-white text-[var(--brand,#07C160)] font-black shadow-2xs'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {opt()?.badge}
                      </span>
                    )
                    : opt()?.badge}
                </span>
              </Show>
            </button>
          );
        }}
      </For>
    </div>
  );
}
