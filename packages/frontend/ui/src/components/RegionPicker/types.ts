export interface RegionNode {
  code: string;
  name: string;
  level: number; // 1:省, 2:市, 3:区/县, 4:镇/街, 5:村
  children?: RegionNode[];
  isLeaf?: boolean;
}

export const LEVEL_LABELS: Record<number, string> = {
  1: '省份',
  2: '城市',
  3: '区/县',
  4: '镇/街道',
  5: '村/社区'
};

export interface RegionPickerProps {
  /** 当前选中的完整路径或最终代码 */
  value?: string;
  /** 选中回调：返回代码、名称及完整路径 */
  onChange?: (code: string, name: string, path: RegionNode[]) => void;
  /** 可选：最大深度，默认 5 */
  maxLevel?: number;
  /** 占位符 */
  placeholder?: string;
  /** 按钮尺寸：'sm' | 'md' | 'lg'，默认 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** 视觉风格：'light' | 'dark' | 'glass' */
  variant?: 'light' | 'dark' | 'glass';
  /** 是否显示清除按钮 */
  clearable?: boolean;
  /** 是否内嵌显示（不使用下拉框） */
  inline?: boolean;
  /** 内置提示标签（如“地区:”），显示在值之前，用于紧凑布局 */
  prompt?: string;
  /** 是否在每次选择（即使非叶子节点）时都触发 onChange */
  changeOnSelect?: boolean;
}
