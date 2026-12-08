import { Component, Show } from 'solid-js'

export interface MediaMetadataProps {
  path: string
  fileName: string
  formatName: string
  durationSeconds: number
  width: number
  height: number
  bitrateKbps: number
  fps: number
  fileSizeBytes: number
  videoCodec: string
  audioCodec: string
  colorSpace?: string
}

export interface MediaInfoCardProps {
  info: MediaMetadataProps
  onRemove?: () => void
  selected?: boolean
  onClick?: () => void
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export const MediaInfoCard: Component<MediaInfoCardProps> = (props) => {
  return (
    <div
      onClick={() => props.onClick?.()}
      class={[
        'p-3.5 rounded-xl border transition-all cursor-pointer select-none',
        props.selected
          ? 'bg-[var(--brand-10)] border-[var(--brand)] shadow-sm'
          : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50/60',
      ].join(' ')}
    >
      <div class="flex items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2 min-w-0">
          <span class="i-carbon-video text-lg text-[var(--brand)] shrink-0" />
          <span class="font-medium text-xs text-gray-800 truncate" title={props.info.fileName}>
            {props.info.fileName}
          </span>
        </div>
        <Show when={props.onRemove}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              props.onRemove?.()
            }}
            class="text-gray-400 hover:text-red-500 p-1 rounded-md transition-colors"
            title="移除文件"
          >
            <span class="i-carbon-close text-xs block" />
          </button>
        </Show>
      </div>

      <div class="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px] text-gray-500">
        <div class="flex items-center gap-1.5">
          <span class="text-gray-400">分辨率:</span>
          <span class="font-mono text-gray-700 font-medium">
            {props.info.width > 0 ? `${props.info.width}×${props.info.height}` : '纯音频'}
          </span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-gray-400">时长:</span>
          <span class="font-mono text-gray-700">{formatDuration(props.info.durationSeconds)}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-gray-400">编码:</span>
          <span class="font-mono text-gray-700 uppercase">{props.info.videoCodec}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="text-gray-400">大小:</span>
          <span class="font-mono text-gray-700">{formatBytes(props.info.fileSizeBytes)}</span>
        </div>
      </div>
    </div>
  )
}
