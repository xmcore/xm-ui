import { Tooltip } from './Tooltip';
import { Avatar } from './Avatar';
import { FileIcon } from './FileIcon';
/**
 * tableCellPresetsHelper -- Table 单元格渲染助手及公用格式化函数。
 * 
 * 用于辅助 tableCellPresets 渲染以缩减主文件行数，使其保持在 300 行红线内。
 */
import { Show, type JSX } from '../utils/solidCompat';
export type TableDatetimeMode = 'datetime' | 'datetimeOneline' | 'date' | 'time'

export function formatTableIso(iso: string, mode: TableDatetimeMode): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  if (mode === 'date') {
    return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
  }
  if (mode === 'time') {
    return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(
      d,
    )
  }
  const s = new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d)
  if (mode === 'datetimeOneline') return s.replace(/ /g, '\u00A0')
  return s
}

export function renderAvatarStack<T>(preset: any, row: T): JSX.Element {
  const size = preset.avatarSize ?? 32
  const meta = preset.meta?.(row)
  const src = preset.avatarSrc(row) ?? undefined
  const name = preset.avatarName(row)
  const showStatus = preset.showStatus ? preset.showStatus(row) : false
  const online = preset.online ? preset.online(row) : false
  const renderOne = (pixel: number, status?: boolean) =>
    preset.renderAvatar
      ? preset.renderAvatar({ row, size: pixel, src, name, online, showStatus: status ?? showStatus })
      : (
        <Avatar
          src={src}
          name={name}
          size={pixel}
          cacheBust={preset.cacheBust ?? false}
          showStatus={status ?? showStatus}
          online={online}
          class={pixel > size ? 'shadow-2xl ring-2 ring-[rgba(255,255,255,0.2)]' : 'shrink-0'}
        />
      )
  return (
    <Tooltip 
      content={
        <div class="flex flex-col items-center gap-2 p-1.5 min-w-[80px]">
          {renderOne(100)}
          <span class="text-xs font-600 text-white truncate max-w-[120px]">
            {preset.tooltip?.(row) ?? name}
          </span>
        </div>
      }
    >
      <div class="flex items-center gap-3">
        {renderOne(size)}
        <div class="flex min-w-0 flex-col">
          <span class="text-xs font-400 text-[var(--text-primary)] leading-tight whitespace-nowrap truncate">{preset.primary(row)}</span>
          {meta !== undefined && meta !== '' ? (
            <span class="mt-0.5 text-[10px] text-[var(--text-muted)] whitespace-nowrap truncate">{meta}</span>
          ) : undefined}
        </div>
      </div>
    </Tooltip>
  )
}

export function renderMediaPreview<T>(preset: any, row: T): JSX.Element {
  const handlePreview = () => {
    if (preset.onPreview) {
      preset.onPreview(row)
    } else {
      const url = preset.getFileUrl(row)
      if (url) window.open(url, '_blank')
    }
  }

  return (
    <div class="flex justify-center">
      <div
        class="flex relative flex-shrink-0 cursor-pointer overflow-hidden rounded group/preview hover:ring-2 hover:ring-[var(--brand)] transition-all"
        onClick={handlePreview}
      >
        <Tooltip content="点击预览" placement="top">
          <FileIcon
            contentType={preset.getContentType(row) ?? undefined}
            filename={preset.getFileName(row) ?? undefined}
            url={preset.getFileUrl(row) ?? undefined}
          />
        </Tooltip>
        <div class="absolute inset-0 bg-[rgba(0,0,0,0)] group-hover/preview:bg-[rgba(0,0,0,0.05)] transition-colors z-20 pointer-events-none" />
      </div>
    </div>
  )
}

export function renderFileTitle<T>(preset: any, row: T): JSX.Element {
  const name = () => preset.getFileName(row)
  const type = () => preset.getContentType(row)
  const url = () => preset.getFileUrl(row)
  const sub = () => preset.subTitle?.(row)

  const handlePreview = (e: MouseEvent) => {
    e.stopPropagation()
    if (preset.onPreview) {
      preset.onPreview(row)
    } else {
      const u = url()
      if (u) window.open(u, '_blank')
    }
  }

  return (
    <div class="flex items-center gap-3 py-1">
      <Tooltip content="点击预览" placement="top">
        <div
          class="group/filepreview flex-shrink-0 cursor-pointer"
          onClick={handlePreview}
        >
          <FileIcon
            contentType={type() ?? undefined}
            filename={name()}
            url={url() ?? undefined}
            class="w-9 h-9 rounded border border-[var(--border)] group-hover/filepreview:ring-2 group-hover/filepreview:ring-[var(--brand)] transition-all"
            iconClass="text-lg"
          />
        </div>
      </Tooltip>
      <div class="flex min-w-0 flex-col cursor-pointer" onClick={handlePreview}>
        <Tooltip content={name()} placement="top">
          <span
            class="block truncate text-xs font-400 text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors leading-tight"
          >
            {name()}
          </span>
        </Tooltip>
        <Show when={sub()}>
          <span class="mt-1 truncate text-[10px] text-[var(--text-muted)] leading-none">{sub()}</span>
        </Show>
      </div>
    </div>
  )
}
