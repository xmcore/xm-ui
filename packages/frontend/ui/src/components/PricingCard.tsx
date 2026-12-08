import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { Button } from './Button';

// PricingCard: 轻量、通透的定价方案对比卡片组件，支持多卡片联动展开与功能行悬停对比

export interface PricingPlanFeature {
  text: string;
  isIncluded?: boolean;
}

export interface PricingPlanData {
  id: string;
  name: string;
  desc?: string;
  price: string;
  yearlyTotal?: string;
  yearlyMonthly?: string;
  originalPrice?: string;
  originalYearlyTotal?: string;
  savingsText?: string;
  duration?: string;
  badge?: string;
  isPopular?: boolean;
  isCurrent?: boolean;
  features: (string | PricingPlanFeature)[];
  ctaText?: string;
  downloadUrl?: string;
}

export interface PricingCardProps {
  data: PricingPlanData;
  onSubscribe?: (id: string) => void;
  loading?: boolean;
  class?: string;
  isFirst?: boolean;
  isLast?: boolean;
  theme?: 'light' | 'dark' | 'auto';
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onToggleExpand?: () => void;
  activeFeatureKey?: string | null;
  onHoverFeature?: (key: string | null) => void;
}

interface TierTheme {
  badgeClass: string;
  iconClass: string;
  iconName: string;
  priceColor: string;
  cardGradient: string;
  hoverBorder: string;
  buttonClass: string;
  priceBoxClass: string;
  priceDividerClass: string;
  highlightClass: string;
}

const TIER_THEMES: Record<string, TierTheme> = {
  flagship: {
    badgeClass: 'bg-gradient-to-r from-[rgba(245,158,11,0.15)] to-[rgba(249,115,22,0.15)] text-amber-600 dark:text-amber-400 border border-[rgba(252,211,77,0.5)] dark:border-[rgba(217,119,6,0.4)]',
    iconClass: 'text-amber-600 dark:text-amber-400 bg-[rgba(245,158,11,0.1)] border border-[rgba(252,211,77,0.4)] dark:border-[rgba(180,83,9,0.4)]',
    iconName: 'i-carbon-star-filled',
    priceColor: 'text-amber-600 dark:text-amber-400',
    cardGradient: 'bg-gradient-to-br from-[rgba(254,243,199,0.4)] via-[rgba(255,247,237,0.1)] to-transparent dark:from-[rgba(69,26,3,0.2)] dark:via-transparent dark:to-transparent border-[var(--border)]',
    hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-500',
    buttonClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-95',
    priceBoxClass: 'bg-[rgba(245,158,11,0.06)] dark:bg-[rgba(245,158,11,0.12)] border border-[rgba(245,158,11,0.2)] dark:border-[rgba(245,158,11,0.25)] backdrop-blur-xs',
    priceDividerClass: 'border-[rgba(245,158,11,0.18)] dark:border-[rgba(245,158,11,0.25)]',
    highlightClass: 'bg-[rgba(245,158,11,0.1)] dark:bg-[rgba(245,158,11,0.15)] ring-1 ring-inset ring-[rgba(251,191,36,0.6)] dark:ring-[rgba(245,158,11,0.5)] shadow-2xs',
  },
  pro: {
    badgeClass: 'bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.25)]',
    iconClass: 'text-[var(--brand)] bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)]',
    iconName: 'i-carbon-trophy',
    priceColor: 'text-[var(--brand)]',
    cardGradient: 'bg-gradient-to-br from-[var(--brand-10)] via-[rgba(var(--brand-rgb),0.02)] to-transparent dark:from-[rgba(var(--brand-rgb),0.12)] dark:via-transparent dark:to-transparent border-[rgba(var(--brand-rgb),0.35)]',
    hoverBorder: 'hover:border-[var(--brand)]',
    buttonClass: 'bg-[var(--brand)] text-white hover:opacity-90',
    priceBoxClass: 'bg-[rgba(var(--brand-rgb),0.05)] dark:bg-[rgba(var(--brand-rgb),0.1)] border border-[rgba(var(--brand-rgb),0.18)] dark:border-[rgba(var(--brand-rgb),0.22)] backdrop-blur-xs',
    priceDividerClass: 'border-[rgba(var(--brand-rgb),0.15)] dark:border-[rgba(var(--brand-rgb),0.2)]',
    highlightClass: 'bg-[var(--brand-5,rgba(7,193,96,0.08))] ring-1 ring-inset ring-[var(--brand-40,rgba(7,193,96,0.4))] shadow-2xs',
  },
  basic: {
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
    iconClass: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] border border-slate-200 dark:border-slate-700',
    iconName: 'i-carbon-cube',
    priceColor: 'text-[var(--text-primary)]',
    cardGradient: 'bg-gradient-to-br from-[rgba(241,245,249,0.6)] via-[rgba(248,250,252,0.15)] to-transparent dark:from-[rgba(30,41,59,0.25)] dark:via-transparent dark:to-transparent border-[var(--border)]',
    hoverBorder: 'hover:border-slate-300 dark:hover:border-slate-600',
    buttonClass: 'bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-700 dark:hover:bg-slate-600',
    priceBoxClass: 'bg-[rgba(0,0,0,0.025)] dark:bg-[rgba(255,255,255,0.04)] border border-[rgba(226,232,240,0.6)] dark:border-[rgba(51,65,85,0.6)] backdrop-blur-xs',
    priceDividerClass: 'border-[rgba(226,232,240,0.6)] dark:border-[rgba(51,65,85,0.6)]',
    highlightClass: 'bg-[rgba(226,232,240,0.5)] dark:bg-[rgba(51,65,85,0.5)] ring-1 ring-inset ring-slate-300 dark:ring-slate-600 shadow-2xs',
  },
};

