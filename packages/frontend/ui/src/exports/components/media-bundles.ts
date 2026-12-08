// 下载、博弈、轮播等重导出（从 media.ts 拆出以遵守单文件 300 行上限）
// cloudOffline 系列是会员云端加速的内部服务（依赖内部下载 API 与产品标识），
// 已移入 '@xmcore/ui/ecosystem'，不随公开 npm 包分发。

export {
  DownloadFilterBar,
  type DownloadFilterBarProps,
} from '../../components/DownloadFilterBar'
export {
  PokerCard,
  PokerBoard,
  OddsMeter,
  DecisionBadge,
  type PokerCardProps,
  type PokerBoardProps,
  type OddsMeterProps,
  type DecisionBadgeProps,
  type ActionType,
  type CardData,
} from '../../components/Poker'
export {
  KineticStreamWall,
  type KineticStreamWallProps,
  type KineticStreamItem,
  KineticStreamEngine,
  GLOBAL_IMAGE_CACHE,
  preloadStreamImages,
} from '../../components/KineticStreamWall'
// SpatialCineSphere 依赖 three.js（可选 peer），已移入子路径入口 '@xmcore/ui/fx'
export {
  DesktopWrapAroundRibbon,
  type DesktopWrapAroundRibbonProps,
  type RibbonMediaItem,
  computeWrapAroundNodes,
  buildCurvedMeshSlots,
  type RibbonNode3D,
  type RibbonSlot3D,
} from '../../components/DesktopWrapAroundRibbon'
export { MediaCard, type MediaCardProps, type MediaCardData } from '../../components/MediaCard'
export { MediaGrid, type MediaGridProps } from '../../components/MediaGrid'