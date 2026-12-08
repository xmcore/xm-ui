import { createSignal, JSX } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
/**
 * RedeemBox — 卡密兑换区
 *
 * 一个通用的卡密兑换业务组件，包含左侧描述、右侧输入框与按钮。
 */

export interface RedeemBoxProps {
  onRedeem: (code: string) => Promise<void> | void;
  loading?: boolean;
  class?: string;
}

export function RedeemBox(props: RedeemBoxProps) {
  const [code, setCode] = createSignal('');

  const handleRedeem = () => {
    props.onRedeem(code().trim());
  };

  return (
    <Card variant="default" class={`mt-8 shadow-sm p-2 ${props.class || ''}`}>
      <div class="flex flex-col md:flex-row md:items-center gap-4">
        <div class="p-3 bg-[var(--brand-10)] rounded-[14px] border border-[var(--brand-20)] text-[var(--brand)] self-start md:self-center shrink-0">
          <i class="i-carbon-gift text-xl block" />
        </div>
        
        <div class="flex-1 min-w-0">
          <h3 class="text-[var(--text-primary)] font-bold text-base truncate">拥有卡密 / 激活码？</h3>
          <p class="text-[var(--text-muted)] text-sm mt-0.5 truncate">输入卡密序列号，立即激活对应版本与时长</p>
        </div>

        <div class="flex gap-3 w-full md:w-auto mt-2 md:mt-0">
          <input
            type="text"
            placeholder="请输入激活码"
            class="flex-1 md:w-64 bg-slate-50 border border-slate-200 rounded-[var(--radius-control,10px)] px-4 py-2.5 text-[var(--text-primary)] text-sm font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--product-brand)] focus:border-transparent transition-all"
            value={code()}
            onInput={(e) => setCode(e.currentTarget.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRedeem()}
          />
          <Button 
            size="md" 
            variant="primary" 
            loading={props.loading}
            onClick={handleRedeem}
          >
            立即兑换
          </Button>
        </div>
      </div>
    </Card>
  )
}
