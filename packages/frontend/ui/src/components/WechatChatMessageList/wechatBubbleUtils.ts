import type { WechatChatMessageItem } from './types';

/** 聊天气泡时间展示：兼容秒/毫秒时间戳与已格式化字符串 */
export const formatMessageTime = (raw?: string | number | null): string => {
  if (raw == null || raw === '') return '';
  if (typeof raw === 'string' && !/^\d+$/.test(raw.trim())) return raw.trim();
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || n <= 0) return String(raw);
  const ms = n < 1e12 ? n * 1000 : n;
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return String(raw);
  const pad = (v: number) => String(v).padStart(2, '0');
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear()
    && d.getMonth() === now.getMonth()
    && d.getDate() === now.getDate();
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (sameDay) return hm;
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${hm}`;
};

/** 系统通知 / 系统消息（居中灰字） */
export const isWechatSystemMessage = (msg: WechatChatMessageItem): boolean => {
  if (msg?.type === 'system') return true;
  const c = (msg?.content || '').trim();
  return (
    c.startsWith('[系统通知]')
    || c.startsWith('[系统消息]')
    || (c.includes('待接收') && (c.includes('_wc_custom_link_') || c.includes('转账') || c.includes('remindrcv')))
  );
};

/** 剥离微信 `<_wc_custom_link_>` 脏标签，保留可见文字 */
export const stripWcCustomLink = (raw?: string): string => {
  let s = (raw || '')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  // 完整标签
  s = s.replace(/<_wc_custom_link_[^>]*>[\s\S]*?<\/_wc_custom_link_>/gi, (m) => {
    const inner = m.replace(/^<_wc_custom_link_[^>]*>/i, '').replace(/<\/_wc_custom_link_>/i, '');
    return inner.trim() || '转账';
  });
  // 残缺标签（href 引号/'>' 被截断，真机常见 `...&t转账</_wc_custom_link_>`）
  s = s.replace(/<_wc_custom_link_[\s\S]*?(<\/_wc_custom_link_>|$)/gi, '转账');
  return s.replace(/\s+/g, ' ').trim();
};

/** 「你有一笔待接收的转账」类提醒（末尾「转账」可点定位） */
export const isPendingTransferNotice = (msg: WechatChatMessageItem): boolean => {
  const c = stripWcCustomLink(msg?.content || '');
  if (!(msg?.type === 'system' || c.startsWith('[系统通知]') || c.startsWith('[系统消息]') || /待接收/.test(c))) {
    return false;
  }
  return /待接收/.test(c) || /你有一笔待接收的转账/.test(c);
};

export const isWechatTransferMessage = (msg: WechatChatMessageItem): boolean => {
  const c = msg?.content || '';
  return msg?.type === 'money' || c.startsWith('[微信转账]');
};

/** 剥离系统前缀后的可读正文（顺带清洗微信自定义链接脏标签） */
export const stripSystemPrefix = (content?: string): string => {
  const cleaned = stripWcCustomLink(content);
  const body = cleaned.replace(/^\[(系统通知|系统消息)\]\s*/, '').trim();
  if (/待接收/.test(body) || /_wc_custom_link_/.test(content || '')) {
    return '你有一笔待接收的转账';
  }
  return body;
};

/** 气泡里可当「图」点开预览的媒体（含表情动图等） */
export const isWechatImageMessage = (msg: WechatChatMessageItem): boolean => {
  const c = msg?.content || '';
  if (
    msg?.type === 'voice' || msg?.type === 'video'
    || c.startsWith('[语音') || c.startsWith('[视频') || c.startsWith('[表情')
    || c.includes('/voice_') || c.includes('/video_')
    || c.endsWith('.wav') || c.endsWith('.mp3') || c.endsWith('.mp4') || c.endsWith('.silk')
  ) {
    return false;
  }
  return (
    msg?.type === 'image' ||
    c.includes('chat_img_') ||
    c.includes('chat_emoji_') ||
    c.startsWith('/api/file/') ||
    c.startsWith('/api/chat/media/') ||
    c.startsWith('data:image/') ||
    c.startsWith('blob:') ||
    (c.startsWith('http://') && (c.includes('.png') || c.includes('.jpg') || c.includes('.jpeg') || c.includes('.gif') || c.includes('.webp'))) ||
    (c.startsWith('https://') && (c.includes('.png') || c.includes('.jpg') || c.includes('.jpeg') || c.includes('.gif') || c.includes('.webp'))) ||
    (c.startsWith('/api/') && (c.includes('.png') || c.includes('.jpg') || c.includes('.jpeg') || c.includes('.gif') || c.includes('.webp')))
  );
};

/** 会话图片画廊专用：仅聊天照片，排除表情/语音/视频 */
export const isWechatChatPhotoMessage = (msg: WechatChatMessageItem): boolean => {
  const c = (msg?.content || '').trim();
  if (!c) return false;
  if (
    msg?.type === 'voice' || msg?.type === 'video' || msg?.type === 'file'
    || c.startsWith('[语音') || c.startsWith('[视频') || c.startsWith('[表情')
    || c.includes('/voice_') || c.includes('/video_') || c.includes('chat_emoji_')
    || c.endsWith('.wav') || c.endsWith('.mp3') || c.endsWith('.mp4') || c.endsWith('.silk')
  ) {
    return false;
  }
  if (msg?.type === 'image' || c.includes('chat_img_') || c.startsWith('data:image/') || c.startsWith('blob:')) {
    return true;
  }
  if (!/^(https?:\/\/|\/api\/)/i.test(c)) return false;
  return /\.(png|jpe?g|gif|webp|bmp)(\?|#|$)/i.test(c);
};

export const getFileIconConfig = (ext: string) => {
  if (['pdf'].includes(ext)) return { icon: 'i-carbon-document-pdf', bg: 'bg-red-50 text-red-600 border-red-200' };
  if (['xls', 'xlsx', 'csv'].includes(ext)) return { icon: 'i-carbon-table', bg: 'bg-emerald-50 text-emerald-600 border-emerald-200' };
  if (['doc', 'docx'].includes(ext)) return { icon: 'i-carbon-document-word', bg: 'bg-blue-50 text-blue-600 border-blue-200' };
  if (['ppt', 'pptx'].includes(ext)) return { icon: 'i-carbon-presentation-file', bg: 'bg-amber-50 text-amber-600 border-amber-200' };
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return { icon: 'i-carbon-zip', bg: 'bg-purple-50 text-purple-600 border-purple-200' };
  if (['mp4', 'avi', 'mov'].includes(ext)) return { icon: 'i-carbon-video', bg: 'bg-indigo-50 text-indigo-600 border-indigo-200' };
  if (['mp3', 'wav'].includes(ext)) return { icon: 'i-carbon-volume-up', bg: 'bg-teal-50 text-teal-600 border-teal-200' };
  return { icon: 'i-carbon-document', bg: 'bg-gray-50 text-gray-600 border-gray-200' };
};

export const normalizeAvatarUrl = (raw?: string): string => {
  if (!raw) return '';
  // 🛡️ 微信聊天气泡原生 img 标签严禁发起 xm-avatar:// 等非标准网络协议请求，杜绝 net::ERR_UNKNOWN_URL_SCHEME
  if (typeof raw === 'string' && (raw.startsWith('xm-avatar://') || raw.startsWith('about:') || raw.startsWith('chrome:'))) {
    return '';
  }
  if (typeof raw === 'string' && raw.startsWith('http://')) {
    // 🛡️ 本地回环与内网私有地址（127.0.0.1、localhost、内网 IP 等）仅为 HTTP 协议，严禁替换为 HTTPS
    const isLocalOrPrivate = /^http:\/\/(127\.0\.0\.1|localhost|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.)/i.test(raw);
    if (!isLocalOrPrivate) {
      return raw.replace(/^http:\/\//i, 'https://');
    }
  }
  return raw;
};

/** 微信 CDN（表情/封面/缩略图）走本地媒体代理，规避 WebView 防盗链与跨域静默失败 */
export const proxyWechatCdnUrl = (raw?: string): string => {
  const url = normalizeAvatarUrl(raw);
  if (!url) return '';
  if (url.startsWith('/api/') || url.startsWith('data:') || url.startsWith('blob:')) return url;
  // hex fileid（如 cdnthumburl=3050…）不可直链，直接丢弃避免破图
  if (!/^https?:\/\//i.test(url)) return '';
  if (/qpic\.cn|gtimg\.cn|qq\.com|weixin\.qq\.com|emoji\.qpic|szbdyd\.com|tnc\d+\.com/i.test(url)) {
    return `/api/chat/media/proxy?url=${encodeURIComponent(url)}`;
  }
  // 小程序第三方封面（美团/拼多多等）靠 Image no-referrer 直连，不强制代理以免 Referer 误伤
  return url;
};
