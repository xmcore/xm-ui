//! 朋友圈视频与视频号直链原生异步解析中枢
//! 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范

/**
 * 自动识别运行环境基础 URL（适配 Tauri 生产端 42041 与 Web/Vite 代理端）
 */
export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  const port = (window as any).__XM_PORT__ || 42041;
  const isTauri =
    !!(window as any).__TAURI__ ||
    !!(window as any).__TAURI_INTERNALS__ ||
    window.location.hostname === 'tauri.localhost' ||
    window.location.origin.includes('tauri.localhost') ||
    window.location.protocol === 'tauri:';
  // Tauri 生产或非本机 API 端口：必须绝对地址，否则相对 /api/chat/media 会 404 破图
  if (isTauri || (window.location.port && window.location.port !== String(port))) {
    return `http://127.0.0.1:${port}`;
  }
  return '';
}

/**
 * 规范化媒体播放直链（补齐绝对 Base URL 防止 Tauri 生产环境下相对路径 404）
 */
export function normalizeMediaUrl(url: string): string {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('blob:') ||
    url.startsWith('data:')
  ) {
    return url;
  }
  const base = getApiBaseUrl();
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * 驱动 Rust 后端原生通道将微信短视频/视频号直链预拉取并解密至本地，返回前端可直接稳定流畅播放的直链
 * 彻底杜绝 Video 标签直接加载未解密/超时/跨域导致的播放异常
 */
export async function resolveSnsVideoUrl(rawUrl: string, encKey?: string): Promise<string> {
  const cleanUrl = rawUrl?.trim();
  if (!cleanUrl) return '';

  // 1. 若已经是本地解密后的直链，直接规范化返回
  if (
    cleanUrl.includes('.mp4') &&
    (cleanUrl.startsWith('/api/chat/media/') || cleanUrl.includes('127.0.0.1'))
  ) {
    return normalizeMediaUrl(cleanUrl);
  }

  // 2. 优先通过 Tauri 原生指令唤起 Rust 后端执行本地缓存探测与解密
  try {
    const isTauri =
      typeof window !== 'undefined' &&
      Boolean((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__);
    if (isTauri) {
      const { invoke } = await import('@tauri-apps/api/core');
      const localUrl = await invoke<string>('decrypt_moments_video_cmd', {
        videoUrl: cleanUrl,
        encKey: encKey || null,
      });
      if (localUrl) {
        return normalizeMediaUrl(localUrl);
      }
    }
  } catch (err: any) {
    const errMsg = String(err?.message || err || '');
    // 微信视频号官方流鉴权或无 Token 为官方已知受限表现，静默吸收杜绝控制台红黄警告抛错
    if (
      !errMsg.includes('缺少播放 Token') &&
      !errMsg.includes('专有流加密') &&
      !errMsg.includes('Token 不存在') &&
      !errMsg.includes('token')
    ) {
      console.warn('[resolveSnsVideoUrl] Tauri 原生解密指令失败，降级尝试 HTTP 接口:', err);
    }
  }

  // 微信视频号专属流鉴权防护：微信对视频号实施严格的时效 Token 防盗链保护
  // 若本地未命中缓存且缺少 token 参数，微信源站坚决返回 400 Bad Request: token not exist
  // 此处安全返回空，由上层优雅呈现视频号官方专享视听卡片与浏览器直达观看，彻底杜绝控制台抛错
  if (
    (cleanUrl.includes('wxapp.tc.qq.com') || cleanUrl.includes('/stodownload')) &&
    !cleanUrl.includes('token=')
  ) {
    return '';
  }

  // 3. 次选调用本地 HTTP 解密预解析接口
  try {
    const base = getApiBaseUrl();
    const apiUrl = `${base}/api/chat/media/resolve_sns_video?url=${encodeURIComponent(cleanUrl)}${
      encKey ? `&enc_key=${encodeURIComponent(encKey)}` : ''
    }`;
    const res = await fetch(apiUrl);
    if (res.ok) {
      const json = await res.json();
      if (json.code === 0 && json.url) {
        return normalizeMediaUrl(json.url);
      }
    }
  } catch (err) {
    console.warn('[resolveSnsVideoUrl] HTTP 预拉取解密接口异常:', err);
  }

  // 4. 终极保底：返回动态代理流地址（支持 Range 请求）
  const base = getApiBaseUrl();
  return `${base}/api/chat/media/sns_video?url=${encodeURIComponent(cleanUrl)}${
    encKey ? `&enc_key=${encodeURIComponent(encKey)}` : ''
  }`;
}
