/**
 * preset/uno.config.ts —— @xmcore/ui 官方 UnoCSS 预设（随包分发）
 *
 * 为什么需要它：
 *   @xmcore/ui 的所有组件使用 UnoCSS 原子类书写样式。外部用户只装
 *   `@xmcore/ui` 而不配置 UnoCSS 时，组件会渲染成**无样式裸 DOM**。
 *   这就是 @xmcore/ui@1.0.2 的第二个可用性缺口 —— README 声称
 *   "零运行时样式"，却从未告诉用户必须自备 UnoCSS 配置。
 *
 * 本预设让外部用户一行接入：
 *
 *   // uno.config.ts
 *   import presetXmUi from '@xmcore/ui/preset'
 *   import { defineConfig } from 'unocss'
 *   export default defineConfig({ presets: [presetXmUi()] })
 *
 * 设计取舍：
 *   - 不引入 presetAttributify：生态铁律要求显式 class 写法，
 *     且属性化写法会把 `title="..."` 等业务属性误捕为样式。
 *   - 默认只带 carbon / ri 两套图标集（覆盖 @xmcore/ui 全部 i-carbon-* / i-ri-*）。
 *   - safelist 覆盖组件内部**动态拼接**的类名（如状态色、层级、宽度档位），
 *     这类类名 UnoCSS 静态扫描扫不到，必须白名单兜底。
 */
import { defineConfig, presetIcons, presetUno, presetTypography, type UserConfig } from 'unocss'

/**
 * 组件内部动态拼接、静态扫描无法识别的关键类名。
 * 新增动态类名拼接时必须同步补入此表，否则是"样式静默丢失"级缺陷。
 */
const XM_UI_SAFELIST = [
  // 品牌语义色（组件内以变量形式拼接）
  'bg-[var(--brand)]',
  'bg-[var(--brand-10)]',
  'bg-[var(--brand-20)]',
  'bg-[rgba(var(--brand-rgb),0.1)]',
  'bg-[rgba(var(--brand-rgb),0.2)]',
  'text-[var(--brand)]',
  'border-[var(--brand)]',
  'border-[rgba(var(--brand-rgb),0.2)]',
  'border-[rgba(var(--brand-rgb),0.3)]',
  // 语义状态色（Tag / Badge / StatusIcon 运行时选色）
  'text-[var(--success)]',
  'text-[var(--danger)]',
  'text-[var(--warning)]',
  'text-[var(--info)]',
  'bg-[var(--success-10)]',
  'bg-[var(--danger-10)]',
  'bg-[var(--warning-10)]',
  'bg-[var(--info-10)]',
  // 基础排版令牌（Button / Input / Card 高频）
  'text-[var(--text-primary)]',
  'text-[var(--text-secondary)]',
  'bg-[var(--bg-base)]',
  'bg-[var(--bg-card)]',
  'border-[var(--border)]',
  'border-[var(--border-subtle)]',
  'border-[var(--border-strong)]',
  // z-index 统一托管层级
  'z-[1000]',
  'z-[1100]',
  'z-[1200]',
  'z-[1300]',
  'z-[9999]',
  // 尺寸档位（size="sm" 为全生态死锁默认）
  'h-7',
  'h-8',
  'h-9',
  'h-10',
  'px-3',
  'py-1.5',
  'text-xs',
  'text-sm',
]

export interface XmUiPresetOptions {
  /** 品牌主色。默认 #2f7ef6，建议传入你的产品 Logo 主色 */
  brandColor?: string
  /** 额外图标集，例如 ['lucide']，需自行安装对应 @iconify-json/* */
  iconCollections?: string[]
  /** 追加白名单类名 */
  extraSafelist?: string[]
  /** 关闭内置排版预设 */
  disableTypography?: boolean
}

/**
 * 创建 @xmcore/ui 官方 UnoCSS 预设。
 */
export function xmUiPreset(options: XmUiPresetOptions = {}): UserConfig {
  const brand = options.brandColor ?? '#2f7ef6'
  const extraCollections = options.iconCollections ?? []

  return defineConfig({
    presets: [
      presetUno(),
      presetIcons({
        scale: 1.2,
        extraProperties: {
          display: 'inline-block',
          'vertical-align': 'middle',
        },
        collections: {
          carbon: () => import('@iconify-json/carbon/icons.json').then((i) => i.default),
          ri: () => import('@iconify-json/ri/icons.json').then((i) => i.default),
          ...(extraCollections.includes('lucide')
            ? { lucide: () => import('@iconify-json/lucide/icons.json').then((i) => i.default) }
            : {}),
        },
      }),
      ...(options.disableTypography ? [] : [presetTypography()]),
    ],

    theme: {
      colors: {
        brand: {
          DEFAULT: 'var(--brand)',
          soft: 'var(--brand-10)',
          hover: 'var(--brand-20)',
        },
      },
    },

    // 让组件源码里的原子类能被扫描到：@xmcore/ui 是预构建产物，
    // 必须把 node_modules/@xmcore/ui/dist 纳入 content 扫描
    content: {
      pipeline: {
        include: [/\.(s?css|sass|vue|jsx|tsx|mdx|md|html|astro|php)$/, /\.(js|ts)$/],
        exclude: [/node_modules(?!.*[\\/]@xmcore[\\/]ui)/, /\.git/, /\.cache/],
      },
    },

    safelist: [...XM_UI_SAFELIST, ...(options.extraSafelist ?? [])],

    preflights: [
      {
        // 注入品牌令牌默认值：用户不写任何 CSS 也能拿到正确的品牌色
        getCSS: () =>
          `:root{--brand:${brand};--brand-04:color-mix(in srgb, ${brand} 4%, transparent);` +
          `--brand-10:color-mix(in srgb, ${brand} 10%, transparent);` +
          `--brand-20:color-mix(in srgb, ${brand} 20%, transparent);` +
          `--brand-30:color-mix(in srgb, ${brand} 28%, transparent);` +
          `--brand-50:color-mix(in srgb, ${brand} 48%, transparent);` +
          `--bg-base:#f9fafb;--bg-card:#ffffff;--text-primary:#1A1A2E;--text-secondary:#4A4A6A;--border:rgba(15,23,42,0.08);--border-subtle:rgba(15,23,42,0.055);--border-strong:rgba(15,23,42,0.14);}`,
      },
    ],
  })
}

export default xmUiPreset
