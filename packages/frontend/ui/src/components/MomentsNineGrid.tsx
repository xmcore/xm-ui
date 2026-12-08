import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { resolveSnsVideoUrl, normalizeMediaUrl } from '../utils/resolveSnsVideo';
import { filePreview } from './FilePreview';
import { VideoPlayerModal } from './VideoPlayer';
import { Image } from './Image';

export interface MomentsNineGridItem {
  id?: string;
  url: string;
  thumbUrl?: string;
  mediaType?: number;
  duration?: number;
  width?: number;
  height?: number;
  enc_key?: string;
  encKey?: string;
}

export interface MomentsNineGridProps {
  items: MomentsNineGridItem[];
  class?: string;
  enableFullscreenPreview?: boolean;
  onItemClick?: (item: MomentsNineGridItem, index: number) => void;
}

function getDisplayUrl(item: any): string {
  if (!item) return '';
  const url = item.thumbUrl || item.thumb_url || item.url || item.media_url || '';
  if (!url) return '';
  if (url.startsWith('/api/') || url.includes('/api/chat/media/')) {
    return url;
  }
  if (
    url.includes('qpic.cn') ||
    url.includes('tc.qq.com') ||
    url.includes('video.qq.com')
  ) {
    return `/api/chat/media/proxy?url=${encodeURIComponent(url)}`;
  }
  return url;
}

function isVideoItem(item: any): boolean {
  if (!item) return false;
  const mt = item.mediaType ?? item.media_type;
  if (mt === 6 || (item.duration && item.duration > 0)) return true;
  const raw = (item.media_url || item.url || item.thumbUrl || item.thumb_url || '').toLowerCase();
  return (
    raw.includes('.mp4') ||
    raw.includes('.webm') ||
    raw.includes('sns_video_') ||
    raw.endsWith('.mov')
  );
}

