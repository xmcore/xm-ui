import { createSignal, For, Show } from 'solid-js';
import { FileDropZone } from '../FileDropZone';
import { Image } from '../Image';
import { copyToClipboard } from '../../utils/openExternalUrl';
import { toast } from '../Toast';
import { rgbToHex } from './colorMath';

export interface ExtractedSwatch {
  hex: string;
  ratio: number;
}

export interface ImageColorExtractorProps {
  maxColors?: number;
  onExtract?: (swatches: ExtractedSwatch[]) => void;
  onSelectColor?: (hex: string) => void;
  class?: string;
}

/** 从图片文件采样并按量化桶提取主色 */
async function sampleImageColors(file: File, count: number): Promise<ExtractedSwatch[]> {
  const url = URL.createObjectURL(file);
  try {
    const img = new window.Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('图片加载失败'));
    });

    const canvas = document.createElement('canvas');
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    const buckets = new Map<string, { r: number; g: number; b: number; w: number }>();
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const sum = r + g + b;
      if (sum <= 24 || sum >= 745) continue;
      const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
      const cur = buckets.get(key) ?? { r: 0, g: 0, b: 0, w: 0 };
      cur.r += r;
      cur.g += g;
      cur.b += b;
      cur.w += 1;
      buckets.set(key, cur);
      total += 1;
    }

    return [...buckets.values()]
      .sort((a, b) => b.w - a.w)
      .slice(0, count)
      .map((b) => ({
        hex: rgbToHex({ r: b.r / b.w, g: b.g / b.w, b: b.b / b.w }),
        ratio: Math.round((b.w / Math.max(1, total)) * 1000) / 1000,
      }));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageColorExtractor(props: ImageColorExtractorProps) {
  const [swatches, setSwatches] = createSignal<ExtractedSwatch[]>([]);
  const [previewUrl, setPreviewUrl] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);

  const handleFiles = async (files: File[]) => {
    const file = files.find((f) => f.type.startsWith('image/'));
    if (!file) {
      toast.error('请拖入 PNG / JPG / WebP 图片文件');
      return;
    }
    setBusy(true);
    try {
      const nextUrl = URL.createObjectURL(file);
      setPreviewUrl(nextUrl);
      const list = await sampleImageColors(file, props.maxColors ?? 6);
      setSwatches(list);
      props.onExtract?.(list);
    } catch {
      toast.error('图片色彩提取失败');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4', props.class]}>
      <FileDropZone
        accept={['.png', '.jpg', '.jpeg', '.webp']}
        onDropFiles={(files) => void handleFiles(files)}
        tipText={busy() ? '正在聚类分析图片色彩...' : '拖拽或点击上传图片，智能提取主色板'}
      />

      <Show when={previewUrl()}>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Image
            src={previewUrl()!}
            alt="采样预览"
            class="h-24 w-36 shrink-0 rounded-lg border border-gray-200 object-cover"
          />
          <div class="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3">
            <For keyed={false} each={swatches()}>
              {(item) => (
                <div
                  onClick={async () => {
                    await copyToClipboard(item().hex);
                    toast.success(`已设为主色并复制 ${item().hex}`);
                    props.onSelectColor?.(item().hex);
                  }}
                  class="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 p-2 transition hover:border-gray-400"
                >
                  <span class="h-6 w-6 shrink-0 rounded-md border border-[rgba(0,0,0,0.1)]" style={{ 'background-color': item().hex }} />
                  <div class="flex flex-col">
                    <span class="font-mono text-xs font-medium text-gray-800">{item().hex}</span>
                    <span class="text-[10px] text-gray-400">{(item().ratio * 100).toFixed(1)}%</span>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
}
