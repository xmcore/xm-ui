import type { Accessor } from '../utils/solidCompat';

/** 头像右下角状态：建档勾 / 未建档叉 */
export type CoverFlowProfileState = 'profiled' | 'unprofiled';

export interface CoverFlowPickerOption {
  value: string;
  /** 主标题（条目下方短文案） */
  label: string;
  /** 悬浮详情（默认与 label 相同） */
  description?: string;
  imageSrc?: string;
  /** 无头像时的 Uno 图标类名 */
  icon?: string;
  /** 头像右下角勾叉；不传则不渲染 */
  profileState?: CoverFlowProfileState;
  /** 勾叉含义说明（Tooltip） */
  stateHint?: string;
}

export interface CoverFlowPickerProps {
  options: CoverFlowPickerOption[] | Accessor<CoverFlowPickerOption[]>;
  value: string | Accessor<string>;
  onChange: (value: string) => void;
  label?: string;
  class?: string;
  /** 是否显示左右步进按钮，默认 true */
  showSteppers?: boolean;
  /** 去掉头像轨道的圆角边框与白底（全屏工作台等场景） */
  frameless?: boolean;
}
