import { Show } from '../../utils/solidCompat';
import { formatBytes, type ArchiveEntry } from './archiveLoader';
import { fpTheme } from './fpTheme';

export interface ArchiveEntryDrawerProps {
  entry: ArchiveEntry | null;
  previewUrl: string | null;
  previewText: string | null;
  isExtracting: boolean;
  onClose: () => void;
  onDownload: (entry: ArchiveEntry) => void;
}

/**
 * ArchiveEntryDrawer — 压缩包穿透在线即时速览抽屉
 * 严格遵守 AGENTS.md 单文件 ≤ 300 行红线与无斜杠透明度规范。
 */
export function ArchiveEntryDrawer(props: ArchiveEntryDrawerProps) {
  return (
    <Show when={props.entry}>
      <div class={fpTheme.drawer}>
        <div class={`flex items-center justify-between pb-3 shrink-0 border-b border-[rgba(15,23,42,0.08)]`}>
          <div class="flex items-center gap-2 min-w-0">
            <span class={`${props.entry?.iconClass} text-lg shrink-0`} />
            <span class={`${fpTheme.docTitle} font-bold font-mono max-w-[280px]`}>
              {props.entry?.name}
            </span>
            <span class={`text-xs font-mono shrink-0 ${fpTheme.docMuted}`}>
              ({formatBytes(props.entry?.size || 0)})
            </span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => props.entry && props.onDownload(props.entry)}
              class={`${fpTheme.ghostBtn} text-xs`}
            >
              <span class="i-carbon-download" />
              <span>下载</span>
            </button>
            <button
              type="button"
              onClick={props.onClose}
              class={`${fpTheme.controlBtn} text-lg`}
            >
              <span class="i-carbon-close" />
            </button>
          </div>
        </div>

        <div class="flex-1 min-h-0 pt-4 flex items-center justify-center overflow-auto xm-scrollbar">
          <Show when={props.isExtracting}>
            <div class={`flex flex-col items-center gap-2 ${fpTheme.docMuted}`}>
              <span class="i-carbon-circle-dash animate-spin text-3xl text-brand" />
              <span class="text-xs">正在解压提取数据...</span>
            </div>
          </Show>
          <Show when={!props.isExtracting && props.previewUrl}>
            <img
              src={props.previewUrl!}
              alt={props.entry?.name}
              class="max-w-full max-h-full object-contain rounded-lg shadow-xl"
            />
          </Show>
          <Show when={!props.isExtracting && props.previewText !== null}>
            <pre class={fpTheme.codeBlock}>
              {props.previewText}
            </pre>
          </Show>
        </div>
      </div>
    </Show>
  );
}
