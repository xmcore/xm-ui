/**
 * demoTasks.ts — 真实目录 C:/d/电影 数据集入口（彻底替代模拟假数据，100% 真实本地文件）
 * 包含 12 组迅雷未完成任务与 85 组已完成真实影视/软件文件
 * 严格遵循单文件 ≤ 300 行死锁红线与全真视觉规约 (Rule 9, 35)
 */

export {
  REAL_DOWNLOAD_TASKS as DEMO_DOWNLOAD_TASKS,
  REAL_DOWNLOAD_TASKS,
} from './realTasks'
export { REAL_INCOMPLETE_TASKS } from './realIncompleteTasks'
export { REAL_COMPLETED_TASKS } from './realCompletedTasks'
