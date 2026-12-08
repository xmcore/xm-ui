/**
 * 通用文件类型识别与图标映射工具
 */
export interface FileTypeMeta {
  icon: string;
  bgClass: string;
  textClass: string;
  category: 'image' | 'video' | 'audio' | 'archive' | 'code' | 'doc' | 'sys' | 'other';
}

const IMAGE_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg', 'ico']);
const VIDEO_EXTS = new Set(['mp4', 'mkv', 'webm', 'avi', 'mov', 'flv', 'rmvb', 'wmv', 'm4v']);
const AUDIO_EXTS = new Set(['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg', 'wma']);
const ARCHIVE_EXTS = new Set(['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz']);
const CODE_EXTS = new Set(['js', 'ts', 'tsx', 'jsx', 'rs', 'py', 'json', 'html', 'css', 'c', 'cpp', 'h', 'go', 'sh', 'bat', 'cmd', 'sql']);
const DOC_EXTS = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'md', 'log']);
const SYS_EXTS = new Set(['exe', 'dll', 'sys', 'msi', 'iso', 'bin', 'dmg', 'apk']);

export function isImageFile(ext?: string): boolean {
  if (!ext) return false;
  return IMAGE_EXTS.has(ext.toLowerCase());
}

export function isVideoFile(ext?: string): boolean {
  if (!ext) return false;
  return VIDEO_EXTS.has(ext.toLowerCase());
}

export function isAudioFile(ext?: string): boolean {
  if (!ext) return false;
  return AUDIO_EXTS.has(ext.toLowerCase());
}

export function getFileTypeMeta(ext?: string): FileTypeMeta {
  const cleanExt = (ext || '').toLowerCase().replace(/^\./, '');

  if (IMAGE_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-image',
      bgClass: 'bg-emerald-50',
      textClass: 'text-emerald-600',
      category: 'image',
    };
  }

  if (VIDEO_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-video',
      bgClass: 'bg-blue-50',
      textClass: 'text-blue-600',
      category: 'video',
    };
  }

  if (AUDIO_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-music',
      bgClass: 'bg-pink-50',
      textClass: 'text-pink-600',
      category: 'audio',
    };
  }

  if (ARCHIVE_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-zip',
      bgClass: 'bg-amber-50',
      textClass: 'text-amber-600',
      category: 'archive',
    };
  }

  if (CODE_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-code',
      bgClass: 'bg-indigo-50',
      textClass: 'text-indigo-600',
      category: 'code',
    };
  }

  if (DOC_EXTS.has(cleanExt)) {
    return {
      icon: cleanExt === 'pdf' ? 'i-carbon-document-pdf' : 'i-carbon-document',
      bgClass: 'bg-rose-50',
      textClass: 'text-rose-600',
      category: 'doc',
    };
  }

  if (SYS_EXTS.has(cleanExt)) {
    return {
      icon: 'i-carbon-chip',
      bgClass: 'bg-purple-50',
      textClass: 'text-purple-600',
      category: 'sys',
    };
  }

  return {
    icon: 'i-carbon-document-blank',
    bgClass: 'bg-gray-50',
    textClass: 'text-gray-500',
    category: 'other',
  };
}

/**
 * 获取本地文件直接可用于 <img> 或 <video> 的安全 URL
 */
export function resolveFileMediaUrl(filePath: string): string {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://') || filePath.startsWith('asset://') || filePath.startsWith('data:')) {
    return filePath;
  }
  if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__?.convertFileSrc) {
    return (window as any).__TAURI_INTERNALS__.convertFileSrc(filePath);
  }
  return `asset://localhost/${encodeURIComponent(filePath.replace(/\\/g, '/'))}`;
}
