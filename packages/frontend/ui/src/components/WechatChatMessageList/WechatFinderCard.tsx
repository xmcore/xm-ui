import { Component, Show, createSignal } from 'solid-js';
import { Image } from '../Image';
import { VideoPlayerModal } from '../VideoPlayer';
import { normalizeAvatarUrl } from './wechatBubbleUtils';

export interface ParsedFinderCard {
  nickname: string;
  desc?: string;
  thumb?: string;
  media?: string;
  duration?: string;
}

export function parseFinderContent(content?: string): ParsedFinderCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[视频号卡]')) {
    try {
      const raw = JSON.parse(t.slice('[视频号卡]'.length));
      return {
        nickname: String(raw.nickname || '视频号'),
        desc: raw.desc || undefined,
        thumb: normalizeAvatarUrl(raw.thumb) || undefined,
        media: normalizeAvatarUrl(raw.media) || raw.media || undefined,
        duration: raw.duration ? String(raw.duration) : undefined,
      };
    } catch {
      return { nickname: '视频号' };
    }
  }
  if (t.startsWith('[视频号]')) {
    return { nickname: t.replace(/^\[视频号\]\s*/, '').trim() || '视频号' };
  }
  return null;
}

interface WechatFinderCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 视频号分享卡 — 播放复用 VideoPlayerModal */
export const WechatFinderCard: Component<WechatFinderCardProps> = (props) => {
  const [open, setOpen] = createSignal(false);
  const card = () => parseFinderContent(props.content);
  const playable = () => !!(card()?.media && String(card()?.media).startsWith('http'));

  return (
    <>
      <Show when={card()} fallback={<span>{props.content}</span>}>
        {(c) => (
          <div
            class={['w-[220px] overflow-hidden rounded-xl bg-black text-left shadow-xs select-none', { 'cursor-pointer': playable() }]}
            onClick={() => { if (playable()) setOpen(true); }}
          >
            <div class="relative w-full h-[140px] bg-gray-900">
              <Show when={c().thumb} fallback={<div class="w-full h-full flex items-center justify-center"><span class="i-carbon-video text-3xl text-[rgba(255,255,255,0.5)]" /></div>}>
                <Image src={c().thumb!} alt={c().nickname} fit="cover" class="w-full h-full" radius="none" />
              </Show>
              <Show when={playable()}>
                <div class="absolute inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.25)]">
                  <span class="i-carbon-play-filled-alt text-white text-3xl drop-shadow" />
                </div>
              </Show>
              <Show when={c().duration}>
                <span class="absolute bottom-1.5 right-1.5 text-[10px] font-bold text-white bg-[rgba(0,0,0,0.55)] px-1.5 py-0.5 rounded">{c().duration}</span>
              </Show>
            </div>
            <div class="px-2.5 py-2 bg-white">
              <div class="text-xs font-semibold text-gray-900 truncate flex items-center gap-1">
                <span class="i-carbon-logo-youtube text-[var(--brand)] text-[12px]" />
                {c().nickname}
              </div>
              <Show when={c().desc}>
                <div class="text-[10px] text-gray-500 line-clamp-2 mt-0.5">{c().desc}</div>
              </Show>
            </div>
          </div>
        )}
      </Show>
      <VideoPlayerModal
        open={open()}
        url={card()?.media || ''}
        poster={card()?.thumb}
        title={card()?.nickname || '视频号'}
        onClose={() => setOpen(false)}
      />
    </>
  );
};