export function MomentsNineGrid(props: MomentsNineGridProps) {
  const [previewVideoUrl, setPreviewVideoUrl] = createSignal<string | null>(null);
  const [previewVideoPoster, setPreviewVideoPoster] = createSignal<string | undefined>(undefined);
  const [previewVideoTitle, setPreviewVideoTitle] = createSignal<string | undefined>(undefined);
  const previewOn = () => props.enableFullscreenPreview !== false;

  // 聚合当前九宫格全部纯图片列表，供画廊左右翻页与 3D 轮播
  const imageGalleryList = createMemo(() => {
    return (props.items || [])
      .filter((it) => !isVideoItem(it))
      .map((it) => {
        const raw = it.url || it.media_url || it.thumbUrl || it.thumb_url || '';
        let displayImg = raw;
        if (displayImg && !displayImg.startsWith('/api/') && (displayImg.includes('qpic.cn') || displayImg.includes('tc.qq.com') || displayImg.includes('video.qq.com'))) {
          displayImg = `/api/chat/media/proxy?url=${encodeURIComponent(displayImg)}`;
        }
        return {
          url: displayImg,
          title: (it as any).title || (it as any).content_desc || '朋友圈动态图片',
        };
      });
  });

  const handleItemClick = (item: any, idx: number, e: MouseEvent) => {
    e.stopPropagation();
    if (props.onItemClick) {
      props.onItemClick(item, idx);
    }
    if (previewOn()) {
      if (isVideoItem(item)) {
        let rawVid = item.video_url || item.videoUrl || item.media_url || item.url || '';
        if (rawVid.endsWith('.jpg') || rawVid.endsWith('.png') || rawVid.endsWith('.webp')) {
          if (item.video_url && !item.video_url.endsWith('.jpg') && !item.video_url.endsWith('.png')) {
            rawVid = item.video_url;
          } else {
            rawVid = '';
          }
        }
        if (!rawVid) return;

        const encKey = item.enc_key || item.encKey;
        const poster = getDisplayUrl(item);
        const title = item.title || item.content_desc || '朋友圈视频';

        if (rawVid.includes('.mp4') && (rawVid.startsWith('/api/') || rawVid.includes('127.0.0.1'))) {
          setPreviewVideoUrl(normalizeMediaUrl(rawVid));
        } else if (encKey || rawVid.includes('video.qq.com') || rawVid.includes('tc.qq.com')) {
          const fallbackPlayUrl = normalizeMediaUrl(`/api/chat/media/sns_video?url=${encodeURIComponent(rawVid)}${encKey ? `&enc_key=${encKey}` : ''}`);
          setPreviewVideoUrl(fallbackPlayUrl);
          void resolveSnsVideoUrl(rawVid, encKey).then((url) => {
            if (url) setPreviewVideoUrl(url);
          });
        } else {
          setPreviewVideoUrl(normalizeMediaUrl(rawVid));
        }
        setPreviewVideoPoster(poster);
        setPreviewVideoTitle(title);
      } else {
        const targetUrl = getDisplayUrl(item);
        const list = imageGalleryList();
        const foundIdx = list.findIndex((i) => i.url === targetUrl);

        // 统一直接调用全生态唯一的沉浸式文件预览器中枢
        filePreview.open({
          items: list.map((img) => ({
            url: img.url,
            filename: img.title || '朋友圈动态图片',
            fileType: 'image',
          })),
          initialIndex: foundIdx >= 0 ? foundIdx : idx,
          loop: true,
          enableOcr: true,
        });
      }
    }
  };

  const count = () => props.items?.length || 0;

  return (
    <Show when={count() > 0}>
      <div class={`select-none ${props.class || ''}`}>
        {/* 单图情况：微信经典自适应紧凑大图 */}
        <Show when={count() === 1}>
          {(() => {
            const item = props.items[0];
            const isVid = isVideoItem(item);
            const displayUrl = getDisplayUrl(item);
            return (
              <div
                class="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] max-w-[200px] max-h-[200px] cursor-pointer group hover:opacity-95 transition-all shadow-sm flex items-center justify-center"
                onClick={(e) => handleItemClick(item, 0, e)}
              >
                <Image
                  src={displayUrl}
                  alt={isVid ? '视频动态' : '朋友圈动态'}
                  class="w-full h-full min-w-[140px] min-h-[140px] max-w-[200px] max-h-[200px]"
                  fit="cover"
                  lazy={true}
                  radius="lg"
                  fallbackIcon={isVid ? 'i-carbon-video' : 'i-carbon-image'}
                  fallbackText={isVid ? '视频资源' : '多媒体资源'}
                  preview={false}
                />
                <Show when={isVid}>
                  <div class="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.25)] group-hover:bg-[rgba(0,0,0,0.35)] transition-colors pointer-events-none">
                    <div class="w-10 h-10 rounded-full bg-[rgba(0,0,0,0.6)] backdrop-blur-md flex items-center justify-center text-white shadow-lg border border-[rgba(255,255,255,0.2)] transition-transform group-hover:scale-105">
                      <svg class="w-4.5 h-4.5 fill-current ml-0.5" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                  <Show when={item.duration && item.duration > 0}>
                    <div class="absolute bottom-1.5 right-1.5 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm text-white text-[10px] px-1.5 py-0.5 rounded font-mono pointer-events-none">
                      {Math.round(item.duration)}s
                    </div>
                  </Show>
                </Show>
              </div>
            );
          })()}
        </Show>

        {/* 4图情况：微信经典 2x2 宫格 */}
        <Show when={count() === 4}>
          <div class="grid grid-cols-2 gap-1.5 max-w-[185px]">
            <For keyed={false} each={props.items}>
              {(item, idx) => {
                const isVid = isVideoItem(item());
                const displayUrl = getDisplayUrl(item());
                return (
                  <div
                    class="relative w-[86px] h-[86px] rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] cursor-pointer group hover:opacity-95 transition-all flex items-center justify-center"
                    onClick={(e) => handleItemClick(item(), idx, e)}
                  >
                    <Image
                      src={displayUrl}
                      alt={isVid ? '视频动态' : '朋友圈动态'}
                      class="w-full h-full"
                      fit="cover"
                      lazy={true}
                      radius="md"
                      fallbackIcon={isVid ? 'i-carbon-video' : 'i-carbon-image'}
                      fallbackText=""
                      preview={false}
                    />
                    <Show when={isVid}>
                      <div class="absolute bottom-1 right-1 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm text-white text-[9px] px-1 rounded flex items-center gap-0.5 pointer-events-none">
                        <span class="i-carbon-play-filled text-[10px]" />
                        <Show when={item().duration && item().duration > 0}>
                          <span>{Math.round(item().duration)}s</span>
                        </Show>
                      </div>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        {/* 其余多图情况（2, 3, 5, 6, 7, 8, 9）：微信经典 3 列紧凑流 */}
        <Show when={count() !== 1 && count() !== 4}>
          <div class="grid grid-cols-3 gap-1.5 max-w-[276px]">
            <For keyed={false} each={props.items}>
              {(item, idx) => {
                const isVid = isVideoItem(item());
                const displayUrl = getDisplayUrl(item());
                return (
                  <div
                    class="relative w-[86px] h-[86px] rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[rgba(30,41,59,0.8)] cursor-pointer group hover:opacity-95 transition-all flex items-center justify-center"
                    onClick={(e) => handleItemClick(item(), idx, e)}
                  >
                    <Image
                      src={displayUrl}
                      alt={isVid ? '视频动态' : '朋友圈动态'}
                      class="w-full h-full"
                      fit="cover"
                      lazy={true}
                      radius="md"
                      fallbackIcon={isVid ? 'i-carbon-video' : 'i-carbon-image'}
                      fallbackText=""
                      preview={false}
                    />
                    <Show when={isVid}>
                      <div class="absolute bottom-1 right-1 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm text-white text-[9px] px-1 rounded flex items-center gap-0.5 pointer-events-none">
                        <span class="i-carbon-play-filled text-[10px]" />
                        <Show when={item().duration && item().duration > 0}>
                          <span>{Math.round(item().duration)}s</span>
                        </Show>
                      </div>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </Show>

        {/* 视频播放器弹窗 (按需挂载，绝不在卡片常驻时空占内存与注册全局监听) */}
        <Show when={Boolean(previewVideoUrl())}>
          <VideoPlayerModal
            open={true}
            url={previewVideoUrl() || ''}
            poster={previewVideoPoster()}
            title={previewVideoTitle() || '朋友圈视频播放'}
            onClose={() => setPreviewVideoUrl(null)}
          />
        </Show>
      </div>
    </Show>
  );
}
