/**
 * realTasks.ts — 真实目录 C:/d/电影 数据集全量聚合入口
 * 严格遵循单文件 ≤ 300 行死锁红线与禁止模拟数据标准 (Rule 9, 35)
 */

import { DownloadTaskItem } from './types'
import { REAL_INCOMPLETE_TASKS } from './realIncompleteTasks'
import { REAL_COMPLETED_TASKS } from './realCompletedTasks'

export const REAL_DOWNLOAD_TASKS: DownloadTaskItem[] = [
  ...REAL_INCOMPLETE_TASKS,
  ...REAL_COMPLETED_TASKS,
]

// 兼容并彻底替换 DEMO_DOWNLOAD_TASKS 为真实数据
export const DEMO_DOWNLOAD_TASKS = REAL_DOWNLOAD_TASKS
