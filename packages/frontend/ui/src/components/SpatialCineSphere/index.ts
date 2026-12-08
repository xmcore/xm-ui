/**
 * SpatialCineSphere 导出入口
 */
export { SpatialCineSphere } from './SpatialCineSphere'
export type {
  SpatialCineSphereProps,
  CineSphereItem,
  SpatialHitBoxPayload,
} from './types'
export {
  computeFibonacciSphereNodes,
  extractHitBoxesFromDoms,
} from './math'
export {
  syncSpatialHitBoxesToRust,
  cancelPendingSpatialSync,
  setSpatialInteractive,
  toggleDesktopSpatialOverlay,
  isTauriEnvironment,
} from './spatialBridge'
