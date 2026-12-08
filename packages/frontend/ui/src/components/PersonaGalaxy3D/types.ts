/**
 * @file types.ts
 * @description PersonaGalaxy3D 朋友圈社交 3D 动态画像星云类型定义
 * 遵循单文件 ≤ 300 行死锁红线规范。
 */

export interface GalaxyDimensionItem {
  key: string;
  name: string;
  score: number; // 0 ~ 100
  tag: string;
  evidence: string;
  evidenceMoments?: Array<{
    momentId: string;
    content: string;
    publishTime: number;
    likesCount?: number;
    commentsCount?: number;
    mediaUrls?: string[];
  }>;
  confidence?: number;
  color?: string;
  icon?: string;
}

export interface GalaxyAdvice {
  tonePreference?: string;
  taboos?: string[];
  iceBreakingTopic?: string;
  closingStrategy?: string;
}

export interface PersonaGalaxyData {
  userId: string;
  nickname: string;
  avatarUrl?: string;
  intentLevel?: 'High' | 'Medium' | 'Low' | string;
  analyzedCount?: number;
  dimensions: GalaxyDimensionItem[];
  advice?: GalaxyAdvice;
  updatedAt?: number;
}

export interface PersonaGalaxy3DProps {
  data: PersonaGalaxyData | null;
  selectedKey?: string | null;
  onSelectDimension?: (item: GalaxyDimensionItem) => void;
  width?: number | string;
  height?: number | string;
  class?: string;
  dark?: boolean;
  /** 右上角操作区插槽 (如聚合的即时透视、视角复位、全屏视界等图标工具栏) */
  actions?: any;
  /** 暴露内部引擎视角复位等方法给外部调用 */
  onResetRef?: (resetFn: () => void) => void;
}

export interface OrbitNode3D {
  item: GalaxyDimensionItem;
  angle: number;
  radius: number;
  speed: number;
  x: number;
  y: number;
  z: number;
  screenX: number;
  screenY: number;
  scale: number;
  alpha: number;
  hovered: boolean;
}
