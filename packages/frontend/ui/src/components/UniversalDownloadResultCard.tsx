/**
 * UniversalDownloadResultCard.tsx — 解析结果预览（迅雷级：根目录树 + Hash 收纳）
 */

import { Component, Show, createMemo } from 'solid-js'
import { Card } from './Card'
import { Tag } from './Tag'
import { IconButton } from './IconButton'
import { UniversalDownloadMagnetTree, resolveMagnetRootName } from './UniversalDownloadMagnetTree'
import {
  UniversalMediaMeta,
  formatBytes,
  isMagnetMeta,
  getFileTypeMeta,
  getDisplayPlatform,
} from './universalDownloadMeta'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface UniversalDownloadResultCardProps {
  meta: UniversalMediaMeta
  selectedNames: string[]
  onToggleFile: (name: string, checked: boolean) => void
  onToggleAll: (checked: boolean) => void
  filesLoading?: boolean
}

export const UniversalDownloadResultCard: Component<UniversalDownloadResultCardProps> = (props) => {
  const magnet = createMemo(() => isMagnetMeta(props.meta))
  const ft = createMemo(() => getFileTypeMeta(props.meta.title, props.meta.platform))
  const plat = createMemo(() => getDisplayPlatform(props.meta.platform, props.meta.title))
  const sizeText = createMemo(() => {
    const fromMeta = formatBytes(props.meta.totalSizeBytes)
    if (fromMeta) return fromMeta
    return formatBytes(props.meta.qualities?.[0]?.sizeBytes) || ''
  })
  const files = createMemo(() => {
    if (props.meta.files && props.meta.files.length > 0) return props.meta.files
    return [{ name: props.meta.title, sizeBytes: props.meta.totalSizeBytes ?? props.meta.qualities?.[0]?.sizeBytes }]
  })
  const rootName = createMemo(() => resolveMagnetRootName(props.meta, files()))

  const copyHash = async () => {
    const h = props.meta.infoHash
    if (!h || typeof navigator === 'undefined') return
    try { await writeSystemClipboardText(h).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') }) } catch { /* ignore */ }
  }

  return (
    <Card compact bordered class="overflow-hidden">
      <div class="flex items-start gap-3 pb-3 border-b border-[var(--border)]">
        <div class={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${ft().color}`}>
          <span class={`${magnet() ? 'i-carbon-folder' : ft().icon} text-xl`} />
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-[15px] font-bold text-[var(--text-primary)] leading-snug break-all">
            {magnet() ? rootName() : props.meta.title}
          </div>
          <div class="mt-1.5 flex items-center gap-1.5 flex-wrap text-[11px] text-[var(--text-muted)]">
            <Tag type={ft().tagType} variant="soft" class="text-[10px] py-0 px-1.5 font-semibold">
              {plat()}
            </Tag>
            <Show when={sizeText()}>
              <span class="font-semibold text-[var(--text-secondary)]">{sizeText()}</span>
            </Show>
            <Show when={magnet()}>
              <span>·</span>
              <span>{files().length} 个文件</span>
            </Show>
            <Show when={magnet() && props.meta.trackerCount != null && props.meta.trackerCount! > 0}>
              <span>·</span>
              <span>{props.meta.trackerCount} Tracker</span>
            </Show>
            <Show when={!props.filesLoading}>
              <span class="inline-flex items-center gap-1 text-emerald-600 font-semibold ml-auto">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                已就绪
              </span>
            </Show>
          </div>
          <Show when={magnet() && props.meta.infoHash}>
            <div class="mt-1.5 flex items-center gap-1 text-[10px] text-[var(--text-muted)] font-mono">
              <span class="truncate" title={props.meta.infoHash}>Hash {props.meta.infoHash}</span>
              <IconButton
                size="sm"
                variant="ghost"
                icon="i-carbon-copy"
                title="复制 InfoHash"
                class="!w-6 !h-6 shrink-0"
                onClick={() => void copyHash()}
              />
            </div>
          </Show>
        </div>
      </div>

      <Show when={!magnet() && props.meta.coverUrl}>
        <div class="mt-3 flex gap-3">
          <img
            src={props.meta.coverUrl}
            alt=""
            class="w-24 h-16 rounded-lg object-cover border border-[var(--border)]"
          />
          <Show when={props.meta.uploader}>
            <div class="text-xs text-[var(--text-muted)] self-center">{props.meta.uploader}</div>
          </Show>
        </div>
      </Show>

      <Show when={magnet()}>
        <div class="mt-3">
          <UniversalDownloadMagnetTree
            meta={props.meta}
            selectedNames={props.selectedNames}
            onToggleFile={props.onToggleFile}
            onToggleAll={props.onToggleAll}
            filesLoading={props.filesLoading}
          />
        </div>
      </Show>
    </Card>
  )
}
