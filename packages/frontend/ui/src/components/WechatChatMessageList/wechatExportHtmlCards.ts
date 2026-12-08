/**
 * 离线 HTML 存证卡片片段（视觉对齐列表 Wechat*Card，纯字符串无 Solid 依赖）
 */
import { parseMiniProgramContent } from './WechatMiniProgramCard';
import { parseLocationContent } from './WechatLocationCard';
import { parseLinkContent } from './WechatLinkCard';
import { parseReferContent } from './WechatQuoteBubble';
import { parseContactContent } from './WechatContactCard';
import { parseFinderContent } from './WechatFinderCard';
import { parseChatRecordContent } from './WechatChatRecordCard';
import { parseMusicContent } from './WechatMusicCard';
import { parseFileCardContent } from './WechatFileCard';
import { parseNoteContent } from './WechatNoteCard';
import { parseEmojiContent } from './WechatEmojiBubble';
import { parseWechatVideoContent } from './WechatVideoBubble';

export function escHtml(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function mediaImg(src: string | undefined, alt: string, cls: string): string {
  if (!src) {
    return `<div class="${cls} wx-card-media-fallback">媒体</div>`;
  }
  return `<img class="${cls}" src="${escHtml(src)}" alt="${escHtml(alt)}" onerror="this.style.display='none'" />`;
}

export function htmlMiniProgram(content: string): string {
  const c = parseMiniProgramContent(content);
  if (!c) return escHtml(content);
  if (c.full && c.thumb) {
    return `<div class="wx-card wx-mp">${mediaImg(c.thumb, c.title, 'wx-mp-full')}</div>`;
  }
  return `<div class="wx-card wx-mp">
    <div class="wx-mp-cover">${mediaImg(c.thumb, c.title, 'wx-cover-img')}</div>
    <div class="wx-card-body">
      <div class="wx-card-title">${escHtml(c.title)}</div>
      ${c.des ? `<div class="wx-card-des">${escHtml(c.des)}</div>` : ''}
      <div class="wx-card-foot">${c.logo ? mediaImg(c.logo, '', 'wx-foot-logo') : '<span class="wx-ico">小程序</span>'}
        <span>${escHtml(c.source || '小程序')}</span></div>
    </div></div>`;
}

export function htmlLocation(content: string): string {
  const c = parseLocationContent(content);
  if (!c) return escHtml(content);
  const maps = c.lat && c.lng
    ? `https://uri.amap.com/marker?position=${escHtml(c.lng)},${escHtml(c.lat)}&name=${encodeURIComponent(c.name)}`
    : '';
  const inner = `<div class="wx-card wx-loc">
    <div class="wx-loc-ico">位置</div>
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.name)}</div>
    ${c.addr ? `<div class="wx-card-des">${escHtml(c.addr)}</div>` : ''}</div></div>`;
  return maps ? `<a class="wx-card-link" href="${maps}" target="_blank" rel="noopener">${inner}</a>` : inner;
}

export function htmlLink(content: string): string {
  const c = parseLinkContent(content);
  if (!c) return escHtml(content);
  const label = c.source || (c.kind === 'mp' ? '公众号' : c.kind === 'meeting' ? '腾讯会议' : '网页链接');
  const body = `<div class="wx-card wx-link">
    ${c.thumb ? `<div class="wx-link-cover">${mediaImg(c.thumb, c.title, 'wx-cover-img')}</div>` : ''}
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.title)}</div>
    ${c.des ? `<div class="wx-card-des">${escHtml(c.des)}</div>` : ''}
    <div class="wx-card-foot"><span>${escHtml(label)}</span></div></div></div>`;
  return c.url
    ? `<a class="wx-card-link" href="${escHtml(c.url)}" target="_blank" rel="noopener">${body}</a>`
    : body;
}

export function htmlRefer(content: string, isSelf: boolean): string {
  const c = parseReferContent(content);
  if (!c) return escHtml(content);
  const refCls = isSelf ? 'wx-refer-box self' : 'wx-refer-box';
  return `<div class="wx-refer">
    ${c.refContent || c.refSender ? `<div class="${refCls}">
      ${c.refSender ? `<div class="wx-refer-from">${escHtml(c.refSender)}</div>` : ''}
      <div class="wx-refer-txt">${escHtml(c.refContent || '[原消息]')}</div>
    </div>` : ''}
    <div class="wx-refer-main">${escHtml(c.text || '')}</div></div>`;
}

export function htmlContact(content: string): string {
  const c = parseContactContent(content);
  if (!c) return escHtml(content);
  const region = [c.province, c.city].filter(Boolean).join(' ');
  return `<div class="wx-card wx-contact">
    ${mediaImg(c.avatar, c.nickname, 'wx-contact-av')}
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.nickname)}</div>
    ${c.username ? `<div class="wx-card-des">${escHtml(c.username)}</div>` : ''}
    ${region ? `<div class="wx-card-des">${escHtml(region)}</div>` : ''}
    <div class="wx-card-foot"><span>个人名片</span></div></div></div>`;
}

export function htmlFinder(content: string): string {
  const c = parseFinderContent(content);
  if (!c) return escHtml(content);
  return `<div class="wx-card wx-finder">
    ${c.thumb ? `<div class="wx-finder-cover">${mediaImg(c.thumb, c.nickname, 'wx-cover-img')}</div>` : ''}
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.nickname)}</div>
    ${c.desc ? `<div class="wx-card-des">${escHtml(c.desc)}</div>` : ''}
    <div class="wx-card-foot"><span>视频号${c.duration ? ` · ${escHtml(c.duration)}` : ''}</span></div></div></div>`;
}

export function htmlRecord(content: string): string {
  const c = parseChatRecordContent(content);
  if (!c) return escHtml(content);
  const lines = (c.preview || []).slice(0, 4).map((p) => `<div class="wx-record-line">${escHtml(p)}</div>`).join('');
  return `<div class="wx-card wx-record"><div class="wx-card-body">
    <div class="wx-card-title">${escHtml(c.title)}</div>
    <div class="wx-record-preview">${lines || '<div class="wx-card-des">聊天记录</div>'}</div>
    <div class="wx-card-foot"><span>聊天记录 · ${c.count || c.preview.length} 条</span></div>
  </div></div>`;
}

export function htmlMusic(content: string): string {
  const c = parseMusicContent(content);
  if (!c) return escHtml(content);
  const body = `<div class="wx-card wx-music">
    ${mediaImg(c.thumb, c.title, 'wx-music-cover')}
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.title)}</div>
    ${c.singer ? `<div class="wx-card-des">${escHtml(c.singer)}</div>` : ''}
    <div class="wx-card-foot"><span>音乐</span></div></div></div>`;
  return c.url ? `<a class="wx-card-link" href="${escHtml(c.url)}" target="_blank" rel="noopener">${body}</a>` : body;
}

export function htmlFile(content: string, isSelf: boolean): string {
  const c = parseFileCardContent(content);
  if (!c) return escHtml(content);
  const cls = isSelf ? 'wx-card wx-file self' : 'wx-card wx-file';
  const inner = `<div class="${cls}"><div class="wx-file-ico">文件</div>
    <div class="wx-card-body"><div class="wx-card-title">${escHtml(c.title)}</div>
    ${c.size ? `<div class="wx-card-des">${escHtml(c.size)}</div>` : ''}</div></div>`;
  return c.path
    ? `<a class="wx-card-link" href="${escHtml(c.path)}" target="_blank" rel="noopener">${inner}</a>`
    : inner;
}

export function htmlNote(content: string): string {
  const c = parseNoteContent(content);
  if (!c) return escHtml(content);
  return `<div class="wx-card wx-note"><div class="wx-card-body">
    <div class="wx-card-title">${escHtml(c.title)}</div>
    ${c.des ? `<div class="wx-card-des">${escHtml(c.des)}</div>` : ''}
    <div class="wx-card-foot"><span>笔记</span></div></div></div>`;
}

export function htmlEmoji(content: string): string {
  const c = parseEmojiContent(content);
  if (!c?.cdn) return '<span class="fallback-img">[表情]</span>';
  return `<div class="wx-emoji-wrap"><img class="wx-emoji" src="${escHtml(c.cdn)}" alt="表情"
    onclick="typeof openFilePreview==='function'&&openFilePreview(this.src,'表情.gif')"
    onerror="this.parentElement.innerHTML='<span class=\\'fallback-img\\'>[表情]</span>'" /></div>`;
}

export function htmlVideo(content: string): string {
  const v = parseWechatVideoContent(content);
  if (!v) return escHtml(content);
  const poster = v.poster
    ? `<img class="wx-video-poster" src="${escHtml(v.poster)}" alt="视频" />`
    : '<div class="wx-video-poster wx-card-media-fallback">视频</div>';
  const play = v.playable && v.url
    ? ` onclick="typeof openFilePreview==='function'&&openFilePreview('${escHtml(v.url)}','聊天视频.mp4')"`
    : '';
  return `<div class="wx-video"${play}>${poster}<div class="wx-video-dur">${escHtml(v.duration || '视频')}</div></div>`;
}

export function htmlPay(content: string, kind: 'transfer' | 'redpacket'): string {
  if (kind === 'transfer') {
    const amt = content.replace(/^\[微信转账\]\s*/, '') || '¥0.00';
    return `<div class="wx-pay"><div class="wx-pay-ico">转</div><div><div class="wx-pay-title">${escHtml(amt)}</div><div class="wx-pay-sub">微信转账</div></div></div>`;
  }
  const tip = content.replace(/^\[微信红包\]\s*/, '') || '微信红包';
  return `<div class="wx-pay"><div class="wx-pay-ico">红</div><div><div class="wx-pay-title">${escHtml(tip)}</div><div class="wx-pay-sub">恭喜发财，大吉大利</div></div></div>`;
}

export function htmlVoice(content: string, transText?: string): string {
  const trimmed = content.trim();
  let audioSrc = '';
  let durationStr = '';
  const exp = trimmed.match(/\[语音:\s*([^\]]+)\]\s*(.*)/);
  if (exp) {
    audioSrc = exp[1].trim();
    durationStr = exp[2].split('\n')[0].trim();
  } else if (trimmed.startsWith('data:audio/') || trimmed.startsWith('/api/chat/media/voice_')) {
    const parts = trimmed.split(/\s+/);
    audioSrc = parts[0];
    durationStr = parts.slice(1).join(' ').split('\n')[0];
  }
  const tm = trimmed.match(/\[(?:转文字|转写|文字)\]\s*([\s\S]+)$/);
  const trans = (transText || tm?.[1] || '').trim();
  const secs = (durationStr.match(/(\d+)/) || ['', '3'])[1];
  const widthPx = Math.min(220, Math.max(68, 68 + parseInt(secs, 10) * 4));
  const audioTag = audioSrc ? `<audio src="${escHtml(audioSrc)}" preload="none"></audio>` : '';
  const transHtml = trans ? `<div class="voice-trans">${escHtml(trans)}</div>` : '';
  return `<div class="voice-col"><div class="voice-bubble" style="width:${widthPx}px" onclick="typeof playVoice==='function'&&playVoice(this)">
    <span class="voice-icon">♪</span><span class="voice-duration">${escHtml(secs)}"</span>${audioTag}</div>${transHtml}</div>`;
}

