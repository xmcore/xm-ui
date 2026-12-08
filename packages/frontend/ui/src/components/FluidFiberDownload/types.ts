/**
 * types.ts — 超感 3D 玻璃光纤与中心全息旋转控制圆盘类型系统
 * 遵循单文件 ≤ 300 行死锁红线与乐高公共零件沉淀规范 (Rule 9, 35)
 */

export type FiberStatus = 'dormant' | 'downloading' | 'completed' | 'paused' | 'failed'
export type DiscControlSector = 'none' | 'all' | 'downloading' | 'paused' | 'completed' | 'new' | 'search' | 'audio'

export interface FiberPoint3D {
  x: number
  y: number
  z: number
  px: number // 投影屏幕 X
  py: number // 投影屏幕 Y
  t: number  // 沿曲线参数 0.0 ~ 1.0
}

export interface Fiber3D {
  id: string
  index: number
  points: FiberPoint3D[]
  totalLength: number
  baseAngle: number // 从中心圆盘喷射的角度
  depth: number     // 基础深度 Z
  thickness: number // 线宽
  status: FiberStatus
  progress: number  // 0.0 ~ 1.0 动态推进进度
  displayProgress?: number // 平滑跟跑动画显示进度
  taskId?: string
  filename?: string
  savePath?: string
  speedBps?: number
  totalBytes?: number
  downloadedBytes?: number
  glowHue: number
  activeGlow: number    // 当前辉光强度 0.0 ~ 1.0
  hoverGlow: number     // 鼠标掠过局部高能激活
  isHovered: boolean    // 是否被鼠标精准悬中选中（单根高亮放大）
  photonOffset: number  // 脉冲光波流动相位
  pulseSpeed: number    // 脉冲速度
  targetTask?: DownloadTaskItem
}

export interface CentralControlDisc {
  x: number
  y: number
  radius: number
  innerRadius: number
  rotation: number
  pulsePhase: number
  hoveredSector: DiscControlSector
  activeFilter: string
  tilt: number
  allCount: number
  downloadingCount: number
  pausedCount: number
  completedCount: number
  searchText: string
  searchFocused: boolean
  cursorTimer: number
  audioEnabled: boolean
}

// 保持别名兼容
export type PortalEmitter = CentralControlDisc

export interface DownloadTaskItem {
  id: string
  filename: string
  save_path: string
  status: 'pending' | 'downloading' | 'paused' | 'muxing' | 'completed' | 'failed' | string
  downloaded_bytes: number
  total_bytes: number
  speed: number
  error_message?: string | null
  url?: string
  cover_url?: string | null
}

export interface FluidFiberDownloadProps {
  tasks: DownloadTaskItem[]
  onStartTask?: (id: string) => void
  onPauseTask?: (id: string) => void
  onDeleteTask?: (id: string, deleteFile: boolean) => void
  onOpenFile?: (task: DownloadTaskItem) => void
  onPreviewTask?: (task: DownloadTaskItem) => void
  onOpenFolder?: (task: DownloadTaskItem) => void
  onNewTaskClick?: () => void
  onRetryTask?: (id: string) => void
  class?: string
}
