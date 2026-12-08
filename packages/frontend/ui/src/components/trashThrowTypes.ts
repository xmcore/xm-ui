import type { JSX } from 'solid-js';

export interface TrashThrowButtonProps {
  /** 按钮显示文案（icon 模式下仅作 aria-label 与 title） */
  label?: string;
  /** 目标元素选择器（如 "#card-1"），优先级低于 targetEl */
  targetSelector?: string;
  /** 直接传入目标 DOM 元素引用 */
  targetEl?: HTMLElement | (() => HTMLElement | undefined);
  /** 若未找到目标 DOM，用于生成默认飞入胶囊的标签文字 */
  fallbackGhostText?: string;
  /** 按钮形态：icon（纯图标按钮）| pill（胶囊按钮）| soft（浅红柔和按钮） */
  variant?: 'icon' | 'pill' | 'soft';
  /** 尺寸，默认锁定 sm */
  size?: 'sm' | 'md' | 'lg';
  /** 抛物线飞行时长（毫秒），默认 540 */
  duration?: number;
  /** 抛物线拱起高度（像素），默认 72 */
  arcHeight?: number;
  /** 可选气泡二次确认标题；传入时点击先弹 Popconfirm，确认后执行投掷入桶动画 */
  confirmTitle?: string;
  /** 二次确认描述 */
  confirmDescription?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 点击时立即触发（动画开始前） */
  onClick?: (e: MouseEvent) => void;
  /** 元素投入垃圾桶瞬间触发（推荐在此执行实际数据删除） */
  onDelete?: () => void | Promise<void>;
  /** 额外类名 */
  class?: string;
  /** 自定义内容 */
  children?: JSX.Element;
}

export interface FlyingGhost {
  id: number;
  html: string;
  width: number;
  height: number;
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
}

export interface TrashSpark {
  id: number;
  dx: number;
  dy: number;
  color: string;
}
