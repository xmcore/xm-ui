/**
 * DownloadFilterBar.tsx — 全生态统一下载任务过滤与即时检索栏
 * 遵循单文件 ≤ 300 行死锁红线与全生态单一纯净浅色标准 (铁律 9, 19)
 */

import { Component, createMemo } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Input } from './Input'
import { Button } from './Button'
import { SegmentedControl } from './SegmentedControl'

export interface DownloadFilterBarProps {
  activeFilter: string
  onFilterChange: (filter: string) => void
  searchKeyword: string
  onSearchChange: (keyword: string) => void
  counts?: {
    all: number
    downloading: number
    completed: number
  }
  onNewTask?: () => void
  /** 右侧工具区前置插槽（如视图切换），与「新建下载」同一行融入 */
  trailingExtra?: JSX.Element
}

export const DownloadFilterBar: Component<DownloadFilterBarProps> = (props) => {
  const options = createMemo(() => [
    {
      value: 'all',
      label: '全部',
      badge: typeof props.counts?.all === 'number' ? props.counts.all : undefined,
    },
    {
      value: 'downloading',
      label: '正在下载',
      badge:
        typeof props.counts?.downloading === 'number' ? props.counts.downloading : undefined,
    },
    {
      value: 'completed',
      label: '已完成',
      badge:
        typeof props.counts?.completed === 'number' ? props.counts.completed : undefined,
    },
  ])

  return (
    <div class="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-[var(--border)] bg-[#ffffff] shadow-sm text-xs">
      <SegmentedControl
        size="sm"
        shape="rounded"
        value={props.activeFilter}
        onChange={props.onFilterChange}
        options={options()}
      />

      <div class="flex items-center gap-2 flex-1 min-w-0 justify-end flex-wrap">
        <div class="w-full max-w-[200px] min-w-[140px]">
          <Input
            value={props.searchKeyword}
            onChange={props.onSearchChange}
            placeholder="搜索任务名称..."
            clearable={true}
            size="sm"
            prefixIcon="i-carbon-search"
          />
        </div>

        {props.trailingExtra}

        {props.onNewTask ? (
          <Button variant="primary" size="sm" onClick={props.onNewTask}>
            <span class="i-carbon-add mr-1" /> 新建下载
          </Button>
        ) : null}
      </div>
    </div>
  )
}
