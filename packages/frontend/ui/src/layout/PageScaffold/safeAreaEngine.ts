import type { HeaderBackdropTheme, SafeAreaInsets } from './types';

function readCssPx(varName: string): number {
  if (typeof document === 'undefined') return 0;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  const n = parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function probeEnvInset(side: 'top' | 'bottom' | 'left' | 'right'): number {
  if (typeof document === 'undefined') return 0;
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;z-index:-1;';
  if (side === 'top') el.style.paddingTop = 'env(safe-area-inset-top, 0px)';
  if (side === 'bottom') el.style.paddingBottom = 'env(safe-area-inset-bottom, 0px)';
  if (side === 'left') el.style.paddingLeft = 'env(safe-area-inset-left, 0px)';
  if (side === 'right') el.style.paddingRight = 'env(safe-area-inset-right, 0px)';
  document.documentElement.appendChild(el);
  const cs = getComputedStyle(el);
  const raw =
    side === 'top'
      ? cs.paddingTop
      : side === 'bottom'
        ? cs.paddingBottom
        : side === 'left'
          ? cs.paddingLeft
          : cs.paddingRight;
  el.remove();
  const val = parseFloat(raw);
  return Number.isFinite(val) && val > 0 ? val : 0;
}

/**
 * 探测四向安全区（兼容竖屏、正横屏、反横屏、180° 倒放以及安卓全屏 WebView env() 为 0 的情况）
 */
export function measureSafeAreaInsets(): SafeAreaInsets {
  if (typeof window === 'undefined') {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }

  const envTop = probeEnvInset('top');
  const envBottom = probeEnvInset('bottom');
  const envLeft = probeEnvInset('left');
  const envRight = probeEnvInset('right');

  const fallbackTop = readCssPx('--xm-safe-top-fallback');
  const fallbackBottom = readCssPx('--xm-safe-bottom-fallback');
  const fallbackLeft = readCssPx('--xm-safe-left-fallback');
  const fallbackRight = readCssPx('--xm-safe-right-fallback');

  return {
    top: Math.max(envTop, fallbackTop),
    bottom: Math.max(envBottom, fallbackBottom),
    left: Math.max(envLeft, fallbackLeft),
    right: Math.max(envRight, fallbackRight),
  };
}

/** 检测是否处于移动端横屏紧凑模式 */
export function detectMobileLandscape(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(orientation: landscape) and (max-height: 540px)').matches;
}

/** 检测设备是否支持精细指针 Hover（桌面端鼠标 vs 移动端触屏） */
export function supportsHoverPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/**
 * 将图片文件压缩并转为轻量 DataURL（最大宽度 1200px，避免 localStorage 爆仓）
 */
export async function compressBackdropImage(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片文件失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('图片解码失败'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          const webp = canvas.toDataURL('image/webp', 0.82);
          resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.84));
        } catch {
          resolve(String(reader.result || ''));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

/**
 * 对图片顶部 35% 区域进行亮度采样（Luma），自动判定顶栏应使用浅色字('dark'背景)还是深色字('light'背景)
 */
export async function analyzeBackdropBrightness(src: string): Promise<HeaderBackdropTheme> {
  if (typeof document === 'undefined' || !src) return 'light';
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve('light');
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const sw = 32;
        const sh = 16;
        canvas.width = sw;
        canvas.height = sh;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('light');
          return;
        }
        // 只采样图片顶部 35% 区域（即状态栏与顶栏图标所在区域）
        const sampleH = Math.max(1, Math.round(img.height * 0.35));
        ctx.drawImage(img, 0, 0, img.width, sampleH, 0, 0, sw, sh);
        const data = ctx.getImageData(0, 0, sw, sh).data;
        let lumaSum = 0;
        let count = 0;
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3] / 255;
          // 透明像素按浅灰背景 #f9fafb (249) 混合计算
          const r = data[i] * a + 249 * (1 - a);
          const g = data[i + 1] * a + 249 * (1 - a);
          const b = data[i + 2] * a + 249 * (1 - a);
          lumaSum += 0.299 * r + 0.587 * g + 0.114 * b;
          count++;
        }
        const avgLuma = count > 0 ? lumaSum / count : 249;
        // 亮度低于 145 认为背景偏深，顶栏需切换为暗背景白字主题 ('dark')
        resolve(avgLuma < 145 ? 'dark' : 'light');
      } catch {
        // 跨域受限无法读取像素时，保守返回 light
        resolve('light');
      }
    };
    img.src = src;
  });
}
