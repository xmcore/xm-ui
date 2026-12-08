/**
 * ProductFeedCard — 消费级电商 SPU 商品流卡片（纯视觉展示，无业务接口耦合）
 */
import { Component, Show } from '@xmcore/qore';
import { Image } from './Image';
import { Tag } from './Tag';

export interface ProductFeedCardProps {
  /** 商品主图 URL */
  coverUrl?: string;
  /** 商品标题 */
  title: string;
  /** 副标题或核心卖点 */
  subtitle?: string;
  /** 现价（分） */
  priceCents: number;
  /** 划线原价（分） */
  originalPriceCents?: number | null;
  /** 价格后缀，如 "/月起" */
  priceSuffix?: string;
  /** 角标标签，如 "官方外设" / "严选" */
  badge?: string;
  /** 店铺名或来源品牌 */
  shopName?: string;
  /** 累计销量 */
  salesCount?: number;
  /** 可用库存 */
  stock?: number;
  /** 点击卡片进入详情 */
  onClick?: () => void;
  class?: string;
}

const formatYuanParts = (cents: number) => {
  const yuan = (cents / 100).toFixed(2);
  const [intPart, decPart] = yuan.split('.');
  return { intPart, decPart };
};

export const ProductFeedCard: Component<ProductFeedCardProps> = (props) => {
  const soldOut = () => props.stock !== undefined && props.stock <= 0;
  const priceParts = () => formatYuanParts(Math.max(0, props.priceCents));

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => props.onClick?.()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          props.onClick?.();
        }
      }}
      class={[
        'group rounded-xl border border-[#e5e7eb] bg-white overflow-hidden transition-all duration-200 cursor-pointer flex flex-col justify-between select-none',
        'hover:border-[var(--brand)] hover:shadow-md',
        soldOut() ? 'opacity-75' : '',
        props.class,
      ]}
    >
      <div class="relative bg-[#f9fafb] overflow-hidden">
        <Image
          src={props.coverUrl}
          alt={props.title}
          aspectRatio="1/1"
          fit="cover"
          fallbackIcon="i-carbon-shopping-bag"
          fallbackText="暂无主图"
          imageClass="group-hover:scale-[1.03] transition-transform duration-300"
        />
        <Show when={props.badge}>
          <div class="absolute top-2.5 left-2.5 z-10">
            <Tag type="brand" size="sm">{props.badge}</Tag>
          </div>
        </Show>
        <Show when={soldOut()}>
          <div class="absolute inset-0 bg-[rgba(255,255,255,0.6)] flex items-center justify-center z-10">
            <Tag type="neutral" size="sm">暂时缺货</Tag>
          </div>
        </Show>
      </div>

      <div class="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
        <div class="space-y-1">
          <h3 class="text-sm font-bold text-[var(--text-primary)] line-clamp-2 leading-snug group-hover:text-[var(--brand)] transition-colors">
            {props.title}
          </h3>
          <Show when={props.subtitle}>
            <p class="text-[11px] text-[var(--text-muted)] line-clamp-1">{props.subtitle}</p>
          </Show>
        </div>

        <div class="space-y-1.5 pt-1">
          <div class="flex items-baseline justify-between gap-2">
            <div class="flex items-baseline gap-0.5 text-[var(--brand)]">
              <span class="text-xs font-bold">¥</span>
              <span class="text-lg font-black leading-none">{priceParts().intPart}</span>
              <span class="text-xs font-bold">.{priceParts().decPart}</span>
              <Show when={props.priceSuffix}>
                <span class="text-[11px] font-medium text-[var(--text-muted)] ml-0.5">{props.priceSuffix}</span>
              </Show>
            </div>
            <Show when={props.originalPriceCents && props.originalPriceCents > props.priceCents}>
              <span class="text-[11px] text-[var(--text-muted)] line-through">
                ¥{(props.originalPriceCents! / 100).toFixed(2)}
              </span>
            </Show>
          </div>

          <div class="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1.5 border-t border-[#f3f4f6]">
            <span class="truncate max-w-[62%] flex items-center gap-1">
              <i class="i-carbon-store text-xs shrink-0" />
              <span class="truncate">{props.shopName || '星码行空严选'}</span>
            </span>
            <Show when={props.salesCount !== undefined}>
              <span class="shrink-0">已售 {props.salesCount}</span>
            </Show>
          </div>
        </div>
      </div>
    </div>
  );
};
