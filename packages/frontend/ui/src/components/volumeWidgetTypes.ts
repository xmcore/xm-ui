export interface VolumeWidgetProps {
  volume?: number;
  isMuted?: boolean;
  onVolumeChange?: (volume: number) => void;
  onToggleMute?: () => void;
  storageKey?: string;
  mutedStorageKey?: string;
  defaultVolume?: number;
  defaultMuted?: boolean;
  syncAcrossTabs?: boolean;
  orientation?: 'vertical' | 'horizontal';
  mode?: 'popover' | 'inline';
  step?: number;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  showPercent?: boolean;
  brandColor?: string;
  /** 悬浮面板：light 生态浅色（默认）| glass 深色磨砂（仅 dark/transparent 播控条） */
  popupVariant?: 'light' | 'glass';
  class?: string;
  /** 喇叭颜色。桌面壁纸上与同一条播控的其它图标对齐 */
  iconColor?: string;
}

export const POPUP_GLASS_STYLE = { background: 'linear-gradient(145deg, rgba(22, 27, 40, 0.94) 0%, rgba(15, 20, 32, 0.90) 100%)', border: '1px solid rgba(255, 255, 255, 0.16)', 'box-shadow': '0 16px 42px 0 rgba(0, 0, 0, 0.65), inset 0 1px 0 0 rgba(255, 255, 255, 0.18)' };
export const POPUP_LIGHT_STYLE = { background: '#ffffff', border: '1px solid #e5e7eb', 'box-shadow': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.08)' };
