/**
 * avatarRecorder.ts — 动容视界 60FPS 运动动态录制与多格式导出引擎
 * 支持: 60FPS WebM / MP4 实时流捕获、多层画布融合合成、超清静态图、基因配置 JSON 导出
 */
import type { AvatarConfig } from './types';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface RecordMotionOptions {
  durationMs?: number;
  fps?: number;
  mimeType?: string;
  onProgress?: (progress: number) => void;
}

export interface RecordResult {
  blob: Blob;
  mimeType: string;
  url: string;
  durationMs: number;
}

/**
 * 探测当前浏览器支持的最优视频编码格式
 */
export function getSupportedVideoMimeType(): string {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return 'video/webm';
  }
  const candidateTypes = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4;codecs=avc1',
    'video/mp4',
  ];
  for (const type of candidateTypes) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return 'video/webm';
}

/**
 * 录制单个 Canvas 元素的实时 60FPS 视频流
 */
export function recordCanvasStream(
  canvas: HTMLCanvasElement,
  options: RecordMotionOptions = {}
): Promise<RecordResult> {
  return new Promise((resolve, reject) => {
    if (typeof canvas.captureStream !== 'function') {
      return reject(new Error('当前浏览器不支持 canvas.captureStream() 接口'));
    }
    if (typeof MediaRecorder === 'undefined') {
      return reject(new Error('当前浏览器不支持 MediaRecorder 录制能力'));
    }

    const fps = options.fps ?? 60;
    const durationMs = options.durationMs ?? 3000;
    const mimeType = options.mimeType ?? getSupportedVideoMimeType();

    try {
      const stream = canvas.captureStream(fps);
      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported(mimeType) ? mimeType : undefined,
        videoBitsPerSecond: 8_000_000, // 8 Mbps 高画质
      });

      const chunks: Blob[] = [];
      const startTime = performance.now();

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      const timerId = setInterval(() => {
        const elapsed = performance.now() - startTime;
        const ratio = Math.min(1.0, elapsed / durationMs);
        options.onProgress?.(ratio);

        if (elapsed >= durationMs) {
          clearInterval(timerId);
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }
      }, 50);

      recorder.onstop = () => {
        clearInterval(timerId);
        options.onProgress?.(1.0);
        const actualMime = chunks[0]?.type || mimeType;
        const blob = new Blob(chunks, { type: actualMime });
        const url = URL.createObjectURL(blob);
        resolve({ blob, mimeType: actualMime, url, durationMs });
      };

      recorder.onerror = (e) => {
        clearInterval(timerId);
        reject(e);
      };

      recorder.start(100);
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * 录制指定容器内部的所有层级画布（如 WebGPU 底层 + 图腾叠加层）复合 60FPS 视频
 */
export function recordElementCanvases(
  container: HTMLElement,
  options: RecordMotionOptions = {}
): Promise<RecordResult> {
  const canvases = Array.from(container.querySelectorAll('canvas')) as HTMLCanvasElement[];
  if (canvases.length === 0) {
    return Promise.reject(new Error('未在目标容器中发现任何可录制画布'));
  }
  if (canvases.length === 1) {
    return recordCanvasStream(canvases[0], options);
  }

  // 存在多层画布（着色器层 + 图腾层），构建离屏合成画布
  const primaryCanvas = canvases[0];
  const width = primaryCanvas.width || 320;
  const height = primaryCanvas.height || 320;

  const compositeCanvas = document.createElement('canvas');
  compositeCanvas.width = width;
  compositeCanvas.height = height;
  const ctx = compositeCanvas.getContext('2d');
  if (!ctx) {
    return recordCanvasStream(primaryCanvas, options);
  }

  let running = true;
  const compositeLoop = () => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (const c of canvases) {
      if (c.width > 0 && c.height > 0) {
        ctx.drawImage(c, 0, 0, width, height);
      }
    }
    requestAnimationFrame(compositeLoop);
  };
  requestAnimationFrame(compositeLoop);

  return recordCanvasStream(compositeCanvas, options).finally(() => {
    running = false;
  });
}

/**
 * 捕获容器或画布的超清快照 (PNG Data URL)
 */
export function captureElementSnapshot(containerOrCanvas: HTMLElement | HTMLCanvasElement): string {
  if (containerOrCanvas instanceof HTMLCanvasElement) {
    return containerOrCanvas.toDataURL('image/png');
  }

  const canvases = Array.from(containerOrCanvas.querySelectorAll('canvas')) as HTMLCanvasElement[];
  if (canvases.length === 0) return '';
  if (canvases.length === 1) {
    return canvases[0].toDataURL('image/png');
  }

  const width = canvases[0].width || 320;
  const height = canvases[0].height || 320;
  const comp = document.createElement('canvas');
  comp.width = width;
  comp.height = height;
  const ctx = comp.getContext('2d');
  if (!ctx) return canvases[0].toDataURL('image/png');

  for (const c of canvases) {
    if (c.width > 0 && c.height > 0) {
      ctx.drawImage(c, 0, 0, width, height);
    }
  }
  return comp.toDataURL('image/png');
}

/**
 * 触发本地文件下载（Blob 或 URL）
 */
export function downloadFile(source: Blob | string, filename: string): void {
  if (typeof document === 'undefined') return;
  const a = document.createElement('a');
  const url = typeof source === 'string' ? source : URL.createObjectURL(source);
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  if (typeof source !== 'string') {
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
}

/**
 * 复制 AvatarConfig 为标准基因特征代码 (JSON)
 */
export async function copyAvatarGeneCode(config: AvatarConfig): Promise<boolean> {
  try {
    const json = JSON.stringify(config, null, 2);
    if (navigator?.clipboard && window.isSecureContext) {
    await writeSystemClipboardText(json).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      return true;
    }
    if (typeof document !== 'undefined') {
      const textarea = document.createElement('textarea');
      textarea.value = json;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    }
    return false;
  } catch {
    return false;
  }
}
