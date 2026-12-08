import { Show } from '../utils/solidCompat';
import type { XmHubVipTier } from './xmHubTypes';

export interface HubCardCoverProps {
  icon?: string;
  vipTier?: XmHubVipTier;
  path?: string;
  id?: string;
}

interface WatermarkTheme {
  colorClass: string;
  glowRgba: string;
}

const TIER_WATERMARK_THEMES: Record<XmHubVipTier, WatermarkTheme> = {
  flagship: {
    colorClass: 'text-[rgba(245,158,11,0.42)] dark:text-[rgba(251,191,36,0.48)] group-hover:text-[rgba(245,158,11,0.78)] dark:group-hover:text-[rgba(251,191,36,0.85)]',
    glowRgba: 'rgba(245,158,11,0.32)',
  },
  pro: {
    colorClass: 'text-[rgba(var(--brand-rgb),0.38)] dark:text-[rgba(var(--brand-rgb),0.44)] group-hover:text-[rgba(var(--brand-rgb),0.75)] dark:group-hover:text-[rgba(var(--brand-rgb),0.82)]',
    glowRgba: 'rgba(var(--brand-rgb),0.28)',
  },
  addon: {
    colorClass: 'text-[rgba(6,182,212,0.42)] dark:text-[rgba(34,211,238,0.48)] group-hover:text-[rgba(6,182,212,0.78)] dark:group-hover:text-[rgba(34,211,238,0.85)]',
    glowRgba: 'rgba(6,182,212,0.32)',
  },
  basic: {
    colorClass: 'text-[rgba(100,116,139,0.35)] dark:text-[rgba(148,163,184,0.42)] group-hover:text-[rgba(51,65,85,0.7)] dark:group-hover:text-[rgba(226,232,240,0.76)]',
    glowRgba: 'rgba(148,163,184,0.24)',
  },
};

const DEFAULT_THEME = TIER_WATERMARK_THEMES.basic;

/**
 * 🌟 卡片专属矢量图标图腾背景 (跨端统一物理级毛玻璃方案)
 * 特性：
 * 1. 动态复用卡片本身标题图标，每张卡片具备独一无二的专属视觉 DNA；
 * 2. 采用容器级高斯柔化 (Container Gaussian Diffusion)，彻底解决直接在 UnoCSS -webkit-mask
 *    图标上叠加 filter:blur 导致的 macOS WebKit / Safari 深黑脏色方块合成器 Bug；
 * 3. 严格遵循大厂单层采样原则，消除多重嵌套 backdrop-filter 冲突，
 *    在 Windows、macOS (WebKit)、iOS、Android、Web 全平台统一还原隐隐约约的通透磨砂质感；
 * 4. 悬停 Hover 时在右下角触发灵动微晃动（hubCoverWiggle）与微点亮反馈。
 */
export function HubCardCover(props: HubCardCoverProps) {
  // 纯派生函数：每张 Hub 卡少建 2 个 memo，降低 /automation 进出时的图规模
  const theme = () => (props.vipTier && TIER_WATERMARK_THEMES[props.vipTier]) || DEFAULT_THEME;
  const iconClass = () => props.icon || 'i-carbon-application';

  return (
    <div class="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl select-none z-0">
      <style>{`
        @keyframes hubCoverWiggle {
          0% { transform: rotate(-10deg) scale(0.96) translate(0, 0); }
          22% { transform: rotate(-16deg) scale(1.05) translate(-2px, -3px); }
          45% { transform: rotate(-6deg) scale(1.07) translate(3px, -5px); }
          68% { transform: rotate(-13deg) scale(1.03) translate(-1px, -2px); }
          85% { transform: rotate(-8deg) scale(1.01) translate(1px, -1px); }
          100% { transform: rotate(-10deg) scale(1.05) translate(0, -2px); }
        }
        .group:hover .hub-watermark-wiggle {
          animation: hubCoverWiggle 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }
      `}</style>

      {/* 🌟 1. 动态专属主色径向漫反射光晕 */}
      <div
        class="absolute -right-4 -bottom-4 w-44 h-44 rounded-full blur-2xl transition-opacity duration-500 opacity-65 group-hover:opacity-100 pointer-events-none"
        style={{
          background: `radial-gradient(circle, ${theme().glowRgba} 0%, transparent 70%)`,
        }}
      />

      {/* 🌟 2. 专属超大矢量图腾（带安全高斯柔光，Hover 时晃动放大点亮） */}
      <div
        class="hub-watermark-wiggle absolute transition-all duration-300 ease-out pointer-events-none flex items-center justify-center
          right-1 bottom-0 w-28 h-28
          rotate-[-10deg] scale-95 group-hover:scale-105"
        style={{
          'transform-origin': 'bottom right',
        }}
      >
        {/* 
          ⚠️ 关键架构：大厂标准容器级高斯漫散 (Container Gaussian Diffusion)
          绝不在 UnoCSS 的 -webkit-mask 元素本体上加 filter: blur，而是在外层无 mask 包装容器施加平滑高斯柔化。
          在 macOS WebKit / Safari 下完全杜绝黑色脏方块，在 Windows / Android / Web 下完美呈现梦幻毛玻璃质感！
        */}
        <div
          class="flex items-center justify-center transition-all duration-300"
          style={{
            filter: 'blur(3px)',
            '-webkit-filter': 'blur(3px)',
          }}
        >
          <span
            class={`inline-block transition-all duration-300 ${iconClass()} ${theme().colorClass}`}
            style={{
              'font-size': '92px',
              width: '92px',
              height: '92px',
            }}
          />
        </div>
      </div>

      {/* 🌟 3. 晶莹微光物理磨砂折射层 (Specular Frosted Sheen) */}
      <div
        class="absolute inset-0 pointer-events-none rounded-2xl transition-opacity duration-300"
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 50%, rgba(255, 255, 255, 0.1) 100%)',
          'box-shadow': 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.35)',
        }}
      />
    </div>
  );
}

export default HubCardCover;
