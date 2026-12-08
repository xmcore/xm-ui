import type { MessageItem } from './types';

// 安全过滤表情，并将其转为带 text-[var(--brand)] 主题色的 UnoCSS 行内图标，同时高亮关键字
export function formatMessageRichText(text: string): string {
  if (!text) return '';
  
  // 1. 安全转义 HTML，防止 XSS
  let safeHtml = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
    
  // 2. 映射常用表情符号到精美的 UnoCSS 图标 (均带有 text-[var(--brand)]，使其随主题色变化)
  const emojiMap: Record<string, string> = {
    '🎁': '<span class="w-3.5 h-3.5 i-carbon-gift text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '🎉': '<span class="w-3.5 h-3.5 i-carbon-event text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '🚀': '<span class="w-3.5 h-3.5 i-carbon-rocket text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '✨': '<span class="w-3.5 h-3.5 i-carbon-star text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '🥳': '<span class="w-3.5 h-3.5 i-carbon-face-satisfied text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '📢': '<span class="w-3.5 h-3.5 i-carbon-bullhorn text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '🔔': '<span class="w-3.5 h-3.5 i-carbon-notification text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '💡': '<span class="w-3.5 h-3.5 i-carbon-idea text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
    '🔒': '<span class="w-3.5 h-3.5 i-carbon-locked text-[var(--brand)] inline-block align-middle mr-1 text-[13px] transition-colors duration-300"></span>',
  };
  
  for (const [emoji, iconHtml] of Object.entries(emojiMap)) {
    safeHtml = safeHtml.split(emoji).join(iconHtml);
  }
  
  // 3. 彻底过滤掉其他没有被映射的 Emoji 表情字符，以防漏网之鱼
  const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E6}-\u{1F1FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1F018}-\u{1F0F5}]|[\u{1F004}]|[\u{1F0C0}-\u{1F1FF}]/gu;
  safeHtml = safeHtml.replace(emojiRegex, '');

  // 4. 将套餐、版本等高价值商业字眼自动加粗并添加 text-[var(--brand)] 主题色，实现随主题色动态变色
  const highlightKeywords = ['旗舰版', '专业版', '基础版', '订阅权益', '订阅期间', '订阅中心', '续费优惠'];
  highlightKeywords.forEach(kw => {
    safeHtml = safeHtml.split(kw).join(`<strong class="text-[var(--brand)] font-semibold transition-colors duration-300">${kw}</strong>`);
  });

  // 将 \n 换行符替换为网页端排版友好的 <br />
  safeHtml = safeHtml.replace(/\n/g, '<br />');
  
  return safeHtml;
}

export function formatMessageDate(createdAt: string): string {
  if (!createdAt) return '';
  const d = new Date(createdAt);
  return `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function getCategoryIconAndBg(category: string): { icon: string; bg: string } {
  if (category === 'subscription') return { icon: 'i-carbon-star-filled', bg: 'bg-[rgba(245,158,11,0.1)] text-amber-500' };
  if (category === 'agent_apply') return { icon: 'i-carbon-user-identification', bg: 'bg-[rgba(16,185,129,0.1)] text-emerald-500' };
  if (category === 'alert' || category === 'fatal' || category === 'error') return { icon: 'i-carbon-warning-alt', bg: 'bg-[rgba(239,68,68,0.1)] text-red-500' };
  if (category === 'moments' || category === 'task') return { icon: 'i-carbon-image', bg: 'bg-[rgba(59,130,246,0.1)] text-blue-500' };
  if (category === 'chat') return { icon: 'i-carbon-chat', bg: 'bg-[rgba(16,185,129,0.1)] text-emerald-500' };
  return { icon: 'i-carbon-notification', bg: 'bg-brand-soft text-[var(--brand)]' };
}

export function filterMessages(list: MessageItem[], tab: string): MessageItem[] {
  if (tab === 'all') return list;
  return list.filter(m => {
    const cat = m.category;
    if (tab === 'alert') return cat === 'alert' || cat === 'fatal' || cat === 'error';
    if (tab === 'moments') return cat === 'moments' || cat === 'task';
    if (tab === 'chat') return cat === 'chat';
    if (tab === 'system') return cat === 'system' || cat === 'subscription' || cat === 'agent_apply';
    return false;
  });
}
