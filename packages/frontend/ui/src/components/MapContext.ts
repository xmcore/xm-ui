import { createContext } from '../utils/solidCompat';
// 地图上下文，用于子组件（如 Marker）获取地图实例
export const MapContext = createContext<{ map: () => any }>();
