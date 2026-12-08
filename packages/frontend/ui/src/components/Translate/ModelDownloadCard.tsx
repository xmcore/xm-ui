import { For, Show } from 'solid-js'
import { Button } from '../Button'
import { Tag } from '../Tag'
import { Progress } from '../Progress'

export interface ModelDownloadCardProps {
  code: string
  name: string
  engine: string
  description: string
  bytes: number
  languages: string[]
  state: 'installed' | 'not_installed' | 'downloading'
  recommended?: boolean
  progressPercent?: number
  progressMessage?: string
  onInstall: (code: string) => void
  onRemove: (code: string) => void
}

function formatModelSize(bytes: number): string {
  if (bytes <= 0) return '0 MB'
  const gb = bytes / (1024 * 1024 * 1024)
  if (gb >= 1) return `${gb.toFixed(2)} GB`
  return `${(bytes / (1024 * 1024)).toFixed(0)} MB`
}

export function ModelDownloadCard(props: ModelDownloadCardProps) {
  return (
    <div class="flex flex-col gap-3 p-4 rounded-xl bg-white border border-[#e5e7eb] hover:border-[rgba(var(--brand-rgb),0.4)] transition-all">
      <div class="flex items-start justify-between gap-3">
        <div class="flex flex-col gap-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm font-semibold text-[#111827]">{props.name}</span>
            <Show when={props.recommended}>
              <Tag variant="soft" size="sm">
                推荐默认
              </Tag>
            </Show>
            <Tag variant="outline" size="sm">
              {props.engine.toUpperCase()}
            </Tag>
          </div>
          <p class="text-xs text-[#6b7280] leading-relaxed">{props.description}</p>
        </div>

        <span class="text-xs font-mono text-[#374151] shrink-0 bg-[#f9fafb] px-2 py-1 rounded border border-[#e5e7eb]">
          {formatModelSize(props.bytes)}
        </span>
      </div>

      <div class="flex items-center gap-1.5 flex-wrap">
        <For keyed={false} each={props.languages}>
          {(lang) => (
            <span class="text-[11px] px-1.5 py-0.5 rounded bg-[#f3f4f6] text-[#4b5563]">
              {lang()}
            </span>
          )}
        </For>
      </div>

      <Show when={props.state === 'downloading'}>
        <div class="flex flex-col gap-1">
          <Progress percent={props.progressPercent || 0} size="sm" />
          <span class="text-[11px] text-[var(--brand)]">
            {props.progressMessage || '正在从服务器拉取模型...'}
          </span>
        </div>
      </Show>

      <div class="flex items-center justify-between pt-2 border-t border-[#f3f4f6]">
        <div class="flex items-center gap-1.5 text-xs">
          <Show
            when={props.state === 'installed'}
            fallback={
              <span class="text-[#9ca3af] flex items-center gap-1">
                <span class="i-carbon-cloud-download" />
                未下载（按需云端托管）
              </span>
            }
          >
            <span class="text-[var(--brand)] font-medium flex items-center gap-1">
              <span class="i-carbon-checkmark-filled" />
              本地已就绪
            </span>
          </Show>
        </div>

        <div class="flex items-center gap-2">
          <Show when={props.state === 'not_installed'}>
            <Button size="sm" variant="primary" onClick={() => props.onInstall(props.code)}>
              <span class="i-carbon-download mr-1" />
              下载安装
            </Button>
          </Show>
          <Show when={props.state === 'downloading'}>
            <Button size="sm" variant="soft" loading={true} disabled={true}>
              下载中
            </Button>
          </Show>
          <Show when={props.state === 'installed'}>
            <Button
              size="sm"
              variant="outline"
              confirmTitle="确认卸载该离线模型？"
              confirmDescription="卸载后将释放本地磁盘空间，后续可随时重新从服务器下载。"
              confirmOkVariant="danger"
              onConfirm={() => props.onRemove(props.code)}
            >
              卸载模型
            </Button>
          </Show>
        </div>
      </div>
    </div>
  )
}
