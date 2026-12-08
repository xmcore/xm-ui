/**
 * UniversalDownloadMagnetTree.tsx — 迅雷同款磁力文件树（根目录 + 集数勾选）
 */

import { Component, Show, For, createMemo, createSignal } from 'solid-js'
import { Checkbox } from './Checkbox'
import { Tag } from './Tag'
import { Button } from './Button'
import { IconButton } from './IconButton'
import {
  UniversalMediaMeta,
  MediaFileEntry,
  formatBytes,
  fileExtIcon,
} from './universalDownloadMeta'

export interface UniversalDownloadMagnetTreeProps {
  meta: UniversalMediaMeta
  selectedNames: string[]
  onToggleFile: (name: string, checked: boolean) => void
  onToggleAll: (checked: boolean) => void
  filesLoading?: boolean
}

const fileExt = (name: string) => {
  const i = name.lastIndexOf('.')
  if (i < 0 || i === name.length - 1) return ''
  return name.slice(i + 1).toLowerCase()
}

const isVideo = (name: string) => /\.(mp4|mkv|avi|mov|flv|wmv|ts|webm|m2ts)$/i.test(name)

/** 推导根目录名：种子内公共前缀夹，否则用资源标题 */
export const resolveMagnetRootName = (meta: UniversalMediaMeta, files: MediaFileEntry[]) => {
  const paths = files.map((f) => (f.path || f.name).replace(/\\/g, '/'))
  const withSlash = paths.filter((p) => p.includes('/'))
  if (withSlash.length === paths.length && paths.length > 0) {
    const roots = paths.map((p) => p.split('/')[0])
    if (roots.every((r) => r === roots[0]) && roots[0]) return roots[0]
  }
  return meta.title || 'BT 资源'
}

export const UniversalDownloadMagnetTree: Component<UniversalDownloadMagnetTreeProps> = (props) => {
  const [expanded, setExpanded] = createSignal(true)
  const [videoOnly, setVideoOnly] = createSignal(false)

  const allFiles = createMemo(() => {
    if (props.meta.files && props.meta.files.length > 0) return props.meta.files
    return [{
      name: props.meta.title,
      sizeBytes: props.meta.totalSizeBytes ?? props.meta.qualities?.[0]?.sizeBytes,
    }] as MediaFileEntry[]
  })

  const visibleFiles = createMemo(() => {
    const list = allFiles()
    return videoOnly() ? list.filter((f) => isVideo(f.name)) : list
  })

  const rootName = createMemo(() => resolveMagnetRootName(props.meta, allFiles()))
  const totalSize = createMemo(() => {
    const sum = allFiles().reduce((a, f) => a + (f.sizeBytes || 0), 0)
    return sum > 0 ? sum : props.meta.totalSizeBytes
  })
  const selectedCount = createMemo(() =>
    allFiles().filter((f) => props.selectedNames.includes(f.name)).length,
  )
  const selectedBytes = createMemo(() =>
    allFiles()
      .filter((f) => props.selectedNames.includes(f.name))
      .reduce((a, f) => a + (f.sizeBytes || 0), 0),
  )
  const allChecked = createMemo(() => {
    const list = allFiles()
    return list.length > 0 && list.every((f) => props.selectedNames.includes(f.name))
  })

  const selectOnly = (name: string) => {
    props.onToggleAll(false)
    props.onToggleFile(name, true)
  }

  return (
    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <Checkbox checked={allChecked()} onChange={(v) => props.onToggleAll(v)} label="全选" class="text-xs" />
          <span class="text-[11px] text-[var(--text-muted)]">
            已选 {selectedCount()}/{allFiles().length} 个文件
            <Show when={selectedBytes() > 0}>，共 {formatBytes(selectedBytes())}</Show>
          </span>
        </div>
        <Checkbox checked={videoOnly()} onChange={setVideoOnly} label="视频" class="text-xs" />
      </div>

      <div class="rounded-xl border border-[var(--border)] overflow-hidden bg-white">
        <Show
          when={!props.filesLoading}
          fallback={
            <div class="flex flex-col items-center justify-center gap-2 py-8 text-xs text-[var(--text-muted)]">
              <span class="i-carbon-circle-dash animate-spin text-lg text-[var(--brand)]" />
              <span>正在获取文件列表…</span>
            </div>
          }
        >
          <div class="flex items-center gap-1.5 px-2 py-2.5 bg-[var(--brand-10)] border-b border-[var(--border)]">
            <IconButton
              size="xs"
              variant="ghost"
              icon={expanded() ? 'i-carbon-chevron-down' : 'i-carbon-chevron-right'}
              title={expanded() ? '折叠' : '展开'}
              onClick={() => setExpanded(!expanded())}
            />
            <Checkbox checked={allChecked()} onChange={(v) => props.onToggleAll(v)} class="shrink-0" />
            <span class="i-carbon-folder text-[var(--brand)] text-base shrink-0" />
            <Tag type="brand" variant="solid" class="text-[9px] py-0 px-1 font-bold shrink-0">BT</Tag>
            <span class="flex-1 min-w-0 text-xs font-bold text-[var(--text-primary)] truncate" title={rootName()}>
              {rootName()}
            </span>
            <span class="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums shrink-0 pr-1">
              {formatBytes(totalSize()) || '—'}
            </span>
          </div>

          <Show when={expanded()}>
            {/* 固定高度：仅集数区滚动，外层弹窗 Body 禁止出滚动条 */}
            <div class="h-[200px] overflow-y-auto overflow-x-hidden xm-scrollbar overscroll-contain">
              <For keyed={false} each={visibleFiles()}>
                {(file) => (
                  <div class="group flex items-stretch border-t border-[var(--border)] hover:bg-[#f8fafc] transition-colors">
                    {/* 折叠箭头列 + 竖线导轨 */}
                    <div class="w-8 shrink-0 relative flex justify-center">
                      <div class="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-[rgba(var(--brand-rgb),0.28)]" />
                      <div class="absolute left-1/2 top-1/2 w-3 h-px -translate-y-1/2 bg-[rgba(var(--brand-rgb),0.28)]" />
                    </div>
                    {/* 越过根行复选框列，使子集缩进到文件夹图标下方 */}
                    <div class="w-6 shrink-0" aria-hidden="true" />
                    <div class="flex-1 min-w-0 flex items-center gap-2 py-2 pr-2.5">
                      <Checkbox
                        checked={props.selectedNames.includes(file().name)}
                        onChange={(v) => props.onToggleFile(file().name, v)}
                        class="shrink-0"
                      />
                      <span class={`${fileExtIcon(file().name)} text-[var(--brand)] shrink-0 text-sm`} />
                      <span
                        class="flex-1 min-w-0 text-xs font-medium text-[var(--text-primary)] truncate"
                        title={file().path || file().name}
                      >
                        {file().name}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        class="!text-[10px] !px-1 !py-0 opacity-0 group-hover:opacity-100 text-[var(--brand)] shrink-0 h-auto min-h-0"
                        onClick={() => selectOnly(file().name)}
                      >
                        仅选此项
                      </Button>
                      <Show when={fileExt(file().name)}>
                        <Tag type="default" variant="soft" class="text-[9px] py-0 px-1.5 shrink-0">
                          {fileExt(file().name)}
                        </Tag>
                      </Show>
                      <span class="text-[11px] text-[var(--text-muted)] font-semibold tabular-nums w-16 text-right shrink-0">
                        {formatBytes(file().sizeBytes) || '—'}
                      </span>
                    </div>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>
      </div>
    </div>
  )
}
