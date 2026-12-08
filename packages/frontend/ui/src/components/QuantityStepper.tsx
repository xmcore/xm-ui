/**
 * QuantityStepper — 通用数量加减步进器（纯受控，支持库存上限拦截）
 */
import { Component } from '@xmcore/qore';
import { IconButton } from './IconButton';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (next: number) => void;
  class?: string;
}

export const QuantityStepper: Component<QuantityStepperProps> = (props) => {
  const minVal = () => props.min ?? 1;
  const maxVal = () => Math.max(minVal(), props.max ?? 9999);

  const decDisabled = () => props.disabled || props.value <= minVal();
  const incDisabled = () => props.disabled || props.value >= maxVal();

  return (
    <div
      class={[
        'inline-flex items-center rounded-lg border border-[#e5e7eb] bg-white overflow-hidden select-none',
        props.class,
      ]}
    >
      <IconButton
        size="sm"
        variant="ghost"
        icon="i-carbon-subtract"
        disabled={decDisabled()}
        onClick={() => props.onChange(Math.max(minVal(), props.value - 1))}
      />
      <span class="w-10 text-center text-xs font-bold text-[var(--text-primary)] tabular-nums">
        {props.value}
      </span>
      <IconButton
        size="sm"
        variant="ghost"
        icon="i-carbon-add"
        disabled={incDisabled()}
        onClick={() => props.onChange(Math.min(maxVal(), props.value + 1))}
      />
    </div>
  );
};
