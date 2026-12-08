import { omit, type JSX } from '../utils/solidCompat';

export interface XMSpotlightBgProps extends JSX.HTMLAttributes<HTMLDivElement> {
  variant?: 'dark' | 'dynamic' | 'light';
}

export const XMSpotlightBg = (props: XMSpotlightBgProps) => {
  const others = omit(props, 'variant', 'class', 'children');

  const variant = () => props.variant ?? 'light';
  const isDark = () => variant() === 'dark';
  const isDynamic = () => variant() === 'dynamic';

  return (
    <div
      class={`relative min-h-full w-full ${
        isDark() ? 'bg-[#0f172a]' : variant() === 'light' ? 'bg-white' : 'bg-[#f8fafc]'
      } overflow-hidden ${props.class || ''}`}
      {...others}
    >
      {/* 极细科技网格线 */}
      <div
        class="absolute inset-0 pointer-events-none"
        style={{
          'background-size': '40px 40px',
          'background-image': isDark()
            ? 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(var(--brand-rgb, 47, 126, 246), 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(var(--brand-rgb, 47, 126, 246), 0.06) 1px, transparent 1px)',
          'mask-image': 'radial-gradient(ellipse 85% 70% at 50% 15%, #000 35%, transparent 100%)',
          '-webkit-mask-image': 'radial-gradient(ellipse 85% 70% at 50% 15%, #000 35%, transparent 100%)',
        }}
      />

      {/* 顶部品牌主题色聚光灯主光晕 */}
      <div
        class="absolute top-[-35%] left-[5%] w-[90%] h-[95%] rounded-full pointer-events-none"
        style={{
          background: isDark()
            ? 'radial-gradient(circle, rgba(var(--brand-rgb, 47, 126, 246), 0.32) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(var(--brand-rgb, 47, 126, 246), 0.18) 0%, transparent 70%)',
        }}
      />

      {/* 右上角次级品牌光晕 */}
      <div
        class="absolute top-[-15%] right-[-10%] w-[65%] h-[85%] rounded-full pointer-events-none"
        style={{
          background: isDynamic()
            ? 'radial-gradient(circle, rgba(var(--brand-rgb, 47, 126, 246), 0.22) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(var(--brand-rgb, 47, 126, 246), 0.12) 0%, transparent 70%)',
        }}
      />

      {/* 实际内容层 */}
      <div class="relative z-10 w-full h-full">
        {props.children}
      </div>
    </div>
  );
};
