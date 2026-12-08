import { For, Show } from '../utils/solidCompat';
import { OpenSourceBanner, type OpenSourceBannerProps } from './OpenSourceBanner';
import { PricingCard, type PricingPlanData } from './PricingCard';

export interface SponsorShowcaseProps {
  /** 开源协议与免费承诺横幅配置 */
  banner?: OpenSourceBannerProps;
  /** 赞助档位卡片数据列表 */
  tiers: PricingPlanData[];
  /** 底部自愿赞助声明 */
  footnote?: string;
  /** 卡片特点清单是否默认展开，默认 true */
  defaultExpanded?: boolean;
  /** 点击档位按钮回调 */
  onSelectTier?: (tierId: string, tier: PricingPlanData) => void;
  class?: string;
}

/**
 * SponsorShowcase — 开源自愿赞助展示区（纯 UI 组合件）
 * 组合 OpenSourceBanner + 三列 PricingCard + 自愿赞助声明，不包含支付业务耦合。
 */
export function SponsorShowcase(props: SponsorShowcaseProps) {
  const resolvedFootnote = () =>
    props.footnote ??
    '以上档位为自愿赞助，不购买不影响任何功能的使用；本项目不做功能锁、不设营收门槛、不需要授权证书。';

  return (
    <div class={`w-full flex-1 min-w-0 flex flex-col gap-5 ${props.class || ''}`}>
      <OpenSourceBanner {...(props.banner || {})} />

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <For each={props.tiers} keyed={false}>
          {(tier) => (
            <PricingCard
              data={tier()}
              defaultExpanded={props.defaultExpanded ?? true}
              onSubscribe={(id) => props.onSelectTier?.(id, tier())}
            />
          )}
        </For>
      </div>

      <Show when={resolvedFootnote()}>
        <p class="text-[11px] text-[var(--text-muted)] leading-relaxed text-center m-0">
          {resolvedFootnote()}
        </p>
      </Show>
    </div>
  );
}
