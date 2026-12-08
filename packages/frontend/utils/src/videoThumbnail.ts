/**
 * @xmcore/utils — 跨端通用视频第一帧 / 缩略图抽取工具
 * 支持 Web (File/Blob/URL)、Tauri (自定义 Stream 协议/本地路径) 等多环境
 * 内置单工并发保护队列、内存缓存与 2 秒硬超时熔断机制，防止批量视频加载卡死主线程
 */

import { isAndroid } from './environment';

export interface VideoThumbnailOptions {
  /** 截取的时间点（秒），默认 1.0 秒（若视频时长不足则自动截取前半段或 0.1 秒） */
  time?: number;
  /** 目标缩略图宽度，默认 320 */
  width?: number;
  /** 目标缩略图高度，默认 180 */
  height?: number;
  /** 图片输出质量 (0 - 1)，默认 0.7 */
  quality?: number;
  /** 图片 MIME 格式，默认 'image/jpeg' */
  mimeType?: 'image/jpeg' | 'image/png' | 'image/webp';
  /** 超时毫秒数，默认 2000ms */
  timeoutMs?: number;
}

// 内存缩略图缓存（Key 为唯一路径/标识，Value 为 Data URL 或 'unsupported'）
const globalThumbnailCache = new Map<string, string>();

interface QueueTask {
  key: string;
  source: string | Blob | File;
  options?: VideoThumbnailOptions;
  resolve: (res: string | null) => void;
}

const queue: QueueTask[] = [];
let isProcessing = false;

// 离屏复用单例 video 与 canvas
let offscreenVideo: HTMLVideoElement | null = null;
let offscreenCanvas: HTMLCanvasElement | null = null;

function getOffscreenElements(width = 320, height = 180) {
  if (typeof document === 'undefined') return { video: null, canvas: null };
  if (!offscreenVideo) {
    offscreenVideo = document.createElement('video');
    offscreenVideo.muted = true;
    offscreenVideo.autoplay = false;
    offscreenVideo.playsInline = true;
    offscreenVideo.preload = 'metadata';
    offscreenVideo.style.display = 'none';
    document.body.appendChild(offscreenVideo);
  }
  if (!offscreenCanvas) {
    offscreenCanvas = document.createElement('canvas');
  }
  offscreenCanvas.width = width;
  offscreenCanvas.height = height;
  return { video: offscreenVideo, canvas: offscreenCanvas };
}

/**
 * 核心：从底层 video 抽帧出 base64 图片
 */
function doExtractFrame(
  source: string | Blob | File,
  options?: VideoThumbnailOptions
): Promise<{ dataUrl: string | null; permanentFailure: boolean }> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve({ dataUrl: null, permanentFailure: false });

    const width = options?.width ?? 320;
    const height = options?.height ?? 180;
    const quality = options?.quality ?? 0.7;
    const mimeType = options?.mimeType ?? 'image/jpeg';
    const timeoutMs = options?.timeoutMs ?? (isAndroid() ? 4500 : 2000);
    const targetTime = options?.time ?? 1.0;

    const { video, canvas } = getOffscreenElements(width, height);
    if (!video || !canvas) return resolve({ dataUrl: null, permanentFailure: false });

    let isDone = false;
    let timer: any = null;
    let objectUrlToRevoke: string | null = null;

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      video.onloadedmetadata = null;
      video.onloadeddata = null;
      video.oncanplay = null;
      video.onseeked = null;
      video.onerror = null;
      video.removeAttribute('src');
      try { video.load(); } catch {}
      if (objectUrlToRevoke) {
        try { URL.revokeObjectURL(objectUrlToRevoke); } catch {}
        objectUrlToRevoke = null;
      }
    };

    const finish = (dataUrl: string | null, permanentFailure = false) => {
      if (isDone) return;
      isDone = true;
      cleanup();
      resolve({ dataUrl, permanentFailure });
    };

    const tryDrawCurrentFrame = () => {
      if (isDone || video.readyState < 2 || video.videoWidth <= 0) return false;
      try {
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null, false);
          return true;
        }
        ctx.drawImage(video, 0, 0, width, height);
        const dataUrl = canvas.toDataURL(mimeType, quality);
        finish(dataUrl, false);
        return true;
      } catch {
        finish(null, true);
        return true;
      }
    };

    timer = setTimeout(() => finish(null, false), timeoutMs);

    video.onerror = () => finish(null, true);

    video.onloadedmetadata = () => {
      try {
        const dur = video.duration || 0;
        let seekTime = targetTime;
        if (dur > 0 && dur <= targetTime) {
          seekTime = Math.min(0.2, dur * 0.5);
        }
        video.currentTime = seekTime;
      } catch {
        finish(null, false);
      }
    };

    video.onseeked = () => {
      if (!tryDrawCurrentFrame()) {
        video.onloadeddata = () => { void tryDrawCurrentFrame(); };
        video.oncanplay = () => { void tryDrawCurrentFrame(); };
      }
    };

    try {
      let src = '';
      if (typeof source === 'string') {
        src = source;
      } else if (source instanceof Blob || source instanceof File) {
        src = URL.createObjectURL(source);
        objectUrlToRevoke = src;
      }
      if (!src) return finish(null, false);
      video.crossOrigin = 'anonymous';
      video.preload = 'auto';
      video.src = src;
    } catch {
      finish(null, false);
    }
  });
}

/**
 * 队列调度器：严格单任务排队，保护 WebView2 / 浏览器在几百张卡片下的内存与 CPU
 */
async function processQueue() {
  if (isProcessing || queue.length === 0) return;
  isProcessing = true;

  const task = queue.shift()!;
  const { key, source, options, resolve } = task;

  // 命中缓存检测
  if (globalThumbnailCache.has(key)) {
    const cached = globalThumbnailCache.get(key);
    resolve(cached === 'unsupported' ? null : (cached || null));
    isProcessing = false;
    setTimeout(processQueue, 10);
    return;
  }

  try {
    const { dataUrl, permanentFailure } = await doExtractFrame(source, options);
    if (dataUrl) {
      globalThumbnailCache.set(key, dataUrl);
      resolve(dataUrl);
    } else {
      if (permanentFailure) {
        globalThumbnailCache.set(key, 'unsupported');
      }
      resolve(null);
    }
  } catch {
    resolve(null);
  } finally {
    isProcessing = false;
    setTimeout(processQueue, 15);
  }
}

/**
 * 【通用视频缩略图抽取入口】
 * @param key 缓存唯一标识（如文件绝对路径或 ID）
 * @param source 视频来源（可以直接是 stream://、http:// 链接、或 File / Blob 对象）
 * @param options 配置参数
 */
export function extractVideoThumbnail(
  key: string,
  source: string | Blob | File,
  options?: VideoThumbnailOptions
): Promise<string | null> {
  if (!key || !source) return Promise.resolve(null);
  if (globalThumbnailCache.has(key)) {
    const cached = globalThumbnailCache.get(key);
    return Promise.resolve(cached === 'unsupported' ? null : (cached || null));
  }
  return new Promise((resolve) => {
    queue.push({ key, source, options, resolve });
    if (!isProcessing) {
      processQueue();
    }
  });
}

/**
 * 同步检查内存缓存是否存在
 */
export function getCachedVideoThumbnail(key: string): string | null {
  const cached = globalThumbnailCache.get(key);
  return cached && cached !== 'unsupported' ? cached : null;
}
