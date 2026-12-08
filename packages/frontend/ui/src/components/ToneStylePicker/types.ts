import type { JSX } from '../../utils/solidCompat';

export type ToneStyleKey = 
  | 'witty_humorous' 
  | 'warm_grounded' 
  | 'rigorous_authoritative' 
  | 'calm_minimalist' 
  | (string & {});

export interface ToneStyleOption {
  key: ToneStyleKey;
  label: string;
  badge?: string;
  desc: string;
  icon: string;
  accentColor: string;
  previewExample: string;
}

export interface ToneValue {
  tone_style: string;
  witty_enabled: boolean;
  custom_catchphrases?: string[] | string;
}

export interface ToneStylePickerProps {
  value?: ToneValue;
  onChange?: (val: ToneValue) => void;
  disabled?: boolean;
  class?: string;
  /** 是否精简展示模式（仅显示调性胶囊与俏皮开关） */
  compact?: boolean;
}
