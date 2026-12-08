/**
 * MediaCube3D/types.ts — 3D 立体媒体魔方组件类型契约与算法定义
 * 严格控制在 300 行以内
 */
import type { JSX } from '../../utils/solidCompat';

export type MediaCubeFaceId = 'front' | 'right' | 'back' | 'left' | 'top' | 'bottom';

export const CUBE_FACE_IDS: MediaCubeFaceId[] = ['front', 'right', 'back', 'left', 'top', 'bottom'];

export interface MediaCubeFaceConfig {
  /** 面的唯一标识 */
  face: MediaCubeFaceId;
  /** 该面对应的封面底图（若未指定则自动按算法从全局 covers 中派生） */
  coverUrl?: string;
  /** 标题 */
  title?: string;
  /** 副标题 */
  subtitle?: string;
  /** 播放时是否叠加毛玻璃遮罩（默认 false，保持封面可见） */
  blurOnPlay?: boolean;
  /** 毛玻璃模糊强度 (px)，默认 16 */
  blurAmount?: number;
  /** 播放时半透明遮罩背景色，默认 rgba(15, 15, 22, 0.65) */
  overlayColor?: string;
  /** 自定义面的插槽内容 (Slot) */
  slot?: JSX.Element;
  /** 单独边框发光色 */
  borderColor?: string;
}

export interface MediaCube3DProps {
  /**
   * 封面图片源：
   * - 传 1 张：6 个面均自适应使用此图
   * - 传 2 张：前 2 面使用，剩余 4 面复用最后一张
   * - 传 N 张 (最多 6 张)：前 N 面依序使用，未指定的面全部复用最后一张
   */
  covers: string | string[];
  /** 当前是否处于播放中状态（驱动自动旋转、音律脉冲震颤、以及各面自动切换为毛玻璃） */
  isPlaying?: boolean;
  /** 魔方尺寸 (px)，默认 280 */
  size?: number;
  /** 是否开启自动旋转（播放时加速，暂停时微动悬浮），默认 true */
  autoRotate?: boolean;
  /** 旋转基础速度倍率，默认 1.0 */
  rotateSpeed?: number;
  /** 音频能量/节奏强度 (0 ~ 1.0)，随音乐节拍驱动魔方呼吸跳动与微旋转脉冲 */
  rhythmEnergy?: number;
  /** 透视距离 (px)，默认 1200 */
  perspective?: number;
  /** 是否显示底座全息光环，默认 true */
  showGlow?: boolean;
  /** 是否显示面四角装饰光点，默认 false */
  showCornerAnchors?: boolean;
  /** 是否显示魔方各面外描边，默认 false */
  showFaceBorder?: boolean;
  /** 主题霓虹发光色，默认 var(--brand, #e11d48) */
  glowColor?: string;
  /** 六个面的深度配置映射 */
  faces?: Partial<Record<MediaCubeFaceId, Partial<MediaCubeFaceConfig>>>;
  /** 六个面的快捷语法糖插槽映射 */
  slots?: Partial<Record<MediaCubeFaceId, JSX.Element>>;
  /** 组件激活状态（支持 KeepAlive 保活休眠） */
  active?: boolean | (() => boolean);
  /** 点击某个面时的回调 */
  onClickFace?: (face: MediaCubeFaceId, e: MouseEvent) => void;
  /** 是否允许鼠标/手势拖拽旋转魔方观察各个面，默认 true */
  interactive?: boolean;
  /** 外部容器 class */
  class?: string;
  /** 外部容器 style */
  style?: JSX.CSSProperties | string;
}

/**
 * 核心分配算法：
 * 传入 1 张：6 面全用
 * 传入 2 张：前 2 面使用，后 4 面用最后一张
 * 传入 N 张：前 N 面使用，其余面全部使用传入的最后一张
 */
export function resolveCubeFaceCovers(covers: string | string[]): Record<MediaCubeFaceId, string> {
  const rawList = (Array.isArray(covers) ? covers : [covers])
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0);

  if (rawList.length === 0) {
    const empty = '';
    return { front: empty, right: empty, back: empty, left: empty, top: empty, bottom: empty };
  }

  const last = rawList[rawList.length - 1];

  return {
    front: rawList[0] || last,
    right: rawList[1] || last,
    back: rawList[2] || last,
    left: rawList[3] || last,
    top: rawList[4] || last,
    bottom: rawList[5] || last,
  };
}
