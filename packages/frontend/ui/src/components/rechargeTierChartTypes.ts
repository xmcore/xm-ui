import type { JSX } from '@solidjs/web';

export interface RechargeTierItem { min_amount: number; bonus: number; }

export interface RechargeTierChartProps {
  id?: string;
  title?: string;
  badgeText?: string;
  colorTheme?: 'brand' | 'amber';
  tiers?: RechargeTierItem[];
  onChange?: (tiers: RechargeTierItem[]) => void;
  unit?: string;
  readonly?: boolean;
  class?: string;
  onAddTier?: () => void;
  onResetDefault?: () => void;
  resetText?: string;
  resetTitle?: string;
  resetDesc?: string;
  extraHeader?: JSX.Element;
  enabled?: boolean;
  disabledNotice?: string;
}
