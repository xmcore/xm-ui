/** 星图 / 网线会话可视化 — 公共契约类型 */

export type NervePhase = 'idle' | 'shooting' | 'locked' | 'flowing' | 'retracting'

export type NerveQuality = 'good' | 'fair' | 'poor'

export type AssistVisualMode = 'idle' | 'hosting' | 'connecting' | 'connected'

/** 地球上的 presence 锚点（粗定位 lat/lng，局域网可用 isLan + 相对本机排布） */
export interface StarMapPresenceNode {
  id: string
  label: string
  lat: number
  lng: number
  isOnline?: boolean
  isCurrent?: boolean
  isLan?: boolean
  city?: string
  coarseRegion?: string
}

/** 一条可视化网线（两端为节点 id） */
export interface NerveLinkSpec {
  id: string
  fromId: string
  toId: string
  phase: NervePhase
  quality?: NerveQuality
  /** shooting / retracting 进度 0~1 */
  progress?: number
}

export type GlobePowerMode = 'full' | 'eco'

export interface RemoteGlobeEngineOptions {
  /** 品牌主色（CSS hex），默认读取失败时用青蓝 */
  brandColor?: string
  /** 地球半径（场景单位） */
  radius?: number
  /** 是否允许拖转 */
  interactive?: boolean
  /** 自动慢旋 */
  autoRotate?: boolean
  /** full=高品质；eco=采屏并发/低配降粒子与像素比 */
  powerMode?: GlobePowerMode
  /** 沉浸铺满：拉近镜头 + 科技轨环 */
  immersive?: boolean
}

export const NERVE_QUALITY_COLOR: Record<NerveQuality, string> = {
  good: '#10b981',
  fair: '#f59e0b',
  poor: '#ef4444',
}
