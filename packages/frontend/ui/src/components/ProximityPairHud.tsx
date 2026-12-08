import { Component, Show, createMemo } from 'solid-js';
import { Button } from './Button';
import { Input } from './Input';
import { SegmentedControl } from './SegmentedControl';
import { Tag } from './Tag';

export type ProximityChannelMode = 'nfc' | 'ble' | 'lan' | 'code';

export interface ProximityPairHudProps {
  /** 当前配对通道 */
  mode: ProximityChannelMode;
  /** 切换配对通道 */
  onModeChange: (mode: ProximityChannelMode) => void;
  /** 本机房间配对码 */
  localPairCode: string;
  /** 输入的好友配对码 */
  targetPairCode: string;
  /** 更新好友配对码 */
  onTargetPairCodeChange: (code: string) => void;
  /** 配对状态 */
  status: 'idle' | 'scanning' | 'paired' | 'error';
  /** 状态提示文案 */
  statusText?: string;
  /** 发起碰一碰/潜入 */
  onTriggerPair: () => void;
}

const MODE_LABELS: Record<ProximityChannelMode, string> = {
  nfc: '头对头 NFC',
  ble: 'BLE 近场',
  lan: '局域网直连',
  code: '口令潜入',
};

/** 手机头对头 / 近场碰一碰房间配对雷达 HUD */
export const ProximityPairHud: Component<ProximityPairHudProps> = (props) => {
  const isScanning = createMemo(() => props.status === 'scanning');
  const isPaired = createMemo(() => props.status === 'paired');

  return (
    <div class="rounded-xl border border-gray-200 bg-white p-4 space-y-4">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <span class="i-carbon-connection-signal text-lg text-[var(--brand)]" />
          <span class="text-sm font-semibold text-gray-900">近场头对头互访隧道</span>
        </div>
        <Tag type={isPaired() ? 'brand' : 'default'} size="sm">
          {isPaired() ? '隧道已连通' : isScanning() ? '近场探测中' : '待命'}
        </Tag>
      </div>

      <SegmentedControl
        size="sm"
        value={props.mode}
        onChange={(v) => props.onModeChange(v as ProximityChannelMode)}
        options={[
          { label: MODE_LABELS.nfc, value: 'nfc' },
          { label: MODE_LABELS.ble, value: 'ble' },
          { label: MODE_LABELS.lan, value: 'lan' },
          { label: MODE_LABELS.code, value: 'code' },
        ]}
      />

      <div class="rounded-xl bg-[#f9fafb] border border-gray-200 p-4 flex flex-col items-center text-center gap-2">
        <div
          class={[
            'w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all',
            isScanning()
              ? 'border-[var(--brand)] bg-[var(--brand-10)] animate-pulse'
              : isPaired()
                ? 'border-[var(--brand)] bg-[var(--brand-10)]'
                : 'border-gray-300 bg-white',
          ]}
        >
          <span
            class={[
              props.mode === 'nfc'
                ? 'i-carbon-mobile-check'
                : props.mode === 'ble'
                  ? 'i-carbon-bluetooth'
                  : props.mode === 'lan'
                    ? 'i-carbon-wifi'
                    : 'i-carbon-qr-code',
              'text-2xl text-[var(--brand)]',
            ]}
          />
        </div>
        <div class="text-xs font-medium text-gray-800">
          {props.statusText ||
            (props.mode === 'nfc'
              ? '将两台手机顶部头对头轻触，自动感应并潜入对方 3D 房间'
              : props.mode === 'ble'
                ? '正在通过蓝牙近场信号强度测距，靠近即可建立连接'
                : props.mode === 'lan'
                  ? '自动搜索同一 Wi-Fi 下的在线好友房间'
                  : '输入好友的 6 位房间暗号，立即潜入对方空间')}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input
          size="sm"
          label="我的房间暗号"
          value={props.localPairCode}
          readOnly={true}
          copyable={true}
          copyTooltip="复制房间暗号"
        />
        <Input
          size="sm"
          label="目标房间暗号"
          value={props.targetPairCode}
          onInput={(e) => props.onTargetPairCodeChange(e.currentTarget.value.toUpperCase())}
          placeholder="输入 6 位暗号或碰一碰自动填充"
          suffix={
            <Button
              size="sm"
              variant="primary"
              loading={isScanning()}
              onClick={props.onTriggerPair}
            >
              潜入
            </Button>
          }
        />
      </div>

      <Show when={props.status === 'error' && props.statusText}>
        <div class="text-xs text-red-600 flex items-center gap-1.5">
          <span class="i-carbon-warning-alt" />
          <span>{props.statusText}</span>
        </div>
      </Show>
    </div>
  );
};
