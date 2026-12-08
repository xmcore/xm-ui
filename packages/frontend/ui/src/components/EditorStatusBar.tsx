import { Component } from 'solid-js';
import { Tag } from './Tag';

export interface EditorStatusBarProps {
  line?: number;
  col?: number;
  totalLines?: number;
  charCount?: number;
  selectedChars?: number;
  encoding?: string;
  lineEnding?: 'CRLF' | 'LF';
  indentType?: string;
  language?: string;
  isReadOnly?: boolean;
  class?: string;
  onEncodingChange?: (encoding: string) => void;
  onLineEndingChange?: (ending: 'CRLF' | 'LF') => void;
  onIndentChange?: (indent: string) => void;
}

/**
 * 生产级标准编辑器状态栏
 * 沉淀至 @xmcore/ui，供所有代码与文本类产品通用
 */
export const EditorStatusBar: Component<EditorStatusBarProps> = (props) => {
  const line = () => props.line ?? 1;
  const col = () => props.col ?? 1;
  const total = () => props.totalLines ?? 1;
  const chars = () => props.charCount ?? 0;
  const sel = () => props.selectedChars ?? 0;
  const enc = () => props.encoding ?? 'UTF-8';
  const eol = () => props.lineEnding ?? 'LF';
  const indent = () => props.indentType ?? '4 空格';
  const lang = () => props.language ?? 'Plain Text';

  return (
    <footer
      class={[
        'min-h-7 py-1 px-3 bg-[#f3f4f6] border-t border-[#e5e7eb] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-[var(--text-secondary,#6b7280)] select-none shrink-0 font-mono',
        props.class,
      ]}
    >
      {/* 左侧：光标坐标与选择统计 */}
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
        <div class="flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-[var(--text-primary,#111827)] transition-colors">
          <span class="i-carbon-location text-xs text-[var(--brand)] shrink-0" />
          <span>第 {line()} 行, 第 {col()} 列</span>
        </div>

        <span class="text-[#d1d5db] shrink-0">|</span>

        <div class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 whitespace-nowrap shrink-0">
          <span>共 {total()} 行</span>
          <span>({chars()} 字符)</span>
          {sel() > 0 && (
            <span class="text-[var(--brand)] font-medium">已选中 {sel()} 字</span>
          )}
        </div>

        {props.isReadOnly && (
          <Tag type="warning" size="sm" class="py-0 px-1 text-[10px] shrink-0 whitespace-nowrap">
            只读模式
          </Tag>
        )}
      </div>

      {/* 右侧：环境元数据与模式切换 */}
      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
        {/* 缩进配置 */}
        <button
          type="button"
          class="whitespace-nowrap shrink-0 hover:text-[var(--brand)] hover:bg-white px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          onClick={() => {
            const next = indent() === '4 空格' ? '2 空格' : indent() === '2 空格' ? 'Tab (4)' : '4 空格';
            props.onIndentChange?.(next);
          }}
          title="点击切换缩进风格"
        >
          {indent()}
        </button>

        <span class="text-[#d1d5db] shrink-0">|</span>

        {/* 换行符 */}
        <button
          type="button"
          class="whitespace-nowrap shrink-0 hover:text-[var(--brand)] hover:bg-white px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          onClick={() => props.onLineEndingChange?.(eol() === 'CRLF' ? 'LF' : 'CRLF')}
          title="点击切换行尾换行符 (CRLF/LF)"
        >
          {eol()}
        </button>

        <span class="text-[#d1d5db] shrink-0">|</span>

        {/* 字符集编码 */}
        <button
          type="button"
          class="whitespace-nowrap shrink-0 hover:text-[var(--brand)] hover:bg-white px-1.5 py-0.5 rounded cursor-pointer transition-colors"
          onClick={() => {
            const next = enc() === 'UTF-8' ? 'GBK' : enc() === 'GBK' ? 'UTF-16 LE' : 'UTF-8';
            props.onEncodingChange?.(next);
          }}
          title="点击快速切换编码嗅探与解析方式"
        >
          {enc()}
        </button>

        <span class="text-[#d1d5db] shrink-0">|</span>

        {/* 语言语法标识 */}
        <div class="flex items-center gap-1 whitespace-nowrap shrink-0 text-[var(--brand)] font-semibold">
          <span class="i-carbon-code text-xs shrink-0" />
          <span>{lang()}</span>
        </div>
      </div>
    </footer>
  );
};
