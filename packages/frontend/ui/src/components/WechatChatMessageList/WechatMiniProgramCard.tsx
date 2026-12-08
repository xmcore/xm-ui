import { Component, Show, createSignal, createMemo, onSettled } from 'solid-js';
import { Image } from '../Image';
import { normalizeMediaUrl } from '../../utils/resolveSnsVideo';
import { resolveMiniprogramThumb } from './resolveChatMedia';
import { proxyWechatCdnUrl } from './wechatBubbleUtils';

export interface ParsedMiniProgramCard {
  title: string;
  source: string;
  thumb?: string;
  des?: string;
  logo?: string;
  /** 微信 Bubble 整卡位图：仅展示图片，避免标题/来源与位图重复 */
  full?: boolean;
}

/** 仅接受 http(s) 或本地媒体直链；丢弃 hex fileid 等不可显示值 */
function resolveCardMediaUrl(raw?: string): string | undefined {
  const v = (raw || '').trim();
  if (!v) return undefined;
  if (v.startsWith('/api/chat/media/')) return normalizeMediaUrl(v);
  const proxied = proxyWechatCdnUrl(v);
  return proxied ? normalizeMediaUrl(proxied) : undefined;
}

/** 解析 `[小程序卡]{...json}` 或降级 `[小程序] 标题` */
export function parseMiniProgramContent(content?: string): ParsedMiniProgramCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[小程序卡]')) {
    try {
      const raw = JSON.parse(t.slice('[小程序卡]'.length));
      const thumb = resolveCardMediaUrl(raw.thumb || raw.u || raw.thumburl);
      const full = raw.full === true || raw.full === 1
        || (typeof thumb === 'string' && thumb.includes('/mp_bubble_'));
      return {
        title: String(raw.title || raw.t || '微信小程序'),
        source: String(raw.source || raw.s || '微信小程序'),
        thumb,
        des: raw.des || raw.d || undefined,
        logo: resolveCardMediaUrl(raw.logo || raw.weappiconurl),
        full,
      };
    } catch {
      return { title: '微信小程序', source: '微信小程序' };
    }
  }
  if (t.startsWith('[小程序]')) {
    return { title: t.replace(/^\[小程序\]\s*/, '').trim() || '微信小程序', source: '微信小程序' };
  }
  return null;
}

interface WechatMiniProgramCardProps {
  content?: string;
  isSelf?: boolean;
  /** 消息 local_id，可视区补物化封面 */
  messageId?: string | number;
  /** 消息 create_time（秒） */
  capturedAt?: number;
  /** 会话 wxid / chatroom id */
  talker?: string;
  accountId?: string;
}

/** 微信小程序分享气泡卡（封面 + 标题 + 来源；或 Bubble 整卡位图） */
export const WechatMiniProgramCard: Component<WechatMiniProgramCardProps> = (props) => {
  const parsed = createMemo(() => parseMiniProgramContent(props.content));
  const [lazyThumb, setLazyThumb] = createSignal<string | undefined>();
  const [lazyFull, setLazyFull] = createSignal(false);
  const [thumbHint, setThumbHint] = createSignal('');
  let rootEl: HTMLDivElement | undefined;

  const card = createMemo(() => {
    const base = parsed();
    if (!base) return null;
    const thumb = lazyThumb() || base.thumb;
    const full = lazyFull() || base.full || (typeof thumb === 'string' && thumb.includes('/mp_bubble_'));
    return { ...base, thumb, full };
  });

  onSettled(() => {
    if (typeof IntersectionObserver === 'undefined') return () => {};
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const c = card();
        if (c?.thumb) return;
        const lid = Number(props.messageId);
        if (!Number.isFinite(lid) || lid <= 0) {
          setThumbHint('封面未就绪');
          return;
        }
        setThumbHint('正在加载封面…');
        void resolveMiniprogramThumb({
          localId: lid,
          createTime: props.capturedAt,
          talker: props.talker,
          account: props.accountId,
        }).then((hit) => {
          if (hit?.url) {
            setLazyThumb(hit.url);
            setLazyFull(!!hit.full);
            setThumbHint('');
          } else {
            setThumbHint('封面无法加载');
          }
        });
      },
      { rootMargin: '120px', threshold: 0.01 },
    );
    if (rootEl) io.observe(rootEl);
    return () => io.disconnect();
  });

  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div ref={rootEl}>
          <Show
            when={c().full && c().thumb}
            fallback={
              <div class="w-[220px] overflow-hidden rounded-xl bg-white border border-[#e5e7eb] text-left shadow-xs select-none">
                <div class="w-full h-[120px] bg-[#f3f4f6] overflow-hidden flex flex-col items-center justify-center gap-1">
                  <Show
                    when={c().thumb}
                    fallback={
                      <>
                        <span class="i-carbon-image text-3xl text-gray-300" />
                        <Show when={thumbHint()}>
                          <span class="text-[10px] text-gray-400">{thumbHint()}</span>
                        </Show>
                      </>
                    }
                  >
                    <Image src={c().thumb!} alt={c().title} fit="cover" class="w-full h-full" radius="none" />
                  </Show>
                </div>
                <div class="px-2.5 py-2 flex flex-col gap-1">
                  <span class="text-xs font-semibold text-gray-900 line-clamp-2 leading-snug">{c().title}</span>
                  <Show when={c().des}>
                    <span class="text-[10px] text-gray-500 line-clamp-1">{c().des}</span>
                  </Show>
                  <div class="flex items-center gap-1.5 pt-1 border-t border-gray-100 mt-0.5">
                    <Show
                      when={c().logo}
                      fallback={<span class="i-carbon-application-mobile text-[12px] text-[var(--brand)] shrink-0" />}
                    >
                      <Image src={c().logo!} alt="" fit="contain" class="w-3.5 h-3.5 rounded-sm shrink-0" radius="sm" />
                    </Show>
                    <span class="text-[10px] text-gray-500 truncate">{c().source || '小程序'}</span>
                  </div>
                </div>
              </div>
            }
          >
            <div class="w-[220px] overflow-hidden rounded-xl border border-[#e5e7eb] shadow-xs select-none bg-white">
              <Image src={c().thumb!} alt={c().title} fit="cover" class="w-full h-auto block" radius="none" />
            </div>
          </Show>
        </div>
      )}
    </Show>
  );
};
