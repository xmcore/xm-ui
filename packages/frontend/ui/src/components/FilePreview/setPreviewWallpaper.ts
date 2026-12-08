import { isTauri } from '@xmcore/utils';
import { toast } from '../Toast';

let wallpaperBusy = false;
const WALLPAPER_EDGE = 3840;

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function findDisplayedImage(url: string): HTMLImageElement | null {
  const root = document.querySelector('.xm-file-preview');
  if (!root) return null;
  let absolute = url;
  try {
    absolute = new URL(url, window.location.href).href;
  } catch {
    absolute = url;
  }
  const imgs = root.querySelectorAll('img');
  for (const node of imgs) {
    const img = node as HTMLImageElement;
    if (img.naturalWidth <= 0) continue;
    const src = img.currentSrc || img.src;
    if (src === absolute || src === url || img.getAttribute('src') === url) return img;
  }
  return null;
}

function exportDisplayedJpeg(img: HTMLImageElement): Promise<Uint8Array | null> {
  const edge = Math.max(img.naturalWidth, img.naturalHeight);
  const scale = edge > WALLPAPER_EDGE ? WALLPAPER_EDGE / edge : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return Promise.resolve(null);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  try {
    ctx.drawImage(img, 0, 0, width, height);
  } catch {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        void blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf))).catch(() => resolve(null));
      }, 'image/jpeg', 0.92);
    } catch {
      resolve(null);
    }
  });
}

async function imageToBase64(url: string): Promise<string> {
  const shown = findDisplayedImage(url);
  if (shown) {
    const jpeg = await exportDisplayedJpeg(shown);
    if (jpeg && jpeg.byteLength > 0) return bytesToBase64(jpeg);
  }
  if (url.startsWith('data:')) {
    const payload = url.slice(url.indexOf(',') + 1).replace(/\s/g, '');
    if (!payload) throw new Error('图片数据为空');
    return payload;
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error('读取图片失败');
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0) throw new Error('图片数据为空');
  return bytesToBase64(bytes);
}

/** 将当前预览图设为系统桌面背景。优先用已经显示的位图，不再整图重下再转 BMP。 */
export async function setPreviewImageAsWallpaper(url: string): Promise<void> {
  if (wallpaperBusy) return;
  if (!url) {
    toast.info('当前没有可设置的图片');
    return;
  }
  if (!isTauri()) {
    toast.info('请在桌面客户端中设置桌面背景');
    return;
  }
  wallpaperBusy = true;
  try {
    const dataBase64 = await imageToBase64(url);
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('xm_set_desktop_wallpaper', { dataBase64 });
    toast.success('已设为桌面背景');
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    toast.error(message ? `设置桌面背景失败: ${message}` : '设置桌面背景失败');
  } finally {
    wallpaperBusy = false;
  }
}