function extractFeatureKey(feature: string | PricingPlanFeature): string {
  const t = (typeof feature === 'string' ? feature : feature.text || '').trim();
  if (t.startsWith('终端授权')) return 'terminal_auth';
  if (t.startsWith('行业配置')) return 'industry_config';
  if (t.includes('AI') && (t.includes('限制') || t.includes('AI调用'))) return 'ai_limit';
  if (t.startsWith('自定义 AI API')) return 'custom_ai_api';
  if (t.startsWith('企业管控')) return 'enterprise_control';
  if (t.startsWith('赠送销冠包')) return 'sales_champion_gift';
  return t;
}

export function PricingCard(props: PricingCardProps) {
  const isFlagship = () => props.data.id === 'flagship';
  const isPro = () => props.data.id === 'pro' || props.data.isPopular;
  const isCurrent = createMemo(() => Boolean(props.data.isCurrent));
  const [internalExpanded, setInternalExpanded] = createSignal(Boolean(props.defaultExpanded));
  const isExpanded = () => (props.isExpanded !== undefined ? props.isExpanded : internalExpanded());
  const handleToggleExpand = () => (props.onToggleExpand ? props.onToggleExpand() : setInternalExpanded(!internalExpanded()));

  const themeKey = () => (isFlagship() ? 'flagship' : isPro() ? 'pro' : 'basic');
  const theme = () => TIER_THEMES[themeKey()] || TIER_THEMES.basic;

  const visibleFeatures = createMemo(() => {
    const list = props.data.features || [];
    return isExpanded() ? list : [];
  });

  return (
    <div
      class={`group relative p-5 sm:p-6 rounded-2xl border shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden hover:-translate-y-0.5 select-none bg-[var(--bg-elevated)] ${theme().cardGradient} ${theme().hoverBorder} ${props.class || ''}`}
    >
      <div>
        {/* 顶部：图标 + 标题 + 副标 + 徽标 */}
        <div class="flex items-start justify-between gap-3 mb-4">
          <div class="flex items-center gap-3 min-w-0">
            <div class={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 transition-transform group-hover:scale-105 shadow-2xs ${theme().iconClass}`}>
              <span class={theme().iconName} />
            </div>
            <div class="min-w-0">
              <h3 class="text-base font-bold text-[var(--text-primary)] truncate">
                {props.data.name}
              </h3>
              <Show when={props.data.desc}>
                <p class="text-xs text-[var(--text-muted)] truncate" title={props.data.desc}>
                  {props.data.desc}
                </p>
              </Show>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <Show when={isCurrent()}>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 select-none bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 shadow-2xs">
                当前版本
              </span>
            </Show>
            <Show when={props.data.badge && !isCurrent()}>
              <span class={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider shrink-0 select-none shadow-2xs ${theme().badgeClass}`}>
                {props.data.badge}
              </span>
            </Show>
          </div>
        </div>

        {/* 价格区块：轻盈通透、与卡片主题色阶自然融合、告别突兀生硬白块 */}
        <div class={`my-4 p-4 rounded-xl transition-all duration-200 ${theme().priceBoxClass}`}>
          <div class="flex items-center justify-between text-xs text-[var(--text-muted)] mb-1">
            <span class="font-medium text-[11px]">
              {props.data.yearlyTotal || (props.data.duration || '').includes('年') ? '年度特惠价' : (props.data.duration || '').includes('终身') ? '一次性买断价' : '限时特惠月价'}
            </span>
            <Show when={props.data.originalYearlyTotal || props.data.originalPrice}>
              <span class="line-through text-[11px]">
                原价 ¥{props.data.originalYearlyTotal || props.data.originalPrice}
              </span>
            </Show>
          </div>

          <div class="flex items-baseline gap-1">
            <span class={`text-base font-bold ${theme().priceColor}`}>¥</span>
            <span class={`text-3xl sm:text-4xl font-extrabold tracking-tight leading-none ${theme().priceColor}`}>
              {props.data.yearlyTotal || props.data.price}
            </span>
            <span class="text-xs font-medium text-[var(--text-muted)]">
              {props.data.yearlyTotal ? '/ 年' : (props.data.duration || '/ 月')}
            </span>
          </div>

          <Show when={props.data.yearlyMonthly || props.data.savingsText}>
            <div class={`mt-3 pt-2.5 border-t flex items-center justify-between text-xs ${theme().priceDividerClass}`}>
              <Show when={props.data.yearlyMonthly}>
                <div class="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <span class="text-[var(--text-muted)]">折合</span>
                  <span class={`font-bold ${theme().priceColor}`}>¥{props.data.yearlyMonthly}</span>
                  <span class="text-[var(--text-muted)]">/月</span>
                </div>
              </Show>
              <Show when={props.data.savingsText}>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[rgba(244,63,94,0.08)] text-rose-500 border border-[rgba(244,63,94,0.18)]">
                  {props.data.savingsText}
                </span>
              </Show>
            </div>
          </Show>
        </div>

        {/* 功能特权列表 */}
        <div class="flex flex-col gap-1" onMouseLeave={() => props.onHoverFeature?.(null)}>
          <For keyed={false} each={visibleFeatures()}>
            {(feature) => {
              const isInc = createMemo(() => (typeof feature() === 'string' ? true : feature().isIncluded !== false));
              const txt = createMemo(() => (typeof feature() === 'string' ? feature() : feature().text));
              const key = createMemo(() => extractFeatureKey(feature()));
              const isHighlighted = createMemo(() => Boolean(props.activeFeatureKey && props.activeFeatureKey === key()));
              return (
                <div
                  onMouseEnter={() => props.onHoverFeature?.(key())}
                  class={`flex items-center gap-2 text-xs py-1.5 px-2 -mx-1 rounded-lg min-w-0 transition-all duration-150 cursor-pointer ${
                    isHighlighted()
                      ? `${theme().highlightClass} text-[var(--text-primary)] font-medium`
                      : 'hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <Show
                    when={isInc()}
                    fallback={
                      <div class="w-4 h-4 rounded-full flex items-center justify-center shrink-0 bg-[var(--bg-panel)] text-[var(--text-muted)]">
                        <i class="i-carbon-close text-[9px]" />
                      </div>
                    }
                  >
                    <div
                      class={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        isFlagship()
                          ? 'bg-[rgba(245,158,11,0.15)] text-amber-500'
                          : isPro()
                          ? 'bg-[var(--brand-10)] text-[var(--brand)]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      <i class="i-carbon-checkmark text-[9px]" />
                    </div>
                  </Show>
                  <span
                    class={`truncate ${isInc() ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-muted)] line-through'}`}
                    title={txt()}
                  >
                    {txt()}
                  </span>
                </div>
              );
            }}
          </For>

          <Show when={(props.data.features || []).length > 0}>
            <button
              type="button"
              onClick={handleToggleExpand}
              class="mt-1 w-full py-2 px-3 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer select-none"
            >
              <span>{isExpanded() ? '收起全部功能对比' : `展开全部 ${props.data.features.length} 项功能`}</span>
              <i class={`text-xs transition-transform duration-200 ${isExpanded() ? 'i-carbon-chevron-up' : 'i-carbon-chevron-down'}`} />
            </button>
          </Show>
        </div>
      </div>

      {/* 底部按钮操作区 */}
      <div class="mt-6 pt-4 border-t border-[var(--border)]">
        <Button
          fullWidth
          size="md"
          loading={props.loading}
          disabled={isCurrent()}
          onClick={() => props.onSubscribe?.(props.data.id)}
          class={`!h-10 !rounded-xl !text-xs font-bold transition-all shadow-2xs hover:shadow-xs active:scale-[0.98] !border-0 ${
            isCurrent()
              ? '!bg-[var(--bg-panel)] !text-[var(--text-muted)] !border !border-[var(--border)] !cursor-not-allowed'
              : theme().buttonClass
          }`}
        >
          {isCurrent() ? (
            <div class="flex items-center justify-center gap-1.5">
              <span class="i-carbon-checkmark-filled text-sm" />
              <span>当前使用中</span>
            </div>
          ) : (
            props.data.ctaText || '升级到此版本'
          )}
        </Button>

        <Show when={props.data.downloadUrl}>
          <a
            href={props.data.downloadUrl}
            class="mt-2.5 flex items-center justify-center gap-1.5 w-full h-9 rounded-xl text-xs font-medium transition-colors border no-underline bg-[var(--bg-panel)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border-[var(--border)]"
          >
            <span class="i-carbon-download text-xs" />
            下载软件 (Windows)
          </a>
        </Show>
      </div>
    </div>
  );
}
