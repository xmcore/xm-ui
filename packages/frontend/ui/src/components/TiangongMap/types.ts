export interface TiangongMapProps {
  /** 地图中心 [longitude, latitude] */
  center?: [number, number];
  /** 缩放级别 (0-22) */
  zoom?: number;
  /** 地图中国风主题：'dark' (玄墨) | 'light' (宣纸)，默认 'dark' */
  theme?: 'dark' | 'light';
  /** 子组件（如 TiangongMarker, TiangongGeocoder） */
  children?: any;
}

export interface TiangongMarkerProps {
  /** 坐标 [longitude, latitude] */
  position: [number, number];
  /** 弹窗内容 */
  popup?: string;
  /** 标记颜色 */
  color?: string;
  /** 点击回调 */
  onClick?: () => void;
}

export interface TiangongGeocoderProps {
  /** 选中结果回调 */
  onSelect?: (result: { lat: number; lon: number; name: string }) => void;
  /** 占位文字 */
  placeholder?: string;
}
