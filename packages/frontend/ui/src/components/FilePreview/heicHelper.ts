/**
 * heicHelper.ts — Apple HEIC / HEIF 高清实况图探测、ISO-BMFF 头部解析与自愈渲染中枢
 *
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */

export interface HeicMeta {
  isHeic: boolean;
  brand: string;
  sizeBytes: number;
}

/**
 * 判断文件名或 URL 是否为 HEIC / HEIF 苹果专属图像格式
 */
export function isHeicOrHeif(nameOrUrl?: string): boolean {
  if (!nameOrUrl) return false;
  const lower = nameOrUrl.toLowerCase();
  return (
    lower.endsWith('.heic') ||
    lower.endsWith('.heif') ||
    lower.endsWith('.hif') ||
    lower.includes('format=heic') ||
    lower.includes('format=heif')
  );
}

export const isHeicOrHeic = isHeicOrHeif;

/**
 * 从二进制流中校验 ISO-BMFF ftyp 容器是否包含 heic / heix / mif1 标志
 */
export function checkHeicMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  // ftyp 标志位于 offset 4..8
  const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7]);
  if (ftyp !== 'ftyp') return false;

  // major brand 位于 offset 8..12
  const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase();
  const validBrands = ['heic', 'heix', 'mif1', 'msf1', 'hevc', 'hevx'];
  return validBrands.includes(brand);
}

/**
 * 尝试通过本地转码服务或格式化代理获取可显示的 WebP / JPEG 链接
 */
export function getPlayableImageUrl(url: string, filename?: string): string {
  if (!url) return '';
  // 若环境具备图片转码网关（如 oss/image 转码服务），可自动追加转换参数
  if (isHeicOrHeif(filename || url) && url.startsWith('http')) {
    if (url.includes('aliyuncs.com') || url.includes('/oss/')) {
      const sep = url.includes('?') ? '&' : '?';
      return `${url}${sep}x-oss-process=image/format,jpg`;
    }
  }
  return url;
}
