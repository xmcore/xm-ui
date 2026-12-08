/** 卡片布局：tile 紧凑宫格 | panel 宽幅描述卡 | row 列表行 */
import type { JSX } from '@solidjs/web';
export type ChoiceSelectLayout = 'tile' | 'panel' | 'row';

export interface ChoiceSelectCardProps {
  selected?: boolean;
  /** 角标「推荐」等，选中后自动隐藏以免与勾选重叠 */
  recommended?: boolean;
  recommendLabel?: string;
  locked?: boolean;
  disabled?: boolean;
  layout?: ChoiceSelectLayout;
  onClick?: () => void;
  class?: string;
  /** row：右侧自定义控件（设置钮、锁定标签等），勾选在末位自动补齐 */
  trailing?: JSX.Element;
  showCheck?: boolean;
  /** IndustryPicker 滚动定位锚点 */
  pickerItemId?: string;
  children: JSX.Element;
}

export interface ChoiceSelectGridProps {
  children: JSX.Element;
  class?: string;
  /** 预设列：compact=原型宫格 | panel=口径双列 | dense=更密 */
  preset?: 'compact' | 'panel' | 'dense';
}