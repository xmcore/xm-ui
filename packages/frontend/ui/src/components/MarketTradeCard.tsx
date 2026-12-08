import { Component, Show, createMemo } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';

export type MarketItemRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface MarketTradeCardProps {
  /** 商品名称 */
  name: string;
  /** 分类或 3D 模型说明 */
  categoryLabel: string;
  /** UnoCSS 图标类名 */
  iconClass?: string;
  /** 稀有度 */
  rarity?: MarketItemRarity;
  /** 商城高价买入价格（星币） */
  buyPrice: number;
  /** 市场半价售出/回收价格（默认自动取 buyPrice 的 50%） */
  sellPrice?: number;
  /** 交互模式：buy=高价买入，sell=半价售出 */
  mode: 'buy' | 'sell';
  /** 来源说明（如：官方商城 / 潜入战利品） */
  sourceLabel?: string;
  /** 加载/提交状态 */
  loading?: boolean;
  /** 禁用状态 */
  disabled?: boolean;
  /** 点击购买或确认半价售出回调 */
  onAction: () => void;
}

const RARITY_META: Record<MarketItemRarity, { label: string; type: 'default' | 'brand' | 'warning' | 'danger' }> = {
  common: { label: '常规摆件', type: 'default' },
  rare: { label: '精良典藏', type: 'brand' },
  epic: { label: '稀有秘宝', type: 'warning' },
  legendary: { label: '镇室传奇', type: 'danger' },
};

/** 通用“高价买入 / 半价售卖”市场交易商品卡片 */
export const MarketTradeCard: Component<MarketTradeCardProps> = (props) => {
  const halfPrice = createMemo(() =>
    props.sellPrice !== undefined ? props.sellPrice : Math.max(1, Math.floor(props.buyPrice / 2))
  );
  const rarityMeta = createMemo(() => RARITY_META[props.rarity ?? 'common']);

  return (
    <div class="rounded-xl border border-gray-200 bg-white p-3.5 flex flex-col justify-between gap-3 transition-colors hover:border-[var(--brand)]">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-10 h-10 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <span class={[props.iconClass || 'i-carbon-cube', 'text-xl']} />
          </div>
          <div class="min-w-0">
            <div class="text-sm font-semibold text-gray-900 truncate">{props.name}</div>
            <div class="text-xs text-gray-500 truncate">{props.categoryLabel}</div>
          </div>
        </div>
        <Tag type={rarityMeta().type} size="sm">{rarityMeta().label}</Tag>
      </div>

      <div class="rounded-lg bg-[#f9fafb] border border-gray-100 px-3 py-2 flex items-center justify-between text-xs">
        <div>
          <div class="text-gray-400">市场原价</div>
          <div class="font-semibold text-gray-800">{props.buyPrice} 星币</div>
        </div>
        <div class="text-right">
          <div class="text-gray-400">半价回收 / 寄售</div>
          <div class="font-semibold text-[var(--brand)]">{halfPrice()} 星币</div>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2">
        <Show when={props.sourceLabel} fallback={<span class="text-xs text-gray-400">3D 立体陈设</span>}>
          <span class="text-xs text-gray-500 truncate">{props.sourceLabel}</span>
        </Show>

        <Show
          when={props.mode === 'sell'}
          fallback={
            <Button
              size="sm"
              variant="primary"
              loading={props.loading}
              disabled={props.disabled}
              onClick={props.onAction}
            >
              <span class="i-carbon-shopping-cart mr-1" />
              {props.buyPrice} 购入
            </Button>
          }
        >
          <Button
            size="sm"
            variant="outline"
            loading={props.loading}
            disabled={props.disabled}
            confirmTitle={`确认以半价 ${halfPrice()} 星币售出「${props.name}」？`}
            confirmDescription="按星市规则，所有个人摆件售出/回收统一按原价 50% 结算，售出后立即入账星币。"
            confirmOkVariant="danger"
            onConfirm={props.onAction}
          >
            <span class="i-carbon-currency mr-1" />
            {halfPrice()} 半价售出
          </Button>
        </Show>
      </div>
    </div>
  );
};
