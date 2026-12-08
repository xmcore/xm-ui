/**
 * BookReaderViewer — 沉浸式书籍与长文档排版阅读器组件
 * 沉淀至 @xmcore/ui 公共生态，支持分章大纲、多套护眼/摸鱼主题、实时字号与智能精修排版
 * 遵循 Solid 2.0 规范与单文件 ≤ 300 行死锁规范
 */
import { createSignal, createMemo, Show, For } from 'solid-js';
import { Button, IconButton, Input, Empty, ProBadge } from '../..';

export interface BookChapterItem {
  index: number;
  title: string;
  start_line: number;
  word_count: number;
}

export type BookReaderTheme = 'light' | 'parchment' | 'eink' | 'stealth';

export interface BookReaderViewerProps {
  title?: string;
  content: string;
  chapters?: BookChapterItem[];
  totalWords?: number;
  onOpenLocalBook?: () => void;
  onLoadFromEditor?: () => void;
  onTypeset?: () => void;
  onSelectChapter?: (lineNo: number) => void;
  isPro?: boolean;
  onUpgradePro?: () => void;
}

export function BookReaderViewer(props: BookReaderViewerProps) {
  const [theme, setTheme] = createSignal<BookReaderTheme>('light');
  const [fontSize, setFontSize] = createSignal(16);
  const [lineHeight] = createSignal(1.8);
  const [showDrawer, setShowDrawer] = createSignal(true);
  const [chapterFilter, setChapterFilter] = createSignal('');
  let contentScrollRef: HTMLDivElement | undefined;

  const filteredChapters = createMemo(() => {
    const list = props.chapters || [];
    const q = chapterFilter().trim().toLowerCase();
    if (!q) return list;
    return list.filter((c) => c.title.toLowerCase().includes(q));
  });

  const themeStyle = createMemo(() => {
    switch (theme()) {
      case 'parchment':
        return { bg: 'bg-[#f6f1e7]', text: 'text-[#3b352b]', bar: 'bg-[#eee7d8] border-[#e2d7c0]' };
      case 'eink':
        return { bg: 'bg-[#ededed]', text: 'text-[#262626]', bar: 'bg-[#e2e2e2] border-[#d4d4d4]' };
      case 'stealth':
        return { bg: 'bg-[#18181b]', text: 'text-[#4ade80] font-mono', bar: 'bg-[#27272a] border-[#3f3f46]' };
      case 'light':
      default:
        return { bg: 'bg-[#ffffff]', text: 'text-[#1f2937]', bar: 'bg-[#f9fafb] border-[#e5e7eb]' };
    }
  });

  const jumpToLine = (lineNo: number) => {
    if (contentScrollRef) {
      const approxLineHeight = fontSize() * lineHeight();
      contentScrollRef.scrollTop = Math.max(0, (lineNo - 1) * approxLineHeight);
    }
    props.onSelectChapter?.(lineNo);
  };

  return (
    <div class={`h-full w-full flex flex-col overflow-hidden select-none transition-colors duration-150 ${themeStyle().bg}`}>
      {/* 顶部阅读中枢控制栏 */}
      <div class={`h-11 px-3 border-b flex items-center justify-between shrink-0 text-xs transition-colors ${themeStyle().bar}`}>
        <div class="flex items-center gap-2 min-w-0">
          <IconButton
            icon={showDrawer() ? 'i-carbon-side-panel-open' : 'i-carbon-side-panel-close'}
            size="sm"
            onClick={() => setShowDrawer(!showDrawer())}
            title={showDrawer() ? '收起目录' : '展开目录大纲'}
          />
          <span class="i-carbon-book text-sm text-[var(--brand)] shrink-0" />
          <span class="font-semibold truncate max-w-[200px] text-[#111827]">{props.title || '长篇文档阅读'}</span>
          <Show when={props.totalWords}>
            <span class="text-[11px] text-[#9ca3af] hidden sm:inline font-mono">共 {props.totalWords?.toLocaleString()} 字</span>
          </Show>
        </div>

        {/* 核心操作、主题与排版控制区（全控件严格等高 h-7，中轴齐平） */}
        <div class="flex items-center gap-1.5 shrink-0">
          {/* 前置融合操作按钮：打开本地书籍与载入当前正文 */}
          <Show when={props.onOpenLocalBook}>
            <Button
              size="sm"
              variant="ghost"
              onClick={props.onOpenLocalBook}
              title="打开本地书籍文件 (支持 TXT / MD / EPUB)"
              class="h-7 px-2 flex items-center gap-1 text-[#4b5563] hover:text-[#111827] transition-colors"
            >
              <span class="i-carbon-folder text-sm text-[var(--brand)]" />
              <span class="hidden md:inline">打开书籍</span>
            </Button>
          </Show>

          <Show when={props.onLoadFromEditor}>
            <Button
              size="sm"
              variant="ghost"
              onClick={props.onLoadFromEditor}
              title="载入当前编辑器正文"
              class="h-7 px-2 flex items-center gap-1 text-[#4b5563] hover:text-[#111827] transition-colors"
            >
              <span class="i-carbon-document-import text-sm text-[var(--brand)]" />
              <span class="hidden md:inline">载入正文</span>
            </Button>
          </Show>

          {/* 核心主题切换栏：严格统一高度 h-7 */}
          <div class="h-7 flex items-center bg-[rgba(0,0,0,0.05)] rounded p-0.5 gap-0.5 box-border">
            <button
              type="button"
              class={`h-full px-2 rounded text-[11px] font-medium leading-none flex items-center justify-center transition-colors ${
                theme() === 'parchment' ? 'bg-[var(--brand)] text-white font-semibold' : 'opacity-70 text-[#374151]'
              }`}
              onClick={() => setTheme('parchment')}
              title="羊皮纸护眼暖色"
            >
              护眼
            </button>
            <button
              type="button"
              class={`h-full px-2 rounded text-[11px] font-medium leading-none flex items-center justify-center transition-colors ${
                theme() === 'light' ? 'bg-[var(--brand)] text-white font-semibold' : 'opacity-70 text-[#374151]'
              }`}
              onClick={() => setTheme('light')}
              title="经典纯白"
            >
              白昼
            </button>
            <button
              type="button"
              class={`h-full px-2 rounded text-[11px] font-medium leading-none flex items-center justify-center transition-colors ${
                theme() === 'eink' ? 'bg-[var(--brand)] text-white font-semibold' : 'opacity-70 text-[#374151]'
              }`}
              onClick={() => setTheme('eink')}
              title="极简水墨纸质"
            >
              水墨
            </button>
            <button
              type="button"
              class={`h-full px-2 rounded text-[11px] font-medium leading-none flex items-center justify-center transition-colors ${
                theme() === 'stealth' ? 'bg-[var(--brand)] text-white font-semibold' : 'opacity-70 text-[#374151]'
              }`}
              onClick={() => setTheme('stealth')}
              title="工位极客隐蔽代码模式"
            >
              工位
            </button>
          </div>

          {/* 字号缩放微调：严格统一高度 h-7 */}
          <div class="h-7 flex items-center bg-[rgba(0,0,0,0.05)] rounded p-0.5 gap-0.5 box-border">
            <button
              type="button"
              class="h-full w-5 flex items-center justify-center rounded text-[#4b5563] hover:bg-white hover:text-[#111827] transition-colors"
              onClick={() => setFontSize((s) => Math.max(12, s - 1))}
              title="缩小字号"
            >
              <span class="i-carbon-zoom-out text-xs" />
            </button>
            <span class="text-[11px] font-mono px-1 font-semibold text-[#374151] flex items-center justify-center h-full">
              {fontSize()}px
            </span>
            <button
              type="button"
              class="h-full w-5 flex items-center justify-center rounded text-[#4b5563] hover:bg-white hover:text-[#111827] transition-colors"
              onClick={() => setFontSize((s) => Math.min(28, s + 1))}
              title="放大字号"
            >
              <span class="i-carbon-zoom-in text-xs" />
            </button>
          </div>

          {/* 智能精修按钮：严格统一高度 h-7 */}
          <Show when={props.onTypeset}>
            <Button
              size="sm"
              variant="ghost"
              onClick={props.onTypeset}
              class="h-7 px-2 flex items-center gap-1 text-[#4b5563] hover:text-[#111827]"
            >
              <span class="i-carbon-magic-wand text-xs text-[var(--brand)]" />
              <span class="hidden sm:inline">智能精修</span>
              <ProBadge size="xs" />
            </Button>
          </Show>
        </div>
      </div>

      {/* 主阅读视口 + 章节目录联动 */}
      <div class="flex-1 min-h-0 flex overflow-hidden">
        {/* 左侧分章大纲抽屉 */}
        <Show when={showDrawer()}>
          <div class="w-64 border-r flex flex-col bg-white shrink-0 border-[#e5e7eb] overflow-hidden text-xs">
            <div class="p-2 border-b border-[#e5e7eb] flex items-center gap-1.5 shrink-0">
              <Input
                value={chapterFilter()}
                onInput={(e) => setChapterFilter(e.target.value)}
                size="sm"
                placeholder="搜索章节标题..."
                prefixIcon="i-carbon-search"
                clearable={true}
              />
            </div>
            <div class="flex-1 min-h-0 overflow-y-auto p-1 font-sans">
              <Show
                when={filteredChapters().length > 0}
                fallback={
                  <div class="p-6 flex items-center justify-center">
                    <Empty
                      compact={true}
                      icon="i-carbon-catalog"
                      description="暂无识别到章节"
                      subtitle="点击上方智能精修可自动解析"
                    />
                  </div>
                }
              >
                <div class="space-y-0.5">
                  <For keyed={false} each={filteredChapters()}>
                    {(chap) => (
                      <div
                        class="p-2 rounded hover:bg-[var(--brand-10)] hover:text-[var(--brand)] cursor-pointer transition-colors flex items-center justify-between group"
                        onClick={() => jumpToLine(chap().start_line)}
                      >
                        <span class="truncate flex-1 font-medium">{chap().title}</span>
                        <span class="text-[10px] text-[#9ca3af] shrink-0 font-mono pl-1">{chap().word_count > 0 ? `${chap().word_count}字` : `L${chap().start_line}`}</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </div>
        </Show>

        {/* 右侧主正文阅读区 */}
        <div
          ref={(el) => { contentScrollRef = el; }}
          class={`flex-1 min-w-0 h-full overflow-y-auto p-6 md:p-12 lg:px-24 select-text leading-relaxed ${themeStyle().text}`}
          style={{
            "font-size": `${fontSize()}px`,
            "line-height": `${lineHeight()}`,
          }}
        >
          <Show
            when={props.content}
            fallback={
              <div class="h-full w-full flex items-center justify-center py-16">
                <Empty
                  icon="i-carbon-book"
                  description="暂无文档正文"
                  subtitle="点击上方「打开书籍」或「载入正文」开始沉浸式阅读"
                >
                  <div class="flex items-center gap-2 mt-2">
                    <Show when={props.onOpenLocalBook}>
                      <Button size="sm" variant="primary" onClick={props.onOpenLocalBook} class="flex items-center gap-1">
                        <span class="i-carbon-folder text-xs" />
                        <span>打开本地书籍</span>
                      </Button>
                    </Show>
                    <Show when={props.onLoadFromEditor}>
                      <Button size="sm" variant="secondary" onClick={props.onLoadFromEditor} class="flex items-center gap-1">
                        <span class="i-carbon-document-import text-xs" />
                        <span>载入当前编辑器正文</span>
                      </Button>
                    </Show>
                  </div>
                </Empty>
              </div>
            }
          >
            <div class="max-w-3xl mx-auto whitespace-pre-wrap font-sans">
              {props.content}
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
}
