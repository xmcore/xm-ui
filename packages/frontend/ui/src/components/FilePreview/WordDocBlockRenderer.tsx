import type { Component } from 'solid-js';
import { Show, For, createSignal, createMemo, createEffect } from '../../utils/solidCompat';
import type { ParsedDocBlock } from './officeParser';
import { toPreviewAssetUrl, resolveLocalMediaBlobUrl, isLocalDiskPath } from './utils';
import { FilePreviewHighlightText } from './highlightUtils';

export interface WordDocBlockRendererProps {
  block: ParsedDocBlock;
  highlightText?: string;
  highlightKeywords?: string[];
  onImageClick?: (url: string) => void;
}

/**
 * WordDocBlockRenderer — Word 单个内容块（标题、段落、高保真表格、图文并排素材、分割线）渲染组件
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */
export const WordDocBlockRenderer: Component<WordDocBlockRendererProps> = (props) => {
  const b = () => props.block;
  const previewUrl = createMemo(() => toPreviewAssetUrl(b().src || ''));
  /** 本地磁盘 Blob / 错误回退覆盖，props.src 经 previewUrl 直读 */
  const [srcOverride, setSrcOverride] = createSignal('');
  const [loadError, setLoadError] = createSignal<boolean>(false);

  const imgSrc = createMemo(() => srcOverride() || previewUrl());

  createEffect(
    () => b().src || '',
    (raw) => {
      setSrcOverride('');
      setLoadError(false);
      if (raw && isLocalDiskPath(raw)) {
        void resolveLocalMediaBlobUrl(raw).then((url) => {
          if (url) setSrcOverride(url);
        });
      }
    },
  );

  const handleImageError = async () => {
    const raw = b().src;
    if (!raw) {
      setLoadError(true);
      return;
    }

    // 1. 如果是 OSS API 路径，且当前不是公网网关直连，尝试回退到公网生产网关
    if (raw.includes('/api/xm-oss/')) {
      const current = imgSrc();
      if (!current.startsWith('https://xmcore.top')) {
        const pathPart = raw.startsWith('/') ? raw : `/${raw}`;
        setSrcOverride(`https://xmcore.top${pathPart}`);
        setLoadError(false);
        return;
      }
    }

    // 2. 如果是本地磁盘路径，尝试读取二进制转为 Blob URL
    if (isLocalDiskPath(raw)) {
      try {
        const blobUrl = await resolveLocalMediaBlobUrl(raw);
        if (blobUrl && blobUrl !== imgSrc()) {
          setSrcOverride(blobUrl);
          setLoadError(false);
          return;
        }
      } catch {}
    }

    setLoadError(true);
  };

  return (
    <Show
      when={b().type === 'image'}
      fallback={
        <Show
          when={b().type === 'heading'}
          fallback={
            <Show
              when={b().type === 'callout'}
              fallback={
                <Show
                  when={b().type === 'divider'}
                  fallback={
                    <Show
                      when={b().type === 'table' && b().table}
                      fallback={
                        <Show
                          when={b().type === 'list'}
                          fallback={
                            <p class="indent-8 text-justify leading-7 text-[#374151] my-1">
                              <FilePreviewHighlightText
                                text={b().text || ''}
                                highlightText={props.highlightText}
                                highlightKeywords={props.highlightKeywords}
                              />
                            </p>
                          }
                        >
                          <li class="ml-6 list-disc text-[#374151] my-0.5 leading-6">
                            <FilePreviewHighlightText
                              text={b().text || ''}
                              highlightText={props.highlightText}
                              highlightKeywords={props.highlightKeywords}
                            />
                          </li>
                        </Show>
                      }
                    >
                      {/* Word 拟真网格表格 */}
                      <div class="my-4 overflow-x-auto rounded-lg border border-[#d1d5db]">
                        <table class="w-full border-collapse text-xs text-left">
                          <thead class="bg-[#f3f4f6] text-[#111827] font-semibold border-b border-[#d1d5db]">
                            <tr>
                              <For keyed={false} each={b().table?.headers || []}>
                                {(th) => (
                                  <th class="px-3 py-2 border-r border-[#d1d5db] last:border-r-0">
                                    {th()}
                                  </th>
                                )}
                              </For>
                            </tr>
                          </thead>
                          <tbody>
                            <For keyed={false} each={b().table?.rows || []}>
                              {(row, idx) => (
                                <tr class={idx % 2 === 1 ? 'bg-[#f9fafb]' : 'bg-white'}>
                                  <For keyed={false} each={row()}>
                                    {(cell) => (
                                      <td class="px-3 py-2 border-t border-r border-[#d1d5db] last:border-r-0 text-[#374151]">
                                        {cell()}
                                      </td>
                                    )}
                                  </For>
                                </tr>
                              )}
                            </For>
                          </tbody>
                        </table>
                      </div>
                    </Show>
                  }
                >
                  <hr class="my-6 border-t border-[#e5e7eb]" />
                </Show>
              }
            >
              {/* 提示卡片 */}
              <div class="p-3.5 my-2 rounded-xl bg-[#eff6ff] border-l-4 border-[#3b82f6] text-[#1e3a8a] text-xs flex items-start gap-2 shadow-xs">
                <span class="i-carbon-information text-base text-[#2563eb] shrink-0 mt-0.5" />
                <span class="leading-relaxed">
                  <FilePreviewHighlightText
                    text={b().text || ''}
                    highlightText={props.highlightText}
                    highlightKeywords={props.highlightKeywords}
                  />
                </span>
              </div>
            </Show>
          }
        >
          {/* 层级标题 */}
          <div
            id={b().id}
            class={`font-bold text-[#111827] scroll-mt-4 ${
              b().level === 1
                ? 'text-xl mt-6 mb-2 border-b border-[#e5e7eb] pb-1'
                : b().level === 2
                ? 'text-base mt-4 mb-1.5'
                : 'text-sm mt-3 mb-1'
            }`}
          >
            {b().text}
          </div>
        </Show>
      }
    >
      {/* 图文并排真实配图渲染器 */}
      <div class="my-4 flex flex-col items-center select-none group">
        <div
          class="relative max-w-full rounded-xl overflow-hidden border border-[#e5e7eb] shadow-md hover:shadow-xl transition-all cursor-zoom-in bg-[#f9fafb]"
          onClick={() => props.onImageClick?.(imgSrc() || toPreviewAssetUrl(b().src || ''))}
        >
          <Show
            when={!loadError()}
            fallback={
              <div class="px-6 py-6 flex flex-col items-center justify-center gap-1.5 text-center bg-[#fef2f2] text-[#991b1b]">
                <span class="i-carbon-image-reference text-2xl text-red-500" />
                <span class="text-xs font-semibold">{b().alt || '图片加载失败'}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleImageError();
                  }}
                  class="mt-1 px-2.5 py-0.5 rounded text-xs bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 cursor-pointer transition"
                >
                  重试加载
                </button>
              </div>
            }
          >
            <img
              src={imgSrc()}
              alt={b().alt || 'Word配图'}
              onError={handleImageError}
              class="max-h-[560px] w-auto object-contain mx-auto transition-transform duration-300 group-hover:scale-[1.01]"
              loading="lazy"
            />
          </Show>
        </div>
        <Show when={b().alt}>
          <div class="text-[11px] text-[#6b7280] text-center mt-2 flex items-center justify-center gap-1">
            <span class="i-carbon-image text-xs text-brand" />
            <span>{b().alt}</span>
          </div>
        </Show>
      </div>
    </Show>
  );
};
