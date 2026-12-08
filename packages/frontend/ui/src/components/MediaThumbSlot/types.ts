import type { JSX } from '../../utils/solidCompat';

export interface MediaThumbItem {
  id?: string;
  /** 可直接展示的图片地址；视频可留空，由 kind 决定占位图标 */
  src?: string;
  name?: string;
  kind?: 'image' | 'video';
  tooltip?: JSX.Element | string;
}

export interface MediaThumbSlotProps {
  items?: MediaThumbItem[];
  /** 胶囊右侧文案，如「短视频」「图片」 */
  label?: string;
  emptyIcon?: string;
  emptyTooltip?: string;
  /** 最多露出的缩略图数，超出显示 +N，默认 3 */
  max?: number;
  /** 胶囊高度，默认 32 */
  height?: number;
  disabled?: boolean;
  onClick?: () => void;
  class?: string;
}
