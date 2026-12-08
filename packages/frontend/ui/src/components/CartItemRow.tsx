/**
 * CartItemRow — 通用纯视觉购物车商品行（复选框 + 封面 + 规格 + 步进器 + 气泡删除确认）
 */
import { Component, Show } from '@xmcore/qore';
import { Checkbox } from './Checkbox';
import { IconButton } from './IconButton';
import { Image } from './Image';
import { QuantityStepper } from './QuantityStepper';
import { Tag } from './Tag';

export interface CartItemRowProps {
  title: string;
  skuName: string;
  coverUrl?: string;
  shopName?: string;
  priceCents: number;
  quantity: number;
  maxStock?: number;
  selected: boolean;
  onToggleSelect: (selected: boolean) => void;
  onChangeQuantity: (next: number) => void;
  onRemove: () => void;
  onClickItem?: () => void;
  class?: string;
}

export const CartItemRow: Component<CartItemRowProps> = (props) => {
  const soldOut = () => props.maxStock !== undefined && props.maxStock <= 0;
  const lineTotalYuan = () => (((props.priceCents * props.quantity) || 0) / 100).toFixed(2);

  return (
    <div
      class={[
        'p-3.5 rounded-xl border border-[#e5e7eb] bg-white flex flex-wrap sm:flex-nowrap items-center gap-3.5 transition-colors',
        props.selected ? 'border-[var(--brand)] bg-[var(--brand-10)]/30' : '',
        props.class,
      ]}
    >
      <Checkbox
        checked={props.selected}
        disabled={soldOut()}
        onChange={props.onToggleSelect}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => props.onClickItem?.()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            props.onClickItem?.();
          }
        }}
        class="w-16 h-16 rounded-lg overflow-hidden border border-[#e5e7eb] bg-[#f9fafb] shrink-0 cursor-pointer"
      >
        <Image src={props.coverUrl} alt={props.title} aspectRatio="1/1" fit="cover" fallbackIcon="i-carbon-shopping-bag" />
      </div>

      <div class="flex-1 min-w-[160px] space-y-1">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-sm font-bold text-[var(--text-primary)] line-clamp-1">{props.title}</span>
          <Show when={props.shopName}>
            <Tag type="neutral" size="sm">{props.shopName}</Tag>
          </Show>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <Tag type="brand" size="sm">{props.skuName}</Tag>
          <Show when={soldOut()}>
            <Tag type="neutral" size="sm">库存不足</Tag>
          </Show>
        </div>
        <div class="text-xs text-[var(--text-muted)]">
          单价 ¥{(props.priceCents / 100).toFixed(2)}
        </div>
      </div>

      <div class="flex items-center gap-3 ml-auto">
        <QuantityStepper
          value={props.quantity}
          min={1}
          max={Math.max(1, props.maxStock ?? 99)}
          disabled={soldOut()}
          onChange={props.onChangeQuantity}
        />
        <div class="w-20 text-right">
          <span class="text-sm font-black text-[var(--brand)]">¥{lineTotalYuan()}</span>
        </div>
        <IconButton
          size="sm"
          variant="ghost"
          icon="i-carbon-trash-can"
          confirmTitle="移除该商品"
          confirmDescription={`确定将「${props.title}」移出购物车吗？`}
          confirmOkVariant="danger"
          onConfirm={props.onRemove}
        />
      </div>
    </div>
  );
};
