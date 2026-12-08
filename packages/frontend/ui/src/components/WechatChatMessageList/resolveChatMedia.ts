//! 聊天媒体按需解析（图片 / 小程序封面）
//! 对齐语音 resolve_voice：滚入可视区后调用本地 API 物化

import { getApiBaseUrl, normalizeMediaUrl } from '../../utils/resolveSnsVideo';

function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

/** 按 md5 物化聊天图片，成功返回 `/api/chat/media/chat_img_*.jpg` */
export async function resolveChatImageUrl(md5: string): Promise<string> {
  const key = (md5 || '').trim().toLowerCase();
  if (!key || key.length < 16) return '';
  try {
    const res = await fetch(apiUrl(`/api/chat/media/resolve_image?md5=${encodeURIComponent(key)}`), {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return '';
    const json = await res.json();
    const url = String(json?.url || json?.data?.url || '').trim();
    return url ? normalizeMediaUrl(url) : '';
  } catch {
    return '';
  }
}

export interface ResolveMpThumbParams {
  localId: number | string;
  createTime?: number | string;
  talker?: string;
  account?: string;
}

/** 按 local_id(+create_time/+talker) 物化小程序封面 */
export async function resolveMiniprogramThumb(
  params: ResolveMpThumbParams,
): Promise<{ url: string; full?: boolean } | null> {
  const lid = Number(params.localId);
  if (!Number.isFinite(lid) || lid <= 0) return null;
  const qs = new URLSearchParams();
  qs.set('local_id', String(lid));
  if (params.createTime != null && String(params.createTime).trim()) {
    qs.set('create_time', String(params.createTime));
  }
  if (params.talker?.trim()) qs.set('talker', params.talker.trim());
  if (params.account?.trim()) qs.set('account', params.account.trim());
  try {
    const res = await fetch(apiUrl(`/api/chat/media/resolve_mp?${qs.toString()}`), {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    const url = String(json?.url || json?.data?.url || '').trim();
    if (!url) return null;
    return {
      url: normalizeMediaUrl(url),
      full: !!(json?.full ?? json?.data?.full),
    };
  } catch {
    return null;
  }
}
