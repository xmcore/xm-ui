import { type Component } from 'solid-js';
import { Dialog } from './Dialog';
import { Button } from './Button';

export interface TierDeleteConfirmModalProps {
  open: boolean;
  onClose: () => void;
  tierIndex: number;
  minAmount: number;
  bonus: number;
  unit?: string;
  onConfirm: (index: number) => void;
}

export const TierDeleteConfirmModal: Component<TierDeleteConfirmModalProps> = (props) => {
  const unit = () => props.unit || '点';

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      width="380px"
      title="删除充值梯度确认"
      description={`确定要删除档位 #${props.tierIndex + 1} (满 ${props.minAmount} ${unit()} 送 ${props.bonus} ${unit()}) 吗？`}
      footer={
        <div class="flex items-center justify-end gap-2 w-full">
          <Button variant="ghost" size="sm" onClick={props.onClose}>
            取消
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              props.onConfirm(props.tierIndex);
              props.onClose();
            }}
          >
            确认删除
          </Button>
        </div>
      }
    >
      <div class="py-2 text-xs text-gray-600">
        删除后该档位将从梯队中永久移除，充值时将不再匹配该满额赠送。
      </div>
    </Dialog>
  );
};
