/**
 * OfficeFormatDropzone.tsx — 办公全格式拖拽嗅探吸附工作台零件
 * 严格遵循 AGENTS.md 规范：零 Emoji、纯净浅色、单文件 ≤ 300 行。
 */

import { Component, createSignal, For } from 'solid-js';
import type { OfficeFormatDropzoneProps } from './types';
import { resolveOfficeFileMeta } from './formatResolver';
import { Button } from '../Button';

const SUPPORTED_BADGES = [
  { label: 'Word 文书', icon: 'i-carbon-document-word-processor', color: 'text-blue-600 bg-blue-50' },
  { label: 'Excel 表格', icon: 'i-carbon-table', color: 'text-emerald-600 bg-emerald-50' },
  { label: 'PDF 版式', icon: 'i-carbon-document-pdf', color: 'text-rose-600 bg-rose-50' },
  { label: '图片画廊', icon: 'i-carbon-image', color: 'text-purple-600 bg-purple-50' },
  { label: '音频原声', icon: 'i-carbon-music', color: 'text-amber-600 bg-amber-50' },
  { label: '视听剪辑', icon: 'i-carbon-video', color: 'text-cyan-600 bg-cyan-50' },
  { label: '压缩归档', icon: 'i-carbon-zip', color: 'text-indigo-600 bg-indigo-50' },
];

export const OfficeFormatDropzone: Component<OfficeFormatDropzoneProps> = (props) => {
  const [isDragOver, setIsDragOver] = createSignal(false);
  let fileInputRef: HTMLInputElement | undefined;

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (props.disabled) return;
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (props.disabled) return;

    if (e.dataTransfer && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      const meta = resolveOfficeFileMeta(file);
      props.onFileSelect(file, meta);
    }
  };

  const handleInputChange = (e: Event) => {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      const file = target.files[0];
      const meta = resolveOfficeFileMeta(file);
      props.onFileSelect(file, meta);
      target.value = '';
    }
  };

  const triggerFilePicker = () => {
    if (props.disabled) return;
    fileInputRef?.click();
  };

  return (
    <div
      class={`relative w-full rounded-2xl border-2 border-dashed transition-all duration-200 select-none p-8 flex flex-col items-center justify-center text-center ${
        isDragOver()
          ? 'border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.04)] scale-[0.995]'
          : 'border-[#e5e7eb] bg-white hover:border-[#d1d5db]'
      } ${props.class || ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        class="hidden"
        onChange={handleInputChange}
        accept=".docx,.doc,.xlsx,.xls,.csv,.tsv,.pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.heic,.mp3,.wav,.m4a,.flac,.mp4,.mov,.mkv,.zip,.tar,.gz"
      />

      {/* 中心视觉徽标 */}
      <div class="w-16 h-16 rounded-2xl bg-[rgba(var(--brand-rgb),0.08)] flex items-center justify-center text-[var(--brand)] mb-4 transition-transform group-hover:scale-105">
        <span class="i-carbon-cloud-upload text-3xl" />
      </div>

      {/* 标题文案 */}
      <h3 class="text-base font-bold text-[#111827] mb-1">
        {props.title || '拖拽任意文件至此处，即刻极速开启'}
      </h3>
      <p class="text-xs text-[#6b7280] max-w-md mb-6 leading-relaxed">
        {props.subtitle || '本地离线纯净处理，无上传泄密风险 · 支持 Word / Excel / PDF / 图片 / 音频 / 视频 / 压缩包'}
      </p>

      {/* 选择按钮 */}
      <Button
        variant="primary"
        size="sm"
        icon="i-carbon-document-add"
        onClick={triggerFilePicker}
        disabled={props.disabled}
        class="mb-6 shadow-sm"
      >
        从本地选择文件
      </Button>

      {/* 全格式支持徽标矩阵 */}
      <div class="flex flex-wrap items-center justify-center gap-2 max-w-xl">
        <For keyed={false} each={SUPPORTED_BADGES}>
          {(badge) => (
            <div
              class={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-transparent ${badge().color}`}
            >
              <span class={`${badge().icon} text-sm`} />
              <span>{badge().label}</span>
            </div>
          )}
        </For>
      </div>
    </div>
  );
};
