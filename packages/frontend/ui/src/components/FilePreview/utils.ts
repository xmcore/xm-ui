import { resolveTauriStreamUrl } from '@xmcore/utils';

export const getFileType = (nameOrUrl: string): 'image' | 'video' | 'audio' | 'text' | 'pdf' | 'office' | 'archive' | 'other' => {
  if (!nameOrUrl) return 'other';
  const str = nameOrUrl.trim().toLowerCase();

  // 1. Data URL 极速匹配
  if (str.startsWith('data:image/')) return 'image';
  if (str.startsWith('data:video/')) return 'video';
  if (str.startsWith('data:audio/')) return 'audio';
  if (str.startsWith('data:text/')) return 'text';

  // 2. 特征路径匹配（如微信聊天媒体无后缀/时间戳路径、头像路径）
  if (
    str.includes('/chat/media/chat_img_') ||
    str.includes('chat_img_') ||
    str.includes('/api/avatar/') ||
    str.includes('/media/image') ||
    str.includes('/media/img')
  ) {
    return 'image';
  }
  if (
    str.includes('/chat/media/voice_') ||
    str.includes('/media/audio') ||
    str.includes('/media/voice') ||
    str.includes('voice_')
  ) {
    return 'audio';
  }
  if (
    str.includes('/chat/media/video_') ||
    str.includes('/media/video')
  ) {
    return 'video';
  }

  // 3. 去除 query 与 hash，提取扩展名
  let cleanPath = str;
  if (cleanPath.includes('?')) cleanPath = cleanPath.split('?')[0];
  if (/^(https?|blob|data):/i.test(cleanPath)) cleanPath = cleanPath.split('#')[0];
  const fileName = cleanPath.split(/[/\\]/).pop() || '';
  const lastDot = fileName.lastIndexOf('.');
  const ext = (lastDot > 0 && lastDot < fileName.length - 1) ? fileName.substring(lastDot + 1) : '';

  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'heic', 'tiff'].includes(ext)) return 'image';
  if (['mp4', 'mkv', 'avi', 'mov', 'wmv', 'webm', 'flv', 'm4v', '3gp', 'ts', 'm2ts', 'mpg', 'mpeg', 'f4v'].includes(ext)) return 'video';
  // 影视常见伪后缀 / 清晰度标记（走马上任01-07.2160p 等）
  if (
    /(?:^|[.\-_\s(]|\[)(?:2160p|1440p|1080p|720p|480p|4k|8k|uhd|hevc|x265|x264|bluray|web-?dl|bdrip|remux)(?:[.\-_\s)]|\]|$)/i.test(
      fileName,
    )
  ) {
    return 'video'
  }
  // 剧集无后缀片名：走马上任01-08 / S01E08 / 第8集
  if (
    /(?:^|[^\d])\d{1,3}[-_]\d{1,3}(?:$|[^\d])/.test(fileName) ||
    /s\d{1,2}e\d{1,3}/i.test(fileName) ||
    /第\d+[集期话]/.test(fileName)
  ) {
    return 'video'
  }
  if (['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a', 'wma', 'amr', 'silk', 'slk', 'aud', 'speex'].includes(ext)) return 'audio';
  if (['txt', 'js', 'ts', 'jsx', 'tsx', 'html', 'css', 'json', 'md', 'py', 'rs', 'go', 'java', 'c', 'cpp', 'log', 'yaml', 'yml', 'xml', 'ini', 'conf'].includes(ext)) return 'text';
  if (ext === 'pdf') return 'pdf';
  if (['docx', 'doc', 'xlsx', 'xls', 'pptx', 'ppt', 'csv'].includes(ext)) return 'office';
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'tgz', 'xz', 'iso'].includes(ext)) return 'archive';
  return 'other';
};

