import { Component, Show, createSignal, onSettled } from 'solid-js';
import { Image } from '../Image';
import { normalizeMediaUrl } from '../../utils/resolveSnsVideo';
import { resolveChatImageUrl } from './resolveChatMedia';

interface WechatImageBubbleProps {
  content?: string;
  isSelf?: boolean;
  onPreview?: (url: string) => void;
}

function extractImgMd5(raw: string): string {
  const m = raw.match(/chat_img_([a-fA-F0-9]{16,64})/i);
  return m?.[1]?.toLowerCase() || '';
}

/** 聊天图片气泡：绝对地址加载 + 可视区触发解密 + 居中失败占位 */
export const WechatImageBubble: Component<WechatImageBubbleProps> = (props) => {
  const [status, setStatus] = createSignal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [src, setSrc] = createSignal('');
  const [retry, setRetry] = createSignal(0);
  let rootEl: HTMLDivElement | undefined;

  const rawContent = () => (props.content || '').trim();
  const isPlaceholder = () => rawContent() === '[图片]' || rawContent().startsWith('[图片]');

  const buildSrc = (raw: string) => {
    const v = raw.trim();
    if (!v || v === '[图片]' || v.startsWith('[图片]')) return '';
    const abs = normalizeMediaUrl(v);
    const n = retry();
    if (n <= 0) return abs;
    const sep = abs.includes('?') ? '&' : '?';
    return `${abs}${sep}_r=${n}`;
  };

  const tryResolve = async () => {
    const raw = rawContent();
    if (isPlaceholder()) {
      setStatus('error');
      return;
    }
    setStatus('loading');
    const md5 = extractImgMd5(raw);
    if (md5) {
      const resolved = await resolveChatImageUrl(md5);
      if (resolved) {
        setSrc(normalizeMediaUrl(resolved));
        setStatus('ready');
        return;
      }
    }
    // 直链/相对路径：触发媒体服务按需解密
    const direct = buildSrc(raw);
    if (!direct) {
      setStatus('error');
      return;
    }
    setSrc(direct);
    setStatus('ready');
  };

  onSettled(() => {
    if (typeof IntersectionObserver === 'undefined') {
      void tryResolve();
      return () => {};
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        void tryResolve();
      },
      { root: null, rootMargin: '120px', threshold: 0.01 },
    );
    const el = rootEl;
    if (el) io.observe(el);
    else void tryResolve();
    return () => io.disconnect();
  });

  return (
    <div
      ref={rootEl}
      class="w-[160px] h-[160px] max-w-[240px] max-h-[240px] rounded-lg overflow-hidden border border-[#e5e7eb] bg-[#f3f4f6] select-none"
    >
      <Show when={status() === 'ready' && src()}>
        <Image
          src={src()}
          alt="聊天图片"
          fit="cover"
          class="w-full h-full cursor-pointer"
          radius="none"
          preview={false}
          fallbackText="图片无法加载"
          onError={() => setStatus('error')}
          onClick={(e) => {
            e.stopPropagation();
            if (src()) props.onPreview?.(src());
          }}
        />
      </Show>
      <Show when={status() === 'idle' || status() === 'loading'}>
        <div class="w-full h-full flex flex-col items-center justify-center gap-1.5 text-gray-400">
          <span class="i-carbon-image text-2xl shrink-0" />
          <span class="text-[11px]">{status() === 'loading' ? '正在加载图片…' : '等待显示…'}</span>
        </div>
      </Show>
      <Show when={status() === 'error'}>
        <div
          class="w-full h-full flex flex-col items-center justify-center gap-1.5 px-3 text-center cursor-pointer hover:bg-gray-100 transition-colors"
          title="点击重试"
          onClick={(e) => {
            e.stopPropagation();
            setRetry((n) => n + 1);
            void tryResolve();
          }}
        >
          <span class="i-carbon-image text-2xl text-gray-400 shrink-0" />
          <span class="text-[11px] text-gray-500 leading-snug">
            {isPlaceholder() ? '图片未下载或已过期' : '图片无法加载'}
          </span>
          <span class="text-[10px] text-gray-400">点击重试</span>
        </div>
      </Show>
    </div>
  );
};

export default WechatImageBubble;
