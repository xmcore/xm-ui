import { Component, Show, createSignal } from 'solid-js';
import { Dialog } from './Dialog';
import { Input } from './Input';
import { SegmentedControl } from './SegmentedControl';

export interface RedPacketSubmitPayload {
  mode: 'red_packet' | 'transfer';
  packetType: 'lucky' | 'normal';
  amountYuan: number;
  count: number;
  greeting: string;
}

export interface RedPacketModalProps {
  open: boolean;
  onClose: () => void;
  isGroup?: boolean;
  balanceYuan?: number;
  submitting?: boolean;
  onSubmit: (payload: RedPacketSubmitPayload) => void | Promise<void>;
}

export const RedPacketModal: Component<RedPacketModalProps> = (props) => {
  const [mode, setMode] = createSignal<'red_packet' | 'transfer'>('red_packet');
  const [packetType, setPacketType] = createSignal<'lucky' | 'normal'>('lucky');
  const [amountStr, setAmountStr] = createSignal('8.88');
  const [countStr, setCountStr] = createSignal('1');
  const [greeting, setGreeting] = createSignal('恭喜发财，大吉大利');

  const handleOk = async () => {
    const amountYuan = Number(amountStr());
    const count = props.isGroup && mode() === 'red_packet' ? Math.max(1, Math.floor(Number(countStr()) || 1)) : 1;
    if (!Number.isFinite(amountYuan) || amountYuan <= 0) return;
    await props.onSubmit({
      mode: mode(),
      packetType: packetType(),
      amountYuan,
      count,
      greeting: greeting().trim() || '恭喜发财，大吉大利',
    });
  };

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title={mode() === 'red_packet' ? '发红包' : '转账'}
      width="460px"
      cancelText="取消"
      okText={mode() === 'red_packet' ? '塞钱进红包' : '确认转账'}
      okLoading={props.submitting}
      okVariant="primary"
      onOk={handleOk}
    >
      <div class="flex flex-col gap-4">
        <Show when={!props.isGroup}>
          <SegmentedControl
            size="sm"
            value={mode()}
            onChange={(v) => setMode(v as 'red_packet' | 'transfer')}
            options={[
              { label: '发红包', value: 'red_packet' },
              { label: '转账', value: 'transfer' },
            ]}
          />
        </Show>

        <Show when={props.isGroup && mode() === 'red_packet'}>
          <SegmentedControl
            size="sm"
            value={packetType()}
            onChange={(v) => setPacketType(v as 'lucky' | 'normal')}
            options={[
              { label: '拼手气红包', value: 'lucky' },
              { label: '普通红包', value: 'normal' },
            ]}
          />
        </Show>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-700">金额（元）</span>
          <Input
            size="sm"
            value={amountStr()}
            onInput={(v) => setAmountStr(v)}
            placeholder="请输入金额，例如 8.88"
            prefixIcon="i-carbon-currency-yen"
            pasteable={false}
          />
        </div>

        <Show when={props.isGroup && mode() === 'red_packet'}>
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium text-slate-700">红包个数</span>
            <Input
              size="sm"
              value={countStr()}
              onInput={(v) => setCountStr(v)}
              placeholder="请输入个数"
              prefixIcon="i-carbon-group"
              pasteable={false}
            />
          </div>
        </Show>

        <div class="flex flex-col gap-1.5">
          <span class="text-xs font-medium text-slate-700">
            {mode() === 'red_packet' ? '祝福语' : '转账说明'}
          </span>
          <Input
            size="sm"
            value={greeting()}
            onInput={(v) => setGreeting(v)}
            placeholder={mode() === 'red_packet' ? '恭喜发财，大吉大利' : '添加转账说明'}
            pasteable={false}
          />
        </div>

        <Show when={props.balanceYuan !== undefined}>
          <div class="text-xs text-slate-500 flex items-center justify-between pt-1 border-t border-slate-100">
            <span>可用零钱余额</span>
            <span class="font-semibold text-slate-800">¥{(props.balanceYuan || 0).toFixed(2)}</span>
          </div>
        </Show>
      </div>
    </Dialog>
  );
};
