import { omit, JSX } from '../utils/solidCompat';
export interface IconProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** UnoCSS 图标 class，如 'i-carbon-close' */
  name: string;
}

/**
 * Icon 原子组件
 * 
 * 简单包装 Iconify 图标类，用于在 JSX 中以组件形式调用。
 * 支持所有标准的 HTML 属性（class, style, title 等）。
 */
export function Icon(props: IconProps) {
  const others = omit(props, 'name', 'class');
  
  return (
    <span 
      class={`${props.name} inline-block shrink-0 ${props.class || ''}`} 
      {...others} 
    />
  );
}
