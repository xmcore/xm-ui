import { Component, createMemo, createSignal, For } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';
import { toast } from './Toast';
import { filePreview } from './FilePreview';

export interface InlineWysiwygEditorProps {
  content: string;
  onChange: (val: string) => void;
  onDropImage?: (fileOrPath: File | string) => void;
  fontFamily?: string;
  fontSize?: string;
  wordWrap?: boolean;
  class?: string;
}

export interface BlockItem {
  id: string;
  type: 'image' | 'heading' | 'text';
  text: string;
  imageAlt?: string;
  imageSrc?: string;
  level?: number;
}

export type ImageSizePreset = 'compact' | 'medium' | 'full';

/**
 * InlineWysiwygEditor — 通用行内所见即所得图文排版编辑器 (对标 Typora / Notion)
 * 支持文本块与图像卡片自适应混排、三档尺寸缩放、点击呼起全屏预览中枢
 * 单文件严格 ≤ 300 行死锁
 */
export const InlineWysiwygEditor: Component<InlineWysiwygEditorProps> = (props) => {
  const [imageSize, setImageSize] = createSignal<ImageSizePreset>('medium');

  const blocks = createMemo((): BlockItem[] => {
    const lines = props.content.split('\n');
    const list: BlockItem[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/);
      if (imgMatch) {
        list.push({
          id: `block-${i}`,
          type: 'image',
          text: line,
          imageAlt: imgMatch[1] || '图片附件',
          imageSrc: imgMatch[2],
        });
        continue;
      }
      const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        list.push({
          id: `block-${i}`,
          type: 'heading',
          text: line,
          level: headingMatch[1].length,
        });
        continue;
      }
      list.push({ id: `block-${i}`, type: 'text', text: line });
    }
    return list;
  });

  const handleUpdateLine = (index: number, newText: string) => {
    const lines = props.content.split('\n');
    lines[index] = newText;
    props.onChange(lines.join('\n'));
  };

  const handleDeleteLine = (index: number) => {
    const lines = props.content.split('\n');
    lines.splice(index, 1);
    props.onChange(lines.join('\n'));
    toast.success('已移除该图片');
  };

  const handleOpenPreview = (src: string, alt: string) => {
    filePreview.open({
      url: src,
      filename: alt || '图片预览',
      fileType: 'image',
    });
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer?.files;
    if (files && files.length > 0 && props.onDropImage) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif|svg|bmp)$/i.test(file.name)) {
          props.onDropImage(file);
          return;
        }
      }
    }
  };

  const getImageHeightClass = () => {
    switch (imageSize()) {
      case 'compact': return 'max-h-[220px]';
      case 'medium': return 'max-h-[340px]';
      case 'full': return 'max-h-[600px]';
    }
  };

  return (
    <div
      class={`flex-1 h-full overflow-y-auto p-6 md:p-10 bg-white select-text flex flex-col items-center ${props.class || ''}`}
      onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
      onDrop={handleDrop}
    >
      <div
        class="w-full max-w-3xl flex flex-col gap-2 min-h-full"
        style={{
          "font-family": props.fontFamily || 'inherit',
          "font-size": props.fontSize || '13px',
        }}
      >
        <div class="flex items-center justify-between pb-2 mb-2 border-b border-[#f3f4f6] text-xs text-[#9ca3af]">
          <span class="flex items-center gap-1">
            <span class="i-carbon-template text-[var(--brand)]" />
            <span>所见即所得图文排版区 (点击图片唤起生态预览中枢)</span>
          </span>
          <div class="flex items-center gap-1">
            <span class="text-[11px] mr-1">显示尺寸:</span>
            <Button size="xs" variant={imageSize() === 'compact' ? 'primary' : 'ghost'} onClick={() => setImageSize('compact')}>紧凑</Button>
            <Button size="xs" variant={imageSize() === 'medium' ? 'primary' : 'ghost'} onClick={() => setImageSize('medium')}>适中</Button>
            <Button size="xs" variant={imageSize() === 'full' ? 'primary' : 'ghost'} onClick={() => setImageSize('full')}>全幅</Button>
          </div>
        </div>

        <For keyed={false} each={blocks()}>
          {(block, idx) => {
            if (block().type === 'image') {
              return (
                <div class="my-3 p-3 rounded-xl border border-[#e5e7eb] bg-[#fafafa] shadow-xs group transition-all hover:border-[var(--brand)] hover:shadow-md">
                  <div class="flex items-center justify-between pb-2 mb-2 border-b border-[#f3f4f6]">
                    <div class="flex items-center gap-1.5 text-xs text-[#6b7280]">
                      <span class="i-carbon-image text-purple-600" />
                      <span class="font-medium text-[#374151]">{block().imageAlt}</span>
                      <Tag type="info" size="sm">图文卡片</Tag>
                    </div>
                    <div class="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenPreview(block().imageSrc!, block().imageAlt!)}
                        title="打开生态图片预览中枢 (支持 OCR、缩放、旋转、下载)"
                      >
                        <span class="i-carbon-zoom-in text-xs text-blue-600" />
                        <span class="text-[11px]">全屏预览</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        class="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteLine(idx)}
                        title="移除图片"
                      >
                        <span class="i-carbon-trash-can text-xs" />
                      </Button>
                    </div>
                  </div>

                  <div
                    class="flex justify-center overflow-hidden rounded-lg bg-white p-2 border border-[#f3f4f6] cursor-zoom-in group-hover:bg-[#fcfcfd]"
                    onClick={() => handleOpenPreview(block().imageSrc!, block().imageAlt!)}
                    title="点击以全屏模式沉浸预览原图"
                  >
                    <img
                      src={block().imageSrc}
                      alt={block().imageAlt}
                      class={`${getImageHeightClass()} max-w-full rounded object-contain shadow-xs transition-transform duration-200 hover:scale-[1.015]`}
                      onError={(e) => { (e.currentTarget as HTMLElement).style.display = 'none'; }}
                    />
                  </div>
                  <div class="mt-2 text-center text-[11px] text-[#9ca3af] font-mono select-all">
                    {block().text}
                  </div>
                </div>
              );
            }

            if (block().type === 'heading') {
              return (
                <input
                  type="text"
                  value={block().text}
                  onInput={(e) => handleUpdateLine(idx, e.currentTarget.value)}
                  class={`w-full font-bold text-[#111827] bg-transparent border-none outline-none pb-1 border-b border-transparent hover:border-[#e5e7eb] focus:border-[var(--brand)] transition-colors ${
                    block().level === 1 ? 'text-2xl mt-4 mb-2' : block().level === 2 ? 'text-xl mt-3 mb-1.5' : 'text-lg mt-2 mb-1'
                  }`}
                />
              );
            }

            return (
              <textarea
                rows={1}
                value={block().text}
                onInput={(e) => {
                  handleUpdateLine(idx, e.currentTarget.value);
                  e.currentTarget.style.height = 'auto';
                  e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`;
                }}
                class={`w-full bg-transparent border-none outline-none resize-none leading-relaxed text-[#374151] hover:bg-[#fafafa] focus:bg-[#f9fafb] rounded px-1 transition-colors ${
                  props.wordWrap !== false ? 'whitespace-pre-wrap' : 'whitespace-pre'
                }`}
                placeholder="键入正文或直接将图片拖拽至此..."
              />
            );
          }}
        </For>

        <div class="mt-6 p-5 border-2 border-dashed border-[#e5e7eb] rounded-xl flex flex-col items-center justify-center text-[#9ca3af] gap-1.5 hover:border-[var(--brand)] hover:bg-[#faf5ff] transition-all cursor-pointer">
          <span class="i-carbon-image-reference text-2xl text-[var(--brand)]" />
          <span class="text-xs font-medium text-[#4b5563]">拖入图片至此处直接排版</span>
          <span class="text-[11px]">支持 PNG、JPG、WebP、GIF 本地文件毫秒级行内加载</span>
        </div>
      </div>
    </div>
  );
};
