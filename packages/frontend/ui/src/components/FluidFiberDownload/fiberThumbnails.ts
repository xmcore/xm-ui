/**
 * fiberThumbnails.ts — 全息光纤任务一览图与高质感多媒体微拟物视觉渲染桥接
 * 全量对齐并复用 @xmcore/ui 沉淀之公共乐高零件：MediaCoverView/UniversalThumbnailView
 * 严格遵循单文件 ≤ 300 行死锁红线与消除重复造轮子规范 (Rule 9, 35)
 */

export {
  detectTaskFileType,
  getTaskThumbnailImage,
  renderTaskThumbnailPreview,
  resolveTaskThumbnailUrl,
  type TaskFileType,
  type TaskFileTypeMeta,
} from '../MediaCoverView/UniversalThumbnailView'
