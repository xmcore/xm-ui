import { filePreview } from '../FilePreview';
import type { WechatChatMessageItem } from './types';
import { isWechatChatPhotoMessage } from './wechatBubbleUtils';
import { parseEmojiContent } from './WechatEmojiBubble';

export type WechatGalleryItem = { filename: string; url: string; fileType: 'image' };

/** 从消息抽出可预览直链：聊天照片 或 已物化表情 */
export function extractWechatGalleryUrl(msg: WechatChatMessageItem): string | null {
  if (isWechatChatPhotoMessage(msg)) {
    const url = (msg.content || '').trim();
    return url || null;
  }
  const emoji = parseEmojiContent(msg.content);
  const cdn = emoji?.cdn?.trim();
  if (cdn && (cdn.startsWith('/api/') || /^https?:\/\//i.test(cdn) || cdn.startsWith('data:') || cdn.startsWith('blob:'))) {
    return cdn;
  }
  return null;
}

/** 会话画廊：照片 + 表情按时间序，轻量 URL 列表 */
export function collectWechatImageGallery(messages: WechatChatMessageItem[]): WechatGalleryItem[] {
  const items: WechatGalleryItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < messages.length; i++) {
    const url = extractWechatGalleryUrl(messages[i]);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const isEmoji = /chat_emoji_|\[表情/.test(messages[i].content || '') || url.includes('chat_emoji_');
    const rawName = url.split('/').pop()?.split('?')[0] || '';
    const filename = rawName && /\.[a-z0-9]+$/i.test(rawName)
      ? rawName
      : isEmoji
        ? `表情_${items.length + 1}.gif`
        : `图片_${items.length + 1}.jpg`;
    items.push({ filename, url, fileType: 'image' });
  }
  return items;
}

/** 预加载邻图，左右切换首帧更顺（浏览器 HTTP 缓存，失败忽略） */
function preloadAdjacent(items: WechatGalleryItem[], index: number) {
  for (const offset of [-1, 1, -2, 2]) {
    const it = items[index + offset];
    if (!it?.url) continue;
    const img = new Image();
    img.decoding = 'async';
    img.src = it.url;
  }
}

function resolveInitialIndex(items: WechatGalleryItem[], clickedUrl: string): number {
  const exact = items.findIndex((item) => item.url === clickedUrl);
  if (exact >= 0) return exact;
  // 表情可能带 proxy 参数，按路径主干再匹配一次
  const base = clickedUrl.split('?')[0];
  const loose = items.findIndex((item) => item.url === base || item.url.split('?')[0] === base || item.url.includes(base) || base.includes(item.url.split('?')[0]));
  return loose >= 0 ? loose : 0;
}

/** 点击气泡图片/表情 → 全屏画廊，可左右浏览本会话已加载的照片与表情 */
export function openWechatImageGallery(messages: WechatChatMessageItem[], clickedUrl: string) {
  const items = collectWechatImageGallery(messages);
  const initialIndex = resolveInitialIndex(items, clickedUrl);
  const gallery =
    items.length > 0
      ? items
      : [{ filename: '图片预览.jpg', url: clickedUrl, fileType: 'image' as const }];

  preloadAdjacent(gallery, initialIndex);
  filePreview.open({
    items: gallery,
    initialIndex,
    loop: false,
    fullScreen: true,
    onIndexChange: (idx) => preloadAdjacent(gallery, idx),
  });
}
