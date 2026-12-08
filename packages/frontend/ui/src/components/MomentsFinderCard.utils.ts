/**
 * MomentsFinderCard.utils.ts
 * 微信朋友圈视频号卡片专用工具函数与 URL 编解码
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import { normalizeMediaUrl } from '../utils/resolveSnsVideo';

export interface FinderFeedData {
  object_id?: string;
  object_nonce_id?: string;
  feed_type?: number;
  nickname: string;
  username?: string;
  avatar?: string;
  desc?: string;
  media_type?: number;
  cover_url: string;
  thumb_url?: string;
  video_url?: string;
  duration?: number;
  width?: number;
  height?: number;
  auth_icon_url?: string;
  auth_icon_type?: number;
}

export interface MomentsFinderCardProps {
  finder: FinderFeedData;
  class?: string;
  friendWxid?: string;
  friendNickname?: string;
  onPlay?: (finder: FinderFeedData) => void;
  onMarketingAction?: (record: any) => void;
}

/**
 * 将朋友圈 XML 中的十进制数字 objectId / objectNonceId 转为微信官方 Base64URL 短哈希
 * 如 15033677966799800440 -> 0KJadX64CHg, 7817491186101815403 -> bH1O0J5YiGs
 */
export function formatFinderBase64Id(rawId?: string): string {
  if (!rawId) return '';
  const numPart = rawId.split('_')[0].trim();
  if (!numPart) return '';
  // 若第一部分已经是 Base64 短码（包含字母且非纯数字），直接返回
  if (/[a-zA-Z]/.test(numPart)) return numPart;
  try {
    let bi = BigInt(numPart);
    const bytes = new Uint8Array(8);
    for (let i = 7; i >= 0; i--) {
      bytes[i] = Number(bi & 0xffn);
      bi >>= 8n;
    }
    let binary = '';
    for (let i = 0; i < 8; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return numPart;
  }
}

/** 格式化视频秒数（如 40 -> 0:40） */
export function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** 格式化视频宽高比样式类 */
export function getFinderAspectRatioClass(w?: number, h?: number): string {
  if (w && h && w > 0 && h > 0) {
    if (w > h) return 'aspect-video';
    if (h / w >= 1.5) return 'aspect-[9/16]';
    return 'aspect-[3/4]';
  }
  return 'aspect-[3/4]';
}

/** 微信视频号 Web 详情页链接构造 */
export function buildChannelsFeedUrl(objectId?: string, objectNonceId?: string): string {
  if (objectId && objectNonceId) {
    const oid = formatFinderBase64Id(objectId);
    const nid = formatFinderBase64Id(objectNonceId);
    return `https://channels.weixin.qq.com/web/pages/feed?oid=${oid}&nid=${nid}`;
  }
  return '';
}

/** 封面图 URL 规范化与中转代理 */
export function resolveFinderCoverUrl(rawUrl?: string): string {
  const raw = rawUrl || '';
  if (!raw) return '';
  if (raw.startsWith('/api/') || raw.startsWith('blob:') || raw.startsWith('data:')) {
    return normalizeMediaUrl(raw);
  }
  if (raw.includes('qpic.cn') || raw.includes('tc.qq.com') || raw.includes('video.qq.com')) {
    return normalizeMediaUrl(`/api/chat/media/proxy?url=${encodeURIComponent(raw)}`);
  }
  return raw;
}

export interface MarketingActionResult {
  status: 'success' | 'skipped' | 'failed';
  action_type: 'like' | 'comment' | 'favorite' | 'skipped';
  comment_text?: string;
  error_msg?: string;
  duration_watched?: number;
  [key: string]: any;
}

/** 触发视频号自动化营销互动执行（IPC / REST 统一通道） */
export async function executeFinderMarketingAction(
  finder: {
    object_id?: string;
    object_nonce_id?: string;
    username?: string;
    nickname?: string;
    avatar?: string;
    desc?: string;
    cover_url?: string;
    thumb_url?: string;
  },
  friendWxid?: string,
  friendNickname?: string
): Promise<MarketingActionResult> {
  const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  const b64Oid = formatFinderBase64Id(finder.object_id);
  const b64Nid = formatFinderBase64Id(finder.object_nonce_id);

  const recordPayload = {
    friend_wxid: friendWxid || '',
    friend_nickname: friendNickname || '',
    finder_object_id: finder.object_id || '',
    finder_object_nonce_id: finder.object_nonce_id || '',
    finder_oid_b64: b64Oid,
    finder_username: finder.username || '',
    finder_nickname: finder.nickname || '',
    finder_avatar: finder.avatar || '',
    video_desc: finder.desc || '',
    video_cover_url: finder.cover_url || finder.thumb_url || '',
    action_type: 'like',
    comment_text: '',
    status: 'success',
    error_msg: '',
    duration_watched: 0,
    created_at: Math.floor(Date.now() / 1000),
  };

  if (isTauri) {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<MarketingActionResult>('finder_marketing_execute_action_cmd', { record: recordPayload });
  }

  const res = await fetch('/api/finder/action/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recordPayload),
  }).then(r => r.json());
  return res.data;
}
