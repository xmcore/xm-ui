import { type Component, createSignal, createEffect, createTrackedEffect } from 'solid-js';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Input } from './Input';

export interface TierEditModalProps {
  open: boolean;
  onClose: () => void;
  tierIndex: number;
  initialAmount: number;
  initialBonus: number;
  totalTiersCount: number;
  unit?: string;
  onSave: (index: number, minAmount: number, bonus: number) => void;
  onDelete: (index: number) => void;
}

export const TierEditModal: Component<TierEditModalProps> = (props) => {
  const [minAmount, setMinAmount] = createSignal(props.initialAmount);
  const [bonus, setBonus] = createSignal(props.initialBonus);

  createTrackedEffect(() => {
    if (props.open) {
      setMinAmount(props.initialAmount);
      setBonus(props.initialBonus);
    }
  });

  const unit = () => props.unit || '点';
  const rate = () => (minAmount() > 0 ? ((bonus() / minAmount()) * 100).toFixed(1) : '0.0');
  const total = () => minAmount() + bonus();

  const handleSave = () => {
    props.onSave(props.tierIndex, Math.max(0, minAmount()), Math.max(0, bonus()));
    props.onClose();
  };

  const handleDelete = () => {
    props.onDelete(props.tierIndex);
    props.onClose();
  };

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      width="440px"
      title={`编辑梯度 #${props.tierIndex + 1}`}
      description="调整该档位的满额门槛与对应赠送彩金数值"
      footer={
        <div class="flex items-center justify-between w-full">
          <div>
            {props.totalTiersCount > 1 ? (
              <Button
                variant="danger"
                size="sm"
                confirmTitle="确定删除此梯度吗？"
                confirmDescription="删除后该档位将被永久移除，系统将不再命中该档赠送。"
                confirmOkVariant="danger"
                onConfirm={handleDelete}
              >
                删除档位
              </Button>
            ) : (
              <span class="text-[11px] text-gray-400">保留至少 1 个档位</span>
            )}
          </div>
          <div class="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={props.onClose}>
              取消
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave}>
              保存更改
            </Button>
          </div>
        </div>
      }
    >
      <div class="space-y-4 py-2">
        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-gray-700 flex items-center justify-between">
            <span>满额充值门槛 ({unit()})</span>
            <span class="text-[11px] text-gray-400 font-normal">满足该金额即触发赠送</span>
          </label>
          <Input
            type="number"
            value={minAmount()}
            onInput={(e: any) => setMinAmount(parseFloat((e.target as HTMLInputElement).value) || 0)}
            placeholder="例如 500"
            class="w-full font-mono text-sm"
          />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-semibold text-gray-700 flex items-center justify-between">
            <span>赠送彩金福利 ({unit()})</span>
            <span class="text-[11px] text-brand font-medium">当前赠送比例: {rate()}%</span>
          </label>
          <Input
            type="number"
            value={bonus()}
            onInput={(e: any) => setBonus(parseFloat((e.target as HTMLInputElement).value) || 0)}
            placeholder="例如 58"
            class="w-full font-mono text-sm text-brand font-bold"
          />
        </div>

        {/* 实时效果预览卡片 */}
        <div class="p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-600 space-y-1">
          <div class="text-[11px] text-gray-500 font-medium">微信充值回执预览：</div>
          <div class="font-mono text-gray-800 bg-white p-2 rounded border border-gray-200">
            存: +{minAmount()} {unit()} (送 {bonus()} {unit()}) 实到: +{total()} {unit()}
          </div>
        </div>
      </div>
    </Dialog>
  );
};