export const getFileIconClass = (nameOrUrl: string, fileTypeHint?: string): string => {
  if (fileTypeHint === 'location') return 'i-carbon-location';
  if (fileTypeHint === 'webpage') return 'i-carbon-earth';
  const type = getFileType(nameOrUrl);
  if (type === 'image') return 'i-carbon-image';
  if (type === 'video') return 'i-carbon-video';
  if (type === 'audio') return 'i-carbon-volume-up';
  if (type === 'text') return 'i-carbon-document-word';
  if (type === 'pdf') return 'i-carbon-document-pdf';

  let cleanPath = (nameOrUrl || '').toLowerCase();
  if (cleanPath.includes('?')) cleanPath = cleanPath.split('?')[0];
  if (/^(https?|blob|data):/i.test(cleanPath)) cleanPath = cleanPath.split('#')[0];
  const fileName = cleanPath.split(/[/\\]/).pop() || '';
  const lastDot = fileName.lastIndexOf('.');
  const ext = (lastDot > 0 && lastDot < fileName.length - 1) ? fileName.substring(lastDot + 1) : '';

  if (type === 'office') {
    if (ext.includes('xls') || ext === 'csv') return 'i-carbon-spreadsheet';
    if (ext.includes('ppt')) return 'i-carbon-presentation-file';
    return 'i-carbon-document-word-processor';
  }
  if (type === 'archive' || ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'tgz', 'xz', 'iso'].includes(ext)) return 'i-carbon-zip';
  return 'i-carbon-document';
};

export type ResolvedFileType = 'image' | 'video' | 'audio' | 'text' | 'pdf' | 'office' | 'archive' | 'other';

/**
 * 智能解析文件类型。
 * 核心原则：
 * 1. 若显式提供了标准 MIME Content-Type（如 image/png、video/mp4），提供最直接准确判定；
 * 2. 若提供了原始文件名 filename 且具有可识别的类型扩展名，优先采信 filename；
 * 3. 避免因 URL 为网关重定向接口（如 /api/v1/oss/files/.../redirect）无后缀而被误判为 'other'。
 */
export const resolveFileType = (url?: string, filename?: string, contentType?: string): ResolvedFileType => {
  if (contentType) {
    const ct = contentType.toLowerCase().trim();
    if (ct.startsWith('image/')) return 'image';
    if (ct.startsWith('video/')) return 'video';
    if (ct.startsWith('audio/') || ct.includes('silk') || ct.includes('amr')) return 'audio';
    if (ct === 'application/pdf') return 'pdf';
    if (ct.includes('word') || ct.includes('excel') || ct.includes('spreadsheet') || ct.includes('presentation') || ct.includes('officedocument') || ct === 'text/csv') return 'office';
    if (ct.includes('zip') || ct.includes('tar') || ct.includes('compressed') || ct.includes('archive') || ct.includes('7z') || ct.includes('x-rar')) return 'archive';
    if (ct.startsWith('text/') || ct.includes('json') || ct.includes('xml')) return 'text';
  }

  if (filename) {
    const fnType = getFileType(filename);
    if (fnType !== 'other') return fnType;
  }
  if (url) {
    const urlType = getFileType(url);
    if (urlType !== 'other') return urlType;
  }
  return 'other';
};

/**
 * 判断是否为操作系统本地物理磁盘绝对路径（排查以 /api/ 开头的 Web/网关相对路由）
 */
export const isLocalDiskPath = (str: string): boolean => {
  if (!str) return false;
  const trimmed = str.trim();
  if (/^[a-zA-Z]:[/\\]/.test(trimmed)) return true; // Windows 盘符 C:\ 或 C:/
  if (/^\\\\[^\\]+/.test(trimmed)) return true; // Windows 网络共享 UNC \\server\share
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('/api/') &&
    !trimmed.startsWith('/assets/') &&
    !trimmed.startsWith('//')
  ) {
    return true; // Unix 本地根路径
  }
  return false;
};

/**
 * 将本地文件路径、缓存路径或网络链接转换为浏览器 / WebView 可直接加载渲染的资源 URL
 */
