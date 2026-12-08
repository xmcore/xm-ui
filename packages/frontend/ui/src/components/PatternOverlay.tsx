import { JSX, merge, Show } from '../utils/solidCompat';
export interface PatternOverlayProps {
  /** 渲染的纹理类型 */
  pattern?: 'stripes' | 'grid' | 'dots';
  /** 颜色，如 '#f59e0b', 'rgba(245,158,11,0.2)' 或者是 CSS Variable */
  color?: string;
  /** 全局透明度 */
  opacity?: number;
  /** 遮罩方向，用于实现纹理羽化消散效果 */
  mask?: 'bottom' | 'top' | 'none';
  /** 纹理尺寸，如 '60px 60px' */
  size?: string;
  class?: string;
  style?: JSX.CSSProperties;
}

/**
 * 通用背景纹理引擎
 * 用于为任何区块/卡片附加细微的高级感铺底纹理。
 */
export function PatternOverlay(props: PatternOverlayProps) {
  const merged = merge({ pattern: 'stripes', opacity: 0.1, mask: 'none', color: 'rgba(0,0,0,0.1)' }, props);

  const getBgImage = () => {
    switch (merged.pattern) {
      case 'grid':
        return `linear-gradient(to right, ${merged.color} 1px, transparent 1px), linear-gradient(to bottom, ${merged.color} 1px, transparent 1px)`;
      case 'dots':
        return `radial-gradient(${merged.color} 1px, transparent 1px)`;
      case 'stripes':
      default:
        // 渲染 45度斜线
        return `repeating-linear-gradient(45deg, ${merged.color} 0px, ${merged.color} 1px, transparent 1px, transparent 12px)`;
    }
  };

  const getMaskImage = () => {
    if (merged.mask === 'bottom') return 'linear-gradient(to bottom, rgba(0,0,0,1) 40%, transparent 100%)';
    if (merged.mask === 'top') return 'linear-gradient(to top, rgba(0,0,0,1) 40%, transparent 100%)';
    return undefined;
  };

  return (
    <div 
      class={`absolute inset-0 z-0 pointer-events-none ${merged.class || ''}`}
      style={{
        "background-image": getBgImage(),
        "background-size": merged.size || (merged.pattern === 'grid' ? '24px 24px' : merged.pattern === 'dots' ? '12px 12px' : 'auto'),
        "opacity": merged.opacity,
        ...(getMaskImage() ? { "mask-image": getMaskImage(), "-webkit-mask-image": getMaskImage() } : {}),
        ...typeof merged.style === 'object' ? merged.style : {}
      }} 
    />
  );
}
