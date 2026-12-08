import { Component, Show, createSignal } from 'solid-js';
import { VideoPlayerModal } from '../VideoPlayer';
import { normalizeMediaUrl } from '../../utils/resolveSnsVideo';
import { normalizeAvatarUrl } from './wechatBubbleUtils';

export interface ParsedWechatVideo {
  url: string;
  duration: string;
  poster?: string;
  playable: boolean;
}

/** 解析 [视频: mp4] / [视频封面: jpg] / [视频] 时长 */
export function parseWechatVideoContent(content?: string): ParsedWechatVideo | null {
  const t = (content || '').trim();
  if (!t) return null;

  const playable = t.match(/\[视频:\s*([^\]]+)\]\s*(.*)/);
  if (playable) {
    const rawUrl = playable[1].trim();
    const duration = playable[2].trim() || '视频';
    const url = normalizeMediaUrl(normalizeAvatarUrl(rawUrl) || rawUrl);
    const poster = rawUrl.includes('video_') && /\.mp4$/i.test(rawUrl)
      ? normalizeMediaUrl(normalizeAvatarUrl(rawUrl.replace(/\.mp4$/i, '_thumb.jpg')) || rawUrl.replace(/\.mp4$/i, '_thumb.jpg'))
      : undefined;
    return { url, duration, poster, playable: !!url };
  }

  const coverOnly = t.match(/\[视频封面:\s*([^\]]+)\]\s*(.*)/);
  if (coverOnly) {
    const rawPoster = coverOnly[1].trim();
    const duration = coverOnly[2].trim() || '视频';
    const poster = normalizeMediaUrl(normalizeAvatarUrl(rawPoster) || rawPoster);
    return { url: '', duration, poster, playable: false };
  }

  const pathMatch = t.match(/(\/api\/chat\/media\/video_[a-zA-Z0-9_.-]+\.mp4)/i);
  if (pathMatch) {
    const rawUrl = pathMatch[1];
    return {
      url: normalizeMediaUrl(normalizeAvatarUrl(rawUrl) || rawUrl),
      duration: '视频',
      poster: normalizeMediaUrl(normalizeAvatarUrl(rawUrl.replace(/\.mp4$/i, '_thumb.jpg')) || rawUrl.replace(/\.mp4$/i, '_thumb.jpg')),
      playable: true,
    };
  }

  if (t.startsWith('[视频') || t.includes('[视频消息]')) {
    return {
      url: '',
      duration: t.replace(/^\[视频(?:消息|封面)?\]\s*/, '').trim() || '视频',
      playable: false,
    };
  }
  return null;
}

interface WechatVideoBubbleProps {
  content?: string;
  isSelf?: boolean;
}

export const WechatVideoBubble: Component<WechatVideoBubbleProps> = (props) => {
  const [preview, setPreview] = createSignal<{ url: string; poster?: string; title: string } | null>(null);
  const vm = () => parseWechatVideoContent(props.content);

  return (
    <>
      <Show when={vm()} fallback={<span>{props.content}</span>}>
        {(info) => (
          <div
            class={[
              'relative overflow-hidden rounded-lg select-none max-w-[220px]',
              { 'cursor-pointer': info().playable },
            ]}
            onClick={(e) => {
              if (!info().playable || !info().url) return;
              e.stopPropagation();
              setPreview({ url: info().url, poster: info().poster, title: `视频 ${info().duration}` });
            }}
          >
            {/* 有封面：对齐微信「封面 + 中间下载/播放」形态 */}
            <Show when={info().poster}>
              <div class="w-[220px] h-[140px] bg-black relative">
                <img src={info().poster} class="w-full h-full object-cover" alt="视频封面" referrerPolicy="no-referrer" />
                <div class="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.28)]">
                  <Show
                    when={info().playable}
                    fallback={
                      <div class="w-11 h-11 rounded-full bg-[rgba(0,0,0,0.45)] flex items-center justify-center border border-[rgba(255,255,255,0.3)]">
                        <span class="i-carbon-download text-white text-xl" />
                      </div>
                    }
                  >
                    <span class="i-carbon-play-filled-alt text-white text-3xl drop-shadow" />
                  </Show>
                </div>
                <span class="absolute bottom-1.5 right-1.5 text-[10px] font-bold text-white bg-[rgba(0,0,0,0.55)] px-1.5 py-0.5 rounded">
                  {info().duration}
                </span>
                <Show when={!info().playable}>
                  <span class="absolute bottom-1.5 left-1.5 text-[9px] font-medium text-[rgba(255,255,255,0.9)] bg-[rgba(0,0,0,0.45)] px-1.5 py-0.5 rounded">
                    未下载完整视频
                  </span>
                </Show>
              </div>
            </Show>

            {/* 无封面兜底文案 */}
            <Show when={!info().poster}>
              <div class="flex items-center gap-1.5 py-0.5 px-0.5">
                <div class={['text-sm shrink-0 i-carbon-video', info().playable ? '' : 'opacity-70']} />
                <div class="flex flex-col min-w-0">
                  <span class="font-medium text-xs">
                    {info().playable ? '视频消息' : '视频未缓存'}
                  </span>
                  <span class={['text-[10px]', props.isSelf ? 'text-[rgba(255,255,255,0.8)]' : 'text-[var(--text-muted)]']}>
                    {info().duration}{info().playable ? ' · 点击播放' : ' · 请先在微信中下载'}
                  </span>
                </div>
              </div>
            </Show>
          </div>
        )}
      </Show>

      <VideoPlayerModal
        open={!!preview()}
        url={preview()?.url || ''}
        poster={preview()?.poster}
        title={preview()?.title || '视频消息'}
        onClose={() => setPreview(null)}
      />
    </>
  );
};
