import { Component, Show, For, createSignal, createMemo, createEffect } from 'solid-js';
import { parseWordDocument, type ParsedDocBlock } from './officeParser';
import { toPreviewAssetUrl } from './utils';
import { WordDocEditorToolbar } from './WordDocEditorToolbar';
import { WordDocBlockRenderer } from './WordDocBlockRenderer';
import { scrollToFirstHighlight } from './highlightUtils';
import {
  executeEditorCommand,
  insertImageIntoEditor,
  insertTableIntoEditor,
  insertCalloutIntoEditor,
  insertDividerIntoEditor,
  domToKnowledgeMarkdown,
} from './WordDocEditorHelper';
import { toast } from '../Toast';
import { fpTheme } from './fpTheme';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface WordDocViewerProps {
  filename: string;
  textContent?: string;
  url?: string;
  onOpenNative?: () => void;
  onDownload?: () => void;
  onSave?: (newContent: string) => void | Promise<void>;
  highlightText?: string;
  highlightKeywords?: string[];
  scrollToHighlight?: boolean;
}

/**
 * WordDocViewer — 全生态通用 Word (.docx/.doc) 高保真纸张排版阅读与在线排版编辑器
 *
 * 拟真 Word A4 纸张页面，支持大纲目录、图文并排素材渲染、在线排版格式化与即时存盘。
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */
export const WordDocViewer: Component<WordDocViewerProps> = (props) => {
  const [showOutline, setShowOutline] = createSignal(true);
  const [zoomLevel, setZoomLevel] = createSignal(100);
  const [copied, setCopied] = createSignal(false);
  const [isEditing, setIsEditing] = createSignal(false);
  const [isSaving, setIsSaving] = createSignal(false);
  const [lightboxImg, setLightboxImg] = createSignal<string | null>(null);

  let editorRef: HTMLDivElement | undefined;
  let paperScrollEl: HTMLDivElement | undefined;

  const doc = createMemo(() => parseWordDocument(props.textContent || '', props.filename));

  createEffect(() => {
    const _content = props.textContent;
    const ht = props.highlightText;
    const hks = props.highlightKeywords;
    if (!isEditing() && (props.scrollToHighlight || ht || (hks?.length ?? 0) > 0)) {
      scrollToFirstHighlight(paperScrollEl, props.scrollToHighlight ?? true);
    }
  });

  const handleCopy = async () => {
    if (!props.textContent) return;
    try {
    await writeSystemClipboardText(props.textContent).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSave = async () => {
    if (!editorRef || !props.onSave) return;
    setIsSaving(true);
    try {
      const markdown = domToKnowledgeMarkdown(editorRef);
      await props.onSave(markdown);
      toast.success('Word 排版内容已保存并同步至知识库');
      setIsEditing(false);
    } catch (e: any) {
      toast.error(`保存失败: ${e?.message || String(e)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleInsertImagePrompt = () => {
    const url = window.prompt('请输入图片网络 URL 或本地绝对路径:');
    if (url) {
      const alt = window.prompt('请输入图片说明（如接线图、操作步骤示意）:') || 'Word配图';
      insertImageIntoEditor(toPreviewAssetUrl(url), alt);
    }
  };

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div class="relative w-full h-full min-h-0 flex flex-col overflow-hidden bg-transparent text-[var(--text-primary,#111827)] select-text">
      {/* 顶部现代化双模工具条 */}
      <WordDocEditorToolbar
        isEditing={isEditing()}
        onToggleEditing={() => setIsEditing(!isEditing())}
        showOutline={showOutline()}
        onToggleOutline={() => setShowOutline(!showOutline())}
        headingCount={doc().headings.length}
        zoomLevel={zoomLevel()}
        onZoomChange={(delta) => setZoomLevel((z) => Math.max(70, Math.min(150, z + delta)))}
        wordCount={doc().wordCount}
        onCopyAll={handleCopy}
        copied={copied()}
        onExecCommand={executeEditorCommand}
        onInsertImage={handleInsertImagePrompt}
        onInsertTable={() => insertTableIntoEditor(3, 3)}
        onInsertCallout={insertCalloutIntoEditor}
        onInsertDivider={insertDividerIntoEditor}
        onSave={props.onSave ? handleSave : undefined}
        isSaving={isSaving()}
        onOpenNative={props.onOpenNative}
      />

      {/* 主舞台区域：大纲侧栏 + A4 拟真容器 */}
      <div class="flex-1 w-full min-h-0 flex overflow-hidden">
        {/* 左侧大纲导航抽屉 */}
        <Show when={!isEditing() && showOutline() && doc().headings.length > 0}>
          <div class={fpTheme.sidebar}>
            <div class={`text-[11px] font-bold uppercase tracking-wider mb-2 ${fpTheme.docMuted}`}>
              文档大纲目录
            </div>
            <div class="flex flex-col gap-1">
              <For keyed={false} each={doc().headings}>
                {(h) => (
                  <button
                    type="button"
                    onClick={() => scrollToHeading(h().id)}
                    class={fpTheme.outlineLink}
                    style={{ 'padding-left': `${(h().level - 1) * 12 + 8}px` }}
                    title={h().text}
                  >
                    {h().text}
                  </button>
                )}
              </For>
            </div>
          </div>
        </Show>

        {/* 拟真 Word 页面滚动容器（纯白通栏画布，自适应左右铺满） */}
        <div class={fpTheme.paperScroll}>
          {/* 编辑模式下的 contentEditable 纸张 */}
          <Show when={isEditing()}>
            <div
              ref={editorRef}
              contentEditable={true}
              class={`${fpTheme.paperBody} outline-none`}
              style={{
                transform: `scale(${zoomLevel() / 100})`,
                'margin-bottom': `${(zoomLevel() - 100) * 8}px`,
              }}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                  e.preventDefault();
                  void handleSave();
                }
              }}
            >
              <h1 class="text-2xl font-bold text-center text-[#111827] pb-4 mb-6 border-b border-[#e5e7eb]">
                {doc().title}
              </h1>
              <For keyed={false} each={doc().blocks}>
                {(b) => (
                  <Show
                    when={b().type === 'image'}
                    fallback={
                      <Show when={b().type === 'heading'} fallback={<p class="my-2">{b().text}</p>}>
                        <h2 class="text-lg font-bold my-3">{b().text}</h2>
                      </Show>
                    }
                  >
                    <div class="text-center my-4">
                      <img
                        src={toPreviewAssetUrl(b().src || '')}
                        alt={b().alt}
                        class="max-w-[90%] rounded-lg shadow-md border border-gray-200 inline-block"
                      />
                      <p class="text-xs text-gray-500 mt-1">{b().alt}</p>
                    </div>
                  </Show>
                )}
              </For>
            </div>
          </Show>

          {/* 阅读排版模式下的高保真自适应纸张 */}
          <Show when={!isEditing()}>
            <div
              class={`${fpTheme.paperBody} transition-all transform origin-top`}
              style={{
                transform: `scale(${zoomLevel() / 100})`,
                'margin-bottom': `${(zoomLevel() - 100) * 8}px`,
              }}
            >
              <h1 class="text-2xl font-bold text-center text-[#111827] pb-4 mb-6 border-b border-[#e5e7eb] tracking-tight">
                {doc().title}
              </h1>

              {/* 结构化内容渲染树 */}
              <div ref={(el) => { paperScrollEl = el; }} class="flex flex-col gap-4 text-sm leading-relaxed text-[#374151]">
                <For keyed={false} each={doc().blocks}>
                  {(b: ParsedDocBlock) => (
                    <WordDocBlockRenderer
                      block={b()}
                      highlightText={props.highlightText}
                      highlightKeywords={props.highlightKeywords}
                      onImageClick={(url) => setLightboxImg(url)}
                    />
                  )}
                </For>
              </div>
            </div>
          </Show>
        </div>
      </div>

      {/* 配图点击灯箱放大浮层 */}
      <Show when={lightboxImg()}>
        <div
          class="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(255,255,255,0.55)] backdrop-blur-md p-6 cursor-zoom-out"
          onClick={() => setLightboxImg(null)}
        >
          <img
            src={lightboxImg()!}
            class="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl"
          />
        </div>
      </Show>
    </div>
  );
};
