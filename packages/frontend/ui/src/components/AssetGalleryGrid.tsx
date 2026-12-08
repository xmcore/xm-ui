import { createSignal, For, Show } from 'solid-js';
import { Dialog } from './Dialog';

export interface AssetItem {
  id: string;
  name: string;
  url: string;
  category?: string;
  dimensions?: string;
  sizeFormatted?: string;
}

export interface AssetGalleryGridProps {
  items: AssetItem[];
  onItemClick?: (item: AssetItem) => void;
  class?: string;
}

/**
 * AssetGalleryGrid - 星码行空全生态通用素材切图画廊网格组件
 * 1. 内置专业级透明棋盘格 (Checkerboard) 底纹，完美看清纯白图标与半透明精灵图
 * 2. 纯 UnoCSS 图标交互，零 Emoji
 * 3. 自带轻量无损大图预览模态框
 * 4. 100% 遵循 SolidJS 2.0 与 @xmcore/ui 规范
 */
export function AssetGalleryGrid(props: AssetGalleryGridProps) {
  const [previewItem, setPreviewItem] = createSignal<AssetItem | null>(null);

  return (
    <div class={['w-full', props.class || ''].join(' ')}>
      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
        <For keyed={false} each={props.items}>
          {(item) => (
            <div
              class="group relative flex flex-col rounded-lg border border-gray-200 bg-white overflow-hidden hover:border-[var(--brand)] hover:shadow-sm transition-all duration-200 cursor-pointer"
              onClick={() => {
                setPreviewItem(item());
                props.onItemClick?.(item);
              }}
            >
              {/* 图片容器：注入微距棋盘格背景 */}
              <div
                class="relative w-full aspect-square flex items-center justify-center p-2 overflow-hidden border-b border-gray-100"
                style={{
                  'background-image':
                    'linear-gradient(45deg, #f0f0f0 25%, transparent 25%), linear-gradient(-45deg, #f0f0f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #f0f0f0 75%), linear-gradient(-45deg, transparent 75%, #f0f0f0 75%)',
                  'background-size': '12px 12px',
                  'background-position': '0 0, 0 6px, 6px -6px, -6px 0px',
                  'background-color': '#fafafa',
                }}
              >
                <img
                  src={item().url}
                  alt={item().name}
                  loading="lazy"
                  class="max-w-full max-h-full object-contain transition-transform duration-200 group-hover:scale-105"
                />
                
                {/* 悬停放大镜遮罩 */}
                <div class="absolute inset-0 bg-[rgba(0,0,0,0.2)] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span class="i-carbon-zoom-in text-white text-xl drop-shadow" />
                </div>
              </div>

              {/* 底部信息标签 */}
              <div class="p-2 flex flex-col gap-0.5">
                <span
                  class="text-[11px] font-medium text-gray-800 truncate"
                  title={item().name}
                >
                  {item().name}
                </span>
                <div class="flex items-center justify-between text-[10px] text-gray-400">
                  <span class="truncate">{item().category || 'UI素材'}</span>
                  <Show when={item().sizeFormatted}>
                    <span class="font-mono">{item().sizeFormatted}</span>
                  </Show>
                </div>
              </div>
            </div>
          )}
        </For>
      </div>

      {/* 大图全景弹窗预览 */}
      <Dialog
        open={Boolean(previewItem())}
        onClose={() => setPreviewItem(null)}
        title={previewItem()?.name || '素材预览'}
        size="md"
        hideFooter={true}
      >
        <Show when={previewItem()}>
          {(item) => (
            <div class="flex flex-col items-center gap-4 py-2">
              <div
                class="w-full h-80 rounded-lg flex items-center justify-center p-4 border border-gray-200 overflow-hidden"
                style={{
                  'background-image':
                    'linear-gradient(45deg, #e5e5e5 25%, transparent 25%), linear-gradient(-45deg, #e5e5e5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e5e5 75%), linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)',
                  'background-size': '16px 16px',
                  'background-position': '0 0, 0 8px, 8px -8px, -8px 0px',
                  'background-color': '#f8f8f8',
                }}
              >
                <img
                  src={item().url}
                  alt={item().name}
                  class="max-w-full max-h-full object-contain"
                />
              </div>

              <div class="w-full flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded border border-gray-200">
                <span class="truncate">路径: {item().url}</span>
                <Show when={item().category}>
                  <span class="px-1.5 py-0.5 rounded bg-gray-200 text-gray-700 font-mono text-[11px]">
                    {item().category}
                  </span>
                </Show>
              </div>
            </div>
          )}
        </Show>
      </Dialog>
    </div>
  );
}
