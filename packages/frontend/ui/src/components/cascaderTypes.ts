import type { JSX } from '../utils/solidCompat';

export interface CascaderOption {
  value: string | number;
  label: string;
  children?: CascaderOption[];
  disabled?: boolean;
}

export interface CascaderProps {
  options: CascaderOption[];
  value?: (string | number)[];
  placeholder?: string;
  onChange?: (value: (string | number)[], selectedOptions: CascaderOption[]) => void;
  disabled?: boolean;
  clearable?: boolean;
  class?: string;
  expandTrigger?: 'click' | 'hover';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  style?: JSX.CSSProperties;
}
