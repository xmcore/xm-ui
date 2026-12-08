import type { JSX } from '../../utils/solidCompat';

export interface KeepAliveViewProps<K extends string = string> {
  /** 当前激活视图的 Key */
  activeKey: K;
  /** 视图懒加载工厂函数字典：只有在对应的 Key 首次被激活时才调用工厂创建，彻底消除启动期全量 DOM 挂载消耗 */
  views: Record<K, () => JSX.Element>;
  /** 外层容器 Class 类名 */
  class?: string;
  /** 外层容器内联样式 */
  style?: JSX.CSSProperties | string;
  /** 当 activeKey 未匹配任何视图时的兜底呈现 */
  fallback?: JSX.Element;
  /** 每个保活视图包裹层的自定义类名函数或固定字符串 */
  viewClass?: string | ((key: K, isActive: boolean) => string);
  /** 激活状态改变回调 */
  onActiveChange?: (key: K) => void;
}

export interface KeepAliveContextValue {
  /** 当前组件在 KeepAlive 容器中是否处于前台激活状态 */
  isActive: () => boolean;
}
