/**
 * formatResolver.ts — 办公全格式智能探测与元信息推导中枢
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import type { OfficeFileResolvedMeta } from './types';

export function resolveOfficeFileMeta(file: { name: string; size?: number }): OfficeFileResolvedMeta {
  const name = file.name || 'unknown';
  const size = file.size || 0;
  const parts = name.toLowerCase().split('.');
  const ext = parts.length > 1 ? parts.pop()! : '';

  if (['docx', 'doc', 'dotx'].includes(ext)) {
    return {
      category: 'word',
      ext,
      name,
      size,
      icon: 'i-carbon-document-word-processor',
      label: 'Word 文书',
      colorClass: 'text-blue-600',
    };
  }

  if (['xlsx', 'xls', 'csv', 'tsv', 'xlsm'].includes(ext)) {
    return {
      category: 'excel',
      ext,
      name,
      size,
      icon: 'i-carbon-table',
      label: 'Excel 表格',
      colorClass: 'text-emerald-600',
    };
  }

  if (['pdf'].includes(ext)) {
    return {
      category: 'pdf',
      ext,
      name,
      size,
      icon: 'i-carbon-document-pdf',
      label: 'PDF 版式',
      colorClass: 'text-rose-600',
    };
  }

  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'heic'].includes(ext)) {
    return {
      category: 'image',
      ext,
      name,
      size,
      icon: 'i-carbon-image',
      label: '图片画廊',
      colorClass: 'text-purple-600',
    };
  }

  if (['mp3', 'wav', 'm4a', 'flac', 'ogg', 'aac'].includes(ext)) {
    return {
      category: 'audio',
      ext,
      name,
      size,
      icon: 'i-carbon-music',
      label: '音频原声',
      colorClass: 'text-amber-600',
    };
  }

  if (['mp4', 'mov', 'mkv', 'webm', 'avi'].includes(ext)) {
    return {
      category: 'video',
      ext,
      name,
      size,
      icon: 'i-carbon-video',
      label: '超清视频',
      colorClass: 'text-cyan-600',
    };
  }

  if (['zip', 'tar', 'gz', '7z', 'rar'].includes(ext)) {
    return {
      category: 'archive',
      ext,
      name,
      size,
      icon: 'i-carbon-zip',
      label: '压缩归档',
      colorClass: 'text-indigo-600',
    };
  }

  return {
    category: 'other',
    ext,
    name,
    size,
    icon: 'i-carbon-document',
    label: '通用文件',
    colorClass: 'text-gray-500',
  };
}
