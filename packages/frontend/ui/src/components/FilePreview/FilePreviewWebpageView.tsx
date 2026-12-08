import { createSignal, Show, createTrackedEffect } from '../../utils/solidCompat';
import { normalizeHttpUrl } from './webpageHelper';
import { fpTheme } from './fpTheme';

export interface FilePreviewWebpageViewProps {
  url?: string;
  filename?: string;
}

/**
 * 网页预览：沉浸式 iframe 沙箱加载。
 * 大量站点因 X-Frame-Options / CSP 拒绝嵌套，超时或空白时给出「系统浏览器打开」降级。
 */
export function FilePreviewWebpageView(props: FilePreviewWebpageViewProps) {
  const [loading, setLoading] = createSignal(true);
  const [blockedHint, setBlockedHint] = createSignal(false);
  let loadTimer: ReturnType<typeof setTimeout> | undefined;

  const safeUrl = () => normalizeHttpUrl(props.url);

  createTrackedEffect(() => {
    const u = safeUrl();
    setLoading(!!u);
    setBlockedHint(false);
    if (loadTimer) clearTimeout(loadTimer);
    // 多数站点若拒绝 iframe，onload 仍可能触发；用超时+提示双轨兜底
    if (u) {
      loadTimer = setTimeout(() => {
        if (loading()) setBlockedHint(true);
      }, 4500);
    }
    return () => {
      if (loadTimer) clearTimeout(loadTimer);
    };
  });

  const openExternal = () => {
    const u = safeUrl();
    if (u) window.open(u, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      class="relative w-full h-full min-h-0 flex-1 flex flex-col items-center justify-center p-3 sm:p-5 box-border"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Show
        when={!!safeUrl()}
        fallback={
          <div class={`${fpTheme.unknownCard} max-w-md text-center`}>
            <span class="i-carbon-warning-alt text-3xl text-amber-500" />
            <p class="text-sm text-[var(--text-primary)] font-medium">无法预览该地址</p>
            <p class="text-xs text-[var(--text-secondary)]">仅支持 http / https 网页链接</p>
          </div>
        }
      >
        <div class={`relative w-full max-w-6xl h-full max-h-[86vh] min-h-[320px] flex flex-col overflow-hidden ${fpTheme.docRoot}`}>
          <div class={`shrink-0 flex items-center gap-2 px-3 py-2 ${fpTheme.docHeader}`}>
            <span class="i-carbon-earth text-sm text-[var(--text-secondary)] shrink-0" />
            <span class="truncate text-[11px] text-[var(--text-secondary)] font-mono" title={safeUrl() || ''}>
              {safeUrl()}
            </span>
            <button
              type="button"
              class={`ml-auto h-7 px-2.5 rounded-full text-[11px] border-none cursor-pointer shrink-0 inline-flex items-center gap-1 ${fpTheme.toolbarPill}`}
              onClick={openExternal}
              title="在系统浏览器中打开"
            >
              <span class="i-carbon-launch text-xs" />
              <span>浏览器打开</span>
            </button>
          </div>

          <div class="relative flex-1 min-h-0 bg-white">
            <Show when={loading()}>
              <div class={fpTheme.loadingVeil}>
                <span class="i-carbon-circle-dash animate-spin text-2xl text-brand" />
                <span class="text-xs text-[var(--text-secondary)]">正在加载网页...</span>
              </div>
            </Show>

            <iframe
              src={safeUrl()!}
              title={props.filename || '网页预览'}
              class="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads"
              referrerpolicy="no-referrer-when-downgrade"
              loading="lazy"
              onLoad={() => {
                setLoading(false);
                if (loadTimer) clearTimeout(loadTimer);
              }}
            />

            <Show when={blockedHint()}>
              <div class={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[92%] px-3 py-2 rounded-xl ${fpTheme.cardShell} text-center`}>
                <p class="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  目标站点可能禁止嵌入预览。可点击「浏览器打开」继续访问。
                </p>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
