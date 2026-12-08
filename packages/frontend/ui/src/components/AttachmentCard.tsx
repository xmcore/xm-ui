import { Component, Show } from 'solid-js';
import { IconButton } from './IconButton';

export interface AttachmentCardProps {
  fileName: string;
  fileSize?: number | string;
  filePath?: string;
  isImage?: boolean;
  previewUrl?: string;
  onOpen?: () => void;
  onDownload?: () => void;
  onRemove?: () => void;
  class?: string;
}

/**
 * AttachmentCard — 类似微信收藏/微信笔记风格的富文本多媒体与文档附件卡片
 * 沉淀至 @xmcore/ui，支持全生态文本/代码/笔记类产品通用复用
 * 单文件严格 ≤ 300 行死锁
 */
export const AttachmentCard: Component<AttachmentCardProps> = (props) => {
  const formattedSize = () => {
    if (typeof props.fileSize === 'string') return props.fileSize;
    if (typeof props.fileSize === 'number') {
      if (props.fileSize < 1024) return `${props.fileSize} B`;
      if (props.fileSize < 1024 * 1024) return `${(props.fileSize / 1024).toFixed(1)} KB`;
      return `${(props.fileSize / (1024 * 1024)).toFixed(1)} MB`;
    }
    return '';
  };

  const fileIcon = () => {
    const ext = props.fileName.split('.').pop()?.toLowerCase() || '';
    if (['pdf'].includes(ext)) return 'i-carbon-document-pdf text-red-500';
    if (['doc', 'docx'].includes(ext)) return 'i-carbon-document-word text-blue-500';
    if (['xls', 'xlsx', 'csv'].includes(ext)) return 'i-carbon-document-table text-emerald-500';
    if (['zip', '7z', 'rar', 'tar', 'gz'].includes(ext)) return 'i-carbon-archive text-amber-500';
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) return 'i-carbon-image text-purple-500';
    return 'i-carbon-document text-gray-500';
  };

  return (
    <div
      class={[
        'my-2 rounded-lg border border-[#e5e7eb] bg-[#f9fafb] p-2.5 transition-all hover:bg-white hover:shadow-sm select-none max-w-md',
        props.class || '',
      ].join(' ')}
    >
      <Show
        when={props.isImage}
        fallback={
          /* 文档附件卡片 (微信笔记样式) */
          <div class="flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <div class="w-9 h-9 rounded bg-white border border-[#e5e7eb] flex items-center justify-center shrink-0 shadow-xs">
                <span class={[fileIcon(), 'text-lg'].join(' ')} />
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-xs font-semibold text-[#1f2937] truncate" title={props.fileName}>
                  {props.fileName}
                </div>
                <div class="text-[11px] text-[#9ca3af] mt-0.5">
                  {formattedSize()}
                  {props.filePath && <span class="ml-1 opacity-70">· 本地附件</span>}
                </div>
              </div>
            </div>

            <div class="flex items-center gap-1 shrink-0">
              {props.onOpen && (
                <IconButton
                  icon="i-carbon-launch"
                  size="sm"
                  class="text-[#6b7280] hover:text-[var(--brand)]"
                  title="打开文档"
                  onClick={() => props.onOpen?.()}
                />
              )}
              {props.onRemove && (
                <IconButton
                  icon="i-carbon-trash-can"
                  size="sm"
                  class="text-[#9ca3af] hover:text-[#ef4444]"
                  hoverStyle="danger"
                  title="移除附件"
                  confirmTitle="确定移除此附件？"
                  confirmOkVariant="danger"
                  onConfirm={() => props.onRemove?.()}
                />
              )}
            </div>
          </div>
        }
      >
        {/* 多媒体图片卡片 */}
        <div class="flex flex-col gap-2">
          <div class="relative rounded overflow-hidden bg-[#f3f4f6] border border-[#e5e7eb] group max-h-48 flex items-center justify-center">
            <img
              src={props.previewUrl || props.filePath}
              alt={props.fileName}
              class="max-h-48 w-auto object-contain cursor-pointer transition-transform group-hover:scale-[1.01]"
              onClick={() => props.onOpen?.()}
            />
            {props.onRemove && (
              <div class="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-[rgba(0,0,0,0.6)] rounded p-0.5">
                <IconButton
                  icon="i-carbon-trash-can"
                  size="sm"
                  class="text-white hover:text-red-400"
                  hoverStyle="danger"
                  title="移除图片"
                  confirmTitle="确定移除此图片附件？"
                  confirmOkVariant="danger"
                  onConfirm={() => props.onRemove?.()}
                />
              </div>
            )}
          </div>
          <div class="flex items-center justify-between text-[11px] text-[#6b7280] px-0.5">
            <span class="truncate max-w-[200px]" title={props.fileName}>{props.fileName}</span>
            <span>{formattedSize()}</span>
          </div>
        </div>
      </Show>
    </div>
  );
};
