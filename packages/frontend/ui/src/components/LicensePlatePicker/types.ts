export interface LicensePlatePickerProps {
  /** 当前车牌值，如 "粤B·88888" */
  value?: string;
  /** 变更回调 */
  onChange?: (value: string) => void;
  /** 尺寸：'sm' | 'md' | 'lg'，默认 'md' */
  size?: 'sm' | 'md' | 'lg';
  /** 视觉风格：'light' | 'dark' | 'glass' */
  variant?: 'light' | 'dark' | 'glass';
  /** 是否禁用 */
  disabled?: boolean;
  /** 占位提示 */
  placeholder?: string;
  /** 是否隐藏地图，只保留键盘输入 */
  hideMap?: boolean;
  /** 是否为必填项 */
  required?: boolean;
  /** 初始默认车牌属地：'CN' (中国大陆) | 'HK' (中国香港) | 'MO' (中国澳门)，默认 'CN' */
  region?: 'CN' | 'HK' | 'MO';
  /** 市级选择默认展示模式：'map' (地图点选) | 'list' (列表点选)，默认 'map' */
  defaultCitySelectMode?: 'map' | 'list';
}

export interface CityGeoFeature {
  adcode: string;
  name: string;
  path: string;
  letter: string;
  textX: number;
  textY: number;
}
