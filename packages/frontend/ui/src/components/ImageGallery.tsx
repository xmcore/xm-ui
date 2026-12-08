/**
 * ImageGallery — 通用商品/图集多图画廊（主图 + 缩略图切换 + 点击全屏大图预览）
 */
import { Component, createEffect, createSignal, For, Show } from '@xmcore/qore';
import { Image } from './Image';

export interface ImageGalleryProps {
  /** 图片 URL 列表 */
  images: string[];
  /** 商品或图集标题（用于预览标题） */
  title?: string;
  /** 主图宽高比，默认 '1/1' */
  aspectRatio?: string | number;
  class?: string;
}

export const ImageGallery: Component<ImageGalleryProps> = (props) => {
  const [activeIndex, setActiveIndex] = createSignal(0);

  const list = () => props.images.filter((u) => typeof u === 'string' && u.trim().length > 0);

  createEffect(
    () => list().length,
    (len) => {
      if (activeIndex() >= len) setActiveIndex(0);
    },
  );

  const currentSrc = () => list()[activeIndex()] || '';

  return (
    <div class={['space-y-3', props.class]}>
      <div class="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] overflow-hidden">
        <Image
          src={currentSrc()}
          alt={props.title || '商品主图'}
          aspectRatio={props.aspectRatio ?? '1/1'}
          fit="contain"
          preview={Boolean(currentSrc())}
          previewTitle={props.title}
          blurPreviousOnChange={true}
          fallbackIcon="i-carbon-image"
          fallbackText="暂无商品图片"
          class="bg-[#f9fafb]"
        />
      </div>

      <Show when={list().length > 1}>
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <For each={list()} keyed={false}>
            {(url, index) => {
              const isSelected = () => activeIndex() === index;
              return (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveIndex(index);
                    }
                  }}
                  class={[
                    'w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer transition-all bg-[#f9fafb]',
                    isSelected()
                      ? 'border-[var(--brand)] shadow-sm'
                      : 'border-[#e5e7eb] opacity-75 hover:opacity-100',
                  ]}
                >
                  <Image src={url()} alt={`${props.title || '缩略图'} ${index + 1}`} aspectRatio="1/1" fit="cover" />
                </div>
              );
            }}
          </For>
        </div>
      </Show>
    </div>
  );
};
