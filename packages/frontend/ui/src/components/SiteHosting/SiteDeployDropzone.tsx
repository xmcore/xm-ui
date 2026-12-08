import { createSignal, For, Show } from 'solid-js';
import { Button } from '../Button';
import { Tag } from '../Tag';
import { formatBytes } from '../universalDownloadMeta';
import {
  buildSummaryFromFiles,
  normalizeRelativePath,
  readEntryFiles,
  type SiteBundleFileItem,
  type SiteBundleSummary,
} from './dropzoneHelpers';

export type { SiteBundleFileItem, SiteBundleSummary };

export interface SiteDeployDropzoneProps {
  value?: SiteBundleSummary | null;
  onChange?: (summary: SiteBundleSummary | null) => void;
  maxSizeBytes?: number;
  disabled?: boolean;
  acceptHint?: string;
  class?: string;
}

export function SiteDeployDropzone(props: SiteDeployDropzoneProps) {
  const [dragging, setDragging] = createSignal(false);
  const [parsing, setParsing] = createSignal(false);
  let folderInputRef: HTMLInputElement | undefined;
  let fileInputRef: HTMLInputElement | undefined;

  const maxBytes = () => props.maxSizeBytes ?? 50 * 1024 * 1024;

  const processFileList = async (list: FileList | null, fromFolder: boolean) => {
    if (!list || list.length === 0 || props.disabled) return;
    setParsing(true);
    try {
      const arr = Array.from(list);
      if (!fromFolder && arr.length === 1) {
        const single = arr[0];
        const lower = single.name.toLowerCase();
        if (lower.endsWith('.zip')) {
          props.onChange?.(buildSummaryFromFiles(
            single.name.replace(/\.zip$/i, ''),
            'zip',
            [{ path: single.name, size: single.size, file: single }],
            maxBytes(),
            single
          ));
          return;
        }
        if (lower.endsWith('.html') || lower.endsWith('.htm')) {
          props.onChange?.(buildSummaryFromFiles(
            single.name.replace(/\.html?$/i, ''),
            'html',
            [{ path: 'index.html', size: single.size, file: single }],
            maxBytes()
          ));
          return;
        }
      }
      const rootName = arr[0].webkitRelativePath?.split('/')[0] || 'site-bundle';
      const items: SiteBundleFileItem[] = arr.map((f) => ({
        path: f.webkitRelativePath ? normalizeRelativePath(f.webkitRelativePath) : f.name,
        size: f.size,
        file: f,
      }));
      props.onChange?.(buildSummaryFromFiles(rootName, 'folder', items, maxBytes()));
    } finally {
      setParsing(false);
    }
  };

  const handleDrop = async (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (props.disabled) return;
    const items = e.dataTransfer?.items;
    if (items && items.length > 0 && typeof items[0].webkitGetAsEntry === 'function') {
      setParsing(true);
      try {
        const entries = Array.from(items)
          .map((it) => it.webkitGetAsEntry())
          .filter((en): en is FileSystemEntry => Boolean(en));
        if (entries.length === 1 && entries[0].isFile) {
          await processFileList(e.dataTransfer?.files ?? null, false);
          return;
        }
        const rawFiles = (await Promise.all(entries.map((en) => readEntryFiles(en)))).flat();
        const normalized = rawFiles.map((f) => ({
          ...f,
          path: entries.length === 1 && entries[0].isDirectory ? normalizeRelativePath(f.path) : f.path,
        }));
        const rootName = entries[0]?.name || 'site-bundle';
        props.onChange?.(buildSummaryFromFiles(rootName, 'folder', normalized, maxBytes()));
      } finally {
        setParsing(false);
      }
      return;
    }
    await processFileList(e.dataTransfer?.files ?? null, false);
  };

  return (
    <div class={['w-full', props.class]}>
      <input
        ref={folderInputRef}
        type="file"
        class="hidden"
        // @ts-expect-error webkitdirectory is standard in Chromium/WebView2
        webkitdirectory=""
        multiple
        onChange={(e) => void processFileList(e.currentTarget.files, true)}
      />
      <input
        ref={fileInputRef}
        type="file"
        class="hidden"
        accept=".zip,.html,.htm"
        onChange={(e) => void processFileList(e.currentTarget.files, false)}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!props.disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => void handleDrop(e)}
        class={[
          'rounded-xl border-2 border-dashed p-5 transition-colors bg-white',
          dragging()
            ? 'border-[var(--brand)] bg-[var(--brand-10)]'
            : 'border-gray-200 hover:border-[var(--brand)]',
          props.disabled ? 'opacity-60 pointer-events-none' : '',
        ]}
      >
        <Show
          when={props.value}
          fallback={
            <div class="flex flex-col items-center justify-center text-center py-4 gap-3">
              <div class="w-12 h-12 rounded-xl bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center">
                <span class="i-carbon-cloud-upload text-2xl" />
              </div>
              <div class="space-y-1">
                <div class="text-sm font-semibold text-gray-900">
                  {parsing() ? '正在扫描站点产物结构...' : '拖入 dist 文件夹、ZIP 压缩包或单页 HTML'}
                </div>
                <div class="text-xs text-gray-500">
                  {props.acceptHint ?? `自动识别 index.html 与前端框架产物，单包上限 ${formatBytes(maxBytes())}`}
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                <Button size="sm" variant="primary" icon="i-carbon-folder" onClick={() => folderInputRef?.click()}>
                  选择站点文件夹
                </Button>
                <Button size="sm" variant="outline" icon="i-carbon-document-zip" onClick={() => fileInputRef?.click()}>
                  选择 ZIP / HTML
                </Button>
              </div>
            </div>
          }
        >
          {(summary) => (
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-10 h-10 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
                    <span class={summary().sourceType === 'zip' ? 'i-carbon-document-zip text-xl' : 'i-carbon-folder text-xl'} />
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-sm font-semibold text-gray-900 truncate">{summary().name}</span>
                      <Tag type="brand" size="sm">{summary().frameworkHint}</Tag>
                      <Tag type={summary().hasIndexHtml || summary().sourceType === 'zip' ? 'success' : 'warning'} size="sm">
                        {summary().sourceType === 'zip' ? 'ZIP 待云端解压校验' : summary().hasIndexHtml ? '已识别入口' : '缺少 index.html'}
                      </Tag>
                    </div>
                    <div class="text-xs text-gray-500 mt-0.5">
                      共 {summary().fileCount} 个文件 · 总大小 {formatBytes(summary().totalBytes)}
                      <Show when={summary().entryFile}>
                        <span> · 入口：{summary().entryFile}</span>
                      </Show>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => folderInputRef?.click()}>
                    重选文件夹
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => props.onChange?.(null)}>
                    清空
                  </Button>
                </div>
              </div>

              <Show when={summary().warnings.length > 0}>
                <div class="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 space-y-1">
                  <For keyed={false} each={summary().warnings}>
                    {(warn) => (
                      <div class="flex items-center gap-1.5 text-xs text-amber-700">
                        <span class="i-carbon-warning-alt shrink-0" />
                        <span>{warn()}</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
