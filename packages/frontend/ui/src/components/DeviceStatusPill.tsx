/**
 * DeviceStatusPill — 通用纯视觉硬件外设连接状态胶囊
 */
import { Component, Show } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';

export interface DeviceStatusPillProps {
  connected: boolean;
  label: string;
  portName?: string | null;
  detail?: string;
  actionText?: string;
  loading?: boolean;
  onAction?: () => void;
  class?: string;
}

export const DeviceStatusPill: Component<DeviceStatusPillProps> = (props) => {
  return (
    <div
      class={[
        'inline-flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-xl border border-[#e5e7eb] bg-white',
        props.class,
      ]}
    >
      <span
        class={[
          'w-2 h-2 rounded-full shrink-0',
          props.connected ? 'bg-[var(--brand)]' : 'bg-[#9ca3af]',
        ]}
      />
      <span class="text-xs font-medium text-[var(--text-primary)]">{props.label}</span>
      <Show when={props.portName}>
        <Tag type={props.connected ? 'brand' : 'neutral'} size="sm">
          {props.portName}
        </Tag>
      </Show>
      <Show when={props.detail}>
        <span class="text-[11px] text-[var(--text-muted)]">{props.detail}</span>
      </Show>
      <Show when={props.onAction}>
        <Button
          size="sm"
          variant={props.connected ? 'secondary' : 'primary'}
          loading={props.loading}
          onClick={() => props.onAction?.()}
        >
          {props.actionText || (props.connected ? '断开' : '连接')}
        </Button>
      </Show>
    </div>
  );
};
