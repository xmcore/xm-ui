import { Component, Show } from 'solid-js';
import { fpTheme } from './fpTheme';

export interface WordDocEditorToolbarProps {
  isEditing: boolean;
  onToggleEditing: () => void;
  showOutline: boolean;
  onToggleOutline: () => void;
  headingCount: number;
  zoomLevel: number;
  onZoomChange: (delta: number) => void;
  wordCount: number;
  onCopyAll: () => void;
  copied: boolean;
  onExecCommand: (cmd: string, value?: string) => void;
  onInsertImage: () => void;
  onInsertTable: () => void;
  onInsertCallout: () => void;
  onInsertDivider: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  onOpenNative?: () => void;
}

/**
 * WordDocEditorToolbar — 拟真 Word / 现代化在线排版与阅读双模控制条
 * 严格遵循 docs/guides/page-modular.md ≤ 300 行死锁红线与无斜杠透明度规范。
 */
export const WordDocEditorToolbar: Component<WordDocEditorToolbarProps> = (props) => {
  const btnClass = fpTheme.toolbarBtn;

  return (
    <div class={fpTheme.editorBar}>
      {/* 左侧控制区 */}
      <div class="flex items-center gap-1.5 shrink-0">
        {/* 模式切换总控按钮 */}
        <button
          type="button"
          onClick={props.onToggleEditing}
          class={`px-2.5 py-1 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border-0 font-medium active:scale-95 ${
            props.isEditing
              ? 'bg-brand text-white shadow-sm ring-1 ring-inset ring-[rgba(255,255,255,0.2)]'
              : fpTheme.ghostBtn
          }`}
          title={props.isEditing ? '退出编辑并返回阅读视图' : '进入在线排版与图文编辑模式'}
        >
          <span class={props.isEditing ? 'i-carbon-view text-xs' : 'i-carbon-edit text-xs'} />
          <span>{props.isEditing ? '返回阅读' : '排版编辑'}</span>
        </button>

        <span class={fpTheme.toolbarDivider} />

        {/* 处于编辑模式时：展示专业排版工具箱 */}
        <Show when={props.isEditing}>
          {/* 标题层级套用 */}
          <div class={`flex items-center rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
            <button
              type="button"
              onClick={() => props.onExecCommand('formatBlock', 'p')}
              class={`px-1.5 py-0.5 rounded text-[11px] cursor-pointer border-0 bg-transparent ${fpTheme.ghostBtnPlain}`}
              title="正文段落"
            >
              正文
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('formatBlock', 'h1')}
              class={`px-1.5 py-0.5 rounded text-[11px] font-bold cursor-pointer border-0 bg-transparent ${fpTheme.ghostBtnPlain}`}
              title="一号大标题"
            >
              H1
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('formatBlock', 'h2')}
              class={`px-1.5 py-0.5 rounded text-[11px] font-semibold cursor-pointer border-0 bg-transparent ${fpTheme.ghostBtnPlain}`}
              title="二号子标题"
            >
              H2
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('formatBlock', 'h3')}
              class={`px-1.5 py-0.5 rounded text-[11px] font-medium cursor-pointer border-0 bg-transparent ${fpTheme.ghostBtnPlain}`}
              title="三号小节标题"
            >
              H3
            </button>
          </div>

          <span class={fpTheme.toolbarDivider} />

          {/* 字体样式格式化 */}
          <div class={`flex items-center gap-0.5 rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
            <button
              type="button"
              onClick={() => props.onExecCommand('bold')}
              class={`${btnClass} font-bold`}
              title="加粗 (Ctrl+B)"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('italic')}
              class={`${btnClass} italic font-serif`}
              title="斜体 (Ctrl+I)"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('underline')}
              class={`${btnClass} underline`}
              title="下划线 (Ctrl+U)"
            >
              U
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('strikeThrough')}
              class={`${btnClass} line-through opacity-80`}
              title="删除线"
            >
              S
            </button>
            <button
              type="button"
              onClick={() => props.onExecCommand('hiliteColor', '#fef08a')}
              class={`${btnClass} text-yellow-300`}
              title="荧光笔高亮标注"
            >
              <span class="i-carbon-color-palette text-xs" />
            </button>
          </div>

          <span class={fpTheme.toolbarDivider} />

          {/* 对齐控制 */}
          <div class={`flex items-center gap-0.5 rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
            <button type="button" onClick={() => props.onExecCommand('justifyLeft')} class={btnClass} title="居左对齐">
              <span class="i-carbon-align-horizontal-left text-xs" />
            </button>
            <button type="button" onClick={() => props.onExecCommand('justifyCenter')} class={btnClass} title="居中对齐">
              <span class="i-carbon-align-horizontal-center text-xs" />
            </button>
            <button type="button" onClick={() => props.onExecCommand('justifyRight')} class={btnClass} title="居右对齐">
              <span class="i-carbon-align-horizontal-right text-xs" />
            </button>
          </div>

          <span class={fpTheme.toolbarDivider} />

          {/* 插入组件：列表、表格、图文素材、分割线 */}
          <div class={`flex items-center gap-0.5 rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
            <button type="button" onClick={() => props.onExecCommand('insertUnorderedList')} class={btnClass} title="无序列表">
              <span class="i-carbon-list-bulleted text-xs" />
            </button>
            <button type="button" onClick={() => props.onExecCommand('insertOrderedList')} class={btnClass} title="有序列表">
              <span class="i-carbon-list-numbered text-xs" />
            </button>
            <button type="button" onClick={props.onInsertTable} class={btnClass} title="插入排版表格 (3列)">
              <span class="i-carbon-table text-xs" />
            </button>
            <button type="button" onClick={props.onInsertImage} class={`${btnClass} text-brand`} title="插入配图素材 / 图片 URL">
              <span class="i-carbon-image text-xs" />
            </button>
            <button type="button" onClick={props.onInsertCallout} class={`${btnClass} text-blue-300`} title="插入注意/提示卡片">
              <span class="i-carbon-information text-xs" />
            </button>
            <button type="button" onClick={props.onInsertDivider} class={btnClass} title="插入分割线">
              <span class="i-carbon-row text-xs" />
            </button>
          </div>

          <span class={fpTheme.toolbarDivider} />

          {/* 撤销 / 重做 */}
          <div class={`flex items-center gap-0.5 rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
            <button type="button" onClick={() => props.onExecCommand('undo')} class={btnClass} title="撤销 (Ctrl+Z)">
              <span class="i-carbon-undo text-xs" />
            </button>
            <button type="button" onClick={() => props.onExecCommand('redo')} class={btnClass} title="重做 (Ctrl+Y)">
              <span class="i-carbon-redo text-xs" />
            </button>
          </div>
        </Show>

        {/* 处于阅读模式时：展示大纲按钮 */}
        <Show when={!props.isEditing}>
          <button
            type="button"
            onClick={props.onToggleOutline}
            class={`px-2 py-1 rounded-lg text-xs flex items-center gap-1.5 transition cursor-pointer border-0 ${
              props.showOutline
                ? 'bg-brand text-white font-medium shadow-sm'
                : fpTheme.ghostBtnPlain
            }`}
            title="显示/隐藏大纲目录导航"
          >
            <span class="i-carbon-table-of-contents text-xs" />
            <span>大纲 ({props.headingCount})</span>
          </button>
        </Show>

        <span class={fpTheme.toolbarDivider} />

        {/* 缩放调整器 */}
        <div class={`flex items-center gap-1 rounded-lg p-0.5 ${fpTheme.controlCluster}`}>
          <button
            type="button"
            onClick={() => props.onZoomChange(-10)}
            disabled={props.zoomLevel <= 70}
            class={`${btnClass} disabled:opacity-30`}
            title="缩小纸张"
          >
            <span class="i-carbon-subtract text-xs" />
          </button>
          <span class={`text-[11px] font-mono px-1.5 ${fpTheme.docTitle}`}>
            {props.zoomLevel}%
          </span>
          <button
            type="button"
            onClick={() => props.onZoomChange(10)}
            disabled={props.zoomLevel >= 150}
            class={`${btnClass} disabled:opacity-30`}
            title="放大纸张"
          >
            <span class="i-carbon-add text-xs" />
          </button>
        </div>

        <span class={`text-[11px] font-mono ml-1 ${fpTheme.docMuted}`}>
          共 {props.wordCount} 字
        </span>
      </div>

      {/* 右侧操作区：保存按钮、复制、系统程序打开 */}
      <div class="flex items-center gap-2 shrink-0">
        <Show when={props.isEditing && props.onSave}>
          <button
            type="button"
            onClick={props.onSave}
            disabled={props.isSaving}
            class="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold text-white bg-brand hover:bg-brand-6 shadow-sm transition-all cursor-pointer border-0 active:scale-95 disabled:opacity-50"
            title="保存当前排版编辑到知识库文档 (Ctrl+S)"
          >
            <Show when={props.isSaving} fallback={<span class="i-carbon-save text-xs" />}>
              <span class="i-lucide-loader-2 animate-spin text-xs" />
            </Show>
            <span>{props.isSaving ? '保存中...' : '保存修改'}</span>
          </button>
        </Show>

        <button
          type="button"
          onClick={props.onCopyAll}
          class={`${fpTheme.ghostBtn} active:scale-95`}
          title="一键复制全文"
        >
          <span class={props.copied ? 'i-carbon-checkmark text-green-400 text-xs' : 'i-carbon-copy text-xs'} />
          <span>{props.copied ? '已复制' : '复制全文'}</span>
        </button>

        <Show when={props.onOpenNative}>
          <button
            type="button"
            onClick={props.onOpenNative}
            class={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 transition cursor-pointer border-0 active:scale-95`}
            title="在本地 WPS 或 Word 中打开编辑原件"
          >
            <span class="i-carbon-application text-xs" />
            <span>系统程序打开</span>
          </button>
        </Show>
      </div>
    </div>
  );
};