export function htmlImage(src: string): string {
  return `<div class="chat-img-wrap"><img src="${escHtml(src)}" class="chat-img" alt="图片"
    onclick="typeof openFilePreview==='function'&&openFilePreview(this.src,'聊天图片.jpg')"
    onerror="typeof onImgErr==='function'&&onImgErr(this)" /></div>`;
}

export function htmlTextWithLinks(text: string): string {
  const re = /(https?:\/\/[^\s<>"'{}|\\^`[\]]+|www\.[^\s<>"'{}|\\^`[\]]+)/gi;
  let last = 0;
  let out = '';
  let m: RegExpExecArray | null;
  const src = text || '';
  while ((m = re.exec(src)) != null) {
    if (m.index > last) out += escHtml(src.slice(last, m.index));
    let url = m[0];
    let trail = '';
    while (/[),.，。！？；：、》」』】)]$/.test(url)) {
      trail = url.slice(-1) + trail;
      url = url.slice(0, -1);
    }
    const href = url.startsWith('www.') ? `https://${url}` : url;
    out += `<a class="wx-text-link" href="${escHtml(href)}" target="_blank" rel="noopener">${escHtml(url)}</a>${escHtml(trail)}`;
    last = m.index + m[0].length;
  }
  if (last < src.length) out += escHtml(src.slice(last));
  return out || escHtml(src);
}
