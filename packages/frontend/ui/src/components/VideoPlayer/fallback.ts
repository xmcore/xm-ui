import { resolveSnsVideoUrl } from '../../utils/resolveSnsVideo';

/**
 * 视频播放降级容灾解析器
 * 1. 当 asset.localhost 本地协议被拦截时，无感降级到 127.0.0.1:42041 本地字节流服务
 * 2. 当遇到微信朋友圈/视频号加密防盗链时，自动调用解密通道
 */
export async function resolveVideoFallbackUrl(cur: string): Promise<string | null> {
  if (cur.includes('asset.localhost/')) {
    try {
      const rawPart = cur.split('asset.localhost/')[1] || '';
      const decodedPath = decodeURIComponent(rawPart);
      const fallbackUrl = `http://127.0.0.1:42041/api/file/download/${encodeURIComponent(decodedPath)}?is_absolute=1`;
      if (fallbackUrl !== cur) return fallbackUrl;
    } catch (err) {
      console.warn('[VideoPlayer] asset.localhost 降级回退异常:', err);
    }
  }

  if (cur.includes('sns_video?url=') || cur.includes('qq.com')) {
    try {
      const sub = cur.includes('url=') ? decodeURIComponent(cur.slice(cur.indexOf('url=') + 4).split('&')[0]) : cur;
      const resolved = await resolveSnsVideoUrl(sub);
      if (resolved && resolved !== cur) return resolved;
    } catch (err) {
      console.warn('[VideoPlayer] 自动解密异常:', err);
    }
  }

  return null;
}
