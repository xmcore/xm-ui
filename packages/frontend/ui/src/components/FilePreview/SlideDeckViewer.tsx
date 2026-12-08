import { createSignal, createMemo, createEffect, onCleanup, Show, For, createTrackedEffect } from '../../utils/solidCompat';
import { extractPptxPackage, parseMarkdownToSlides, type SlideDeckData, type SlideItem } from './pptxLoader';
import { fpTheme } from './fpTheme';

export interface SlideDeckViewerProps {
  url?: string;
  filename: string;
  textContent?: string;
  onOpenNative?: () => void;
  onDownload?: () => void;
}

/**
 * SlideDeckViewer — 全生态通用 PPT / PPTX 演示幻灯片高保真沉浸式放映中枢
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线与无斜杠透明度规范。
 */
export function SlideDeckViewer(props: SlideDeckViewerProps) {
  const [deck, setDeck] = createSignal<SlideDeckData | null>(null);
  const [currentIndex, setCurrentIndex] = createSignal(0);
  const [loading, setLoading] = createSignal(false);
  const [isFullscreen, setIsFullscreen] = createSignal(false);
  let containerRef: HTMLDivElement | undefined;

  createTrackedEffect(() => {
    const url = props.url;
    const txt = props.textContent;

    if (url && (url.toLowerCase().endsWith('.pptx') || props.filename.toLowerCase().endsWith('.pptx'))) {
      setLoading(true);
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then(async (buf) => {
          const parsed = await extractPptxPackage(buf);
          if (parsed.slides.length > 0) {
            setDeck(parsed);
          } else if (txt) {
            setDeck(parseMarkdownToSlides(txt));
          }
        })
        .catch(() => {
          if (txt) setDeck(parseMarkdownToSlides(txt));
        })
        .finally(() => setLoading(false));
      return;
    }

    if (txt) {
      setDeck(parseMarkdownToSlides(txt));
    }
  });

  const slides = createMemo(() => deck()?.slides || []);
  const currentSlide = createMemo<SlideItem | undefined>(() => slides()[currentIndex()]);

  const goNext = () => {
    if (currentIndex() < slides().length - 1) setCurrentIndex((i) => i + 1);
  };
  const goPrev = () => {
    if (currentIndex() > 0) setCurrentIndex((i) => i - 1);
  };

  createTrackedEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape' && isFullscreen()) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    onCleanup(() => window.removeEventListener('keydown', onKeyDown));
  });

  const toggleFullscreen = () => {
    if (!containerRef) return;
    if (!isFullscreen()) {
      if (containerRef.requestFullscreen) void containerRef.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) void document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      class={`${fpTheme.docRoot} relative`}
    >
      {/* 顶部控制栏 */}
      <div class={fpTheme.docHeader}>
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-8 h-8 rounded-lg bg-[rgba(245,158,11,0.18)] text-amber-400 flex items-center justify-center text-lg shrink-0">
            <span class="i-carbon-presentation-file" />
          </div>
          <div class="flex items-center gap-2 min-w-0">
            <span class={`${fpTheme.docTitle} font-bold max-w-[280px]`} title={props.filename}>
              {props.filename}
            </span>
            <Show when={slides().length > 0}>
              <span class={fpTheme.badge}>
                {currentIndex() + 1} / {slides().length}
              </span>
            </Show>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleFullscreen}
            class={`${fpTheme.ghostBtn} active:scale-95 border-0`}
            title="全屏演示放映 (支持按键翻页)"
          >
            <span class={isFullscreen() ? 'i-carbon-minimize' : 'i-carbon-maximize'} />
            <span>{isFullscreen() ? '退出全屏' : '全屏放映'}</span>
          </button>
          <Show when={props.onOpenNative}>
            <button
              type="button"
              onClick={props.onOpenNative}
              class={`${fpTheme.ghostBtn} active:scale-95 border-0`}
            >
              <span class="i-carbon-application" />
              <span>本地打开</span>
            </button>
          </Show>
          <Show when={props.onDownload}>
            <button
              type="button"
              onClick={props.onDownload}
              class="flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-brand text-white hover:bg-brand-6 transition cursor-pointer border-0 shadow active:scale-95"
            >
              <span class="i-carbon-download" />
              <span>下载</span>
            </button>
          </Show>
        </div>
      </div>

      {/* 主演示舞台 */}
      <div class={`flex-1 min-h-0 relative flex items-center justify-center p-6 overflow-hidden ${fpTheme.slideCanvas}`}>
        <Show when={loading()}>
          <div class={`flex flex-col items-center gap-3 ${fpTheme.docMuted}`}>
            <span class="i-carbon-circle-dash animate-spin text-3xl text-amber-400" />
            <span class="text-xs">正在解析 PPTX 幻灯片与图文矩阵...</span>
          </div>
        </Show>

        <Show when={!loading() && currentSlide()}>
          {(slide) => (
            <div class={fpTheme.slideCard}>
              <div class="flex items-center justify-between pb-4 border-b border-[rgba(15,23,42,0.08)] shrink-0">
                <h2 class="text-xl md:text-2xl font-bold text-[var(--text-primary)] tracking-wide truncate max-w-[600px]">
                  {slide().title}
                </h2>
                <span class={`text-xs font-mono ${fpTheme.docMuted}`}>
                  SLIDE {slide().page}
                </span>
              </div>

              <div class="flex-1 min-h-0 pt-6 flex flex-col md:flex-row gap-6 overflow-y-auto xm-scrollbar">
                <div class="flex-1 flex flex-col gap-4">
                  <For keyed={false} each={slide().bullets}>
                    {(bullet) => (
                      <div class="flex items-start gap-3">
                        <span class="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-1.5 shadow-sm" />
                        <span class="text-sm md:text-base text-[var(--text-primary)] leading-relaxed">
                          {bullet()}
                        </span>
                      </div>
                    )}
                  </For>
                  <For keyed={false} each={slide().paragraphs}>
                    {(para) => (
                      <p class={`text-sm leading-relaxed ${fpTheme.docMuted}`}>
                        {para()}
                      </p>
                    )}
                  </For>
                </div>

                <Show when={slide().imageUrls.length > 0}>
                  <div class="w-full md:w-72 shrink-0 flex flex-col gap-3 justify-center items-center">
                    <For keyed={false} each={slide().imageUrls}>
                      {(imgUrl) => (
                        <img
                          src={imgUrl()}
                          alt="幻灯片配图"
                          class="max-w-full max-h-48 rounded-xl object-contain border border-[rgba(255,255,255,0.1)] shadow-lg"
                        />
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              <div class={`pt-4 border-t border-[rgba(15,23,42,0.06)] flex items-center justify-between text-xs shrink-0 ${fpTheme.docMuted}`}>
                <span>按 ← / → 方向键或空格键快速翻页</span>
                <span class="font-mono">第 {currentIndex() + 1} 页 / 共 {slides().length} 页</span>
              </div>
            </div>
          )}
        </Show>

        {/* 悬浮左右翻页箭头 */}
        <Show when={slides().length > 1}>
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex() === 0}
            class={`${fpTheme.navBtn} left-4 disabled:opacity-20 text-xl border-0 active:scale-95`}
            title="上一页 (ArrowLeft)"
          >
            <span class="i-carbon-chevron-left" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={currentIndex() === slides().length - 1}
            class={`${fpTheme.navBtn} right-4 disabled:opacity-20 text-xl border-0 active:scale-95`}
            title="下一页 (ArrowRight)"
          >
            <span class="i-carbon-chevron-right" />
          </button>
        </Show>
      </div>

      {/* 底部幻灯片缩略胶卷 */}
      <Show when={slides().length > 1}>
        <div class={fpTheme.filmstrip}>
          <For keyed={false} each={slides()}>
            {(slide, idx) => (
              <div
                onClick={() => setCurrentIndex(idx)}
                class={`h-14 w-24 shrink-0 rounded-lg p-2 cursor-pointer transition-all flex flex-col justify-between border ${
                  currentIndex() === idx
                    ? 'border-brand bg-[rgba(var(--brand-rgb),0.15)] shadow-md scale-105 ring-2 ring-brand'
                    : 'border-[rgba(15,23,42,0.1)] bg-[rgba(255,255,255,0.28)] hover:bg-[rgba(255,255,255,0.45)]'
                }`}
                title={`跳转到第 ${idx + 1} 页: ${slide().title}`}
              >
                <span class="text-[10px] font-bold text-[var(--text-primary)] truncate">{slide().title}</span>
                <span class={`text-[9px] font-mono ${fpTheme.docMuted}`}>P.{idx + 1}</span>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  );
}

export default SlideDeckViewer;