export const toPreviewAssetUrl = (pathOrUrl: string): string => {
  if (!pathOrUrl) return '';
  const trimmed = pathOrUrl.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  // 1. Web / 知识库 / 网关相对 API 路径（如 /api/xm-oss/..., /api/file/download/...）
  if (trimmed.startsWith('/api/') || trimmed.startsWith('api/')) {
    const cleanPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    if (
      typeof window !== 'undefined' &&
      (window.location.protocol === 'tauri:' || window.location.hostname === 'tauri.localhost')
    ) {
      return `http://127.0.0.1:42041${cleanPath}`;
    }
    return cleanPath;
  }

  // 2. 本地操作系统物理磁盘路径
  if (isLocalDiskPath(trimmed) && typeof window !== 'undefined') {
    const isTauri = Boolean(
      (window as any).__TAURI_INTERNALS__ ||
      (window as any).__TAURI__ ||
      window.location.protocol === 'tauri:' ||
      window.location.hostname === 'tauri.localhost'
    );
    if (isTauri) {
      const ext = trimmed.split('.').pop()?.toLowerCase() || '';
      const isMedia = ['mp4', 'mov', 'avi', 'mkv', 'webm', 'flv', 'wmv', 'm4v', 'ts', 'mp3', 'wav', 'flac'].includes(ext);
      // 音视频文件或包含 #、[、]、空格等特殊字符时，优先使用 stream 自定义流协议，彻底免疫 URL 锚点截断与 403 权限拦截
      if (isMedia || trimmed.includes('#') || trimmed.includes('[') || trimmed.includes(']') || trimmed.includes(' ')) {
        return resolveTauriStreamUrl(trimmed) || `http://stream.localhost/${encodeURIComponent(trimmed.replace(/\\/g, '/'))}`;
      }
      if ((window as any).__TAURI_INTERNALS__?.convertFileSrc) {
        try {
          return (window as any).__TAURI_INTERNALS__.convertFileSrc(trimmed);
        } catch {}
      }
    }
  }
  return trimmed;
};

const mediaBlobCache = new Map<string, string>();

/**
 * 尝试将本地磁盘图片路径转为内存 Blob URL（兜底防止 convertFileSrc 遇 ERR_CONNECTION_REFUSED）
 */
export async function resolveLocalMediaBlobUrl(pathOrUrl: string): Promise<string> {
  if (!pathOrUrl) return '';
  const trimmed = pathOrUrl.trim();
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  // 若为 API 相对路由，不是本地文件磁盘路径，直接交由 toPreviewAssetUrl 处理，绝不走 fs.readFile
  if (trimmed.startsWith('/api/') || trimmed.startsWith('api/')) {
    return toPreviewAssetUrl(trimmed);
  }

  if (mediaBlobCache.has(trimmed)) {
    return mediaBlobCache.get(trimmed)!;
  }

  if (isLocalDiskPath(trimmed) && typeof window !== 'undefined') {
    try {
      const { invoke } = await import('@tauri-apps/api/core').catch(() => ({} as any));
      if (typeof invoke === 'function') {
        const raw = await invoke<any>('plugin:fs|read_file', { path: trimmed }).catch(() => null);
        if (raw) {
          const bytes = raw instanceof ArrayBuffer ? new Uint8Array(raw) : Uint8Array.from(raw);
          const ext = trimmed.split('.').pop()?.toLowerCase() || 'png';
          const mime =
            ext === 'jpg' || ext === 'jpeg'
              ? 'image/jpeg'
              : ext === 'webp'
              ? 'image/webp'
              : ext === 'gif'
              ? 'image/gif'
              : 'image/png';
          const blob = new Blob([bytes], { type: mime });
          const url = URL.createObjectURL(blob);
          mediaBlobCache.set(trimmed, url);
          return url;
        }
      }
    } catch {}
  }

  return toPreviewAssetUrl(trimmed);
}
