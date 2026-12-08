/**
 * 离线 HTML 气泡预渲染：与消息列表 WechatRichPayload / detectRichKind 同源分发
 */
import { detectRichKind, isRichCardShell } from './WechatRichPayload';
import { stripSystemPrefix } from './wechatBubbleUtils';
import type { WechatChatMessageItem } from './types';
import {
  escHtml,
  htmlContact,
  htmlEmoji,
  htmlFile,
  htmlFinder,
  htmlImage,
  htmlLink,
  htmlLocation,
  htmlMiniProgram,
  htmlMusic,
  htmlNote,
  htmlPay,
  htmlRecord,
  htmlRefer,
  htmlTextWithLinks,
  htmlVideo,
  htmlVoice,
} from './wechatExportHtmlCards';

export interface WechatExportBubbleResult {
  /** 气泡内部 HTML（已转义/结构化） */
  html: string;
  /** 卡片类：去掉绿/白气泡底 */
  cardShell: boolean;
  /** 行级形态 */
  row: 'message' | 'system' | 'time';
}

function htmlCall(content: string): string {
  const label = content.replace(/^\[通话\]\s*/, '').replace(/^\[语音\/视频通话\]\s*/, '') || '通话';
  const isVideo = content.includes('视频');
  return `<div class="wx-call"><span class="wx-call-ico">${isVideo ? '视频' : '语音'}</span><span>${escHtml(label)}</span></div>`;
}

/** 预渲染单条消息气泡 HTML，供离线存证页直接插入 */
export function renderWechatBubbleHtml(
  msg: WechatChatMessageItem,
  opts?: { isSelf?: boolean; transText?: string },
): WechatExportBubbleResult {
  const content = (msg.content || '').trim();
  const isSelf = !!(opts?.isSelf ?? msg.isSelf);
  const type = msg.type || '';

  if (content.startsWith('[时间]') || type === 'time') {
    return {
      html: escHtml(content.replace(/^\[时间\]\s*/, '')),
      cardShell: false,
      row: 'time',
    };
  }

  const kind = detectRichKind(msg);
  if (kind === 'system' || content.includes('撤回了一条消息')) {
    return {
      html: escHtml(stripSystemPrefix(content) || content.replace(/^\[(系统通知|系统消息)\]\s*/, '')),
      cardShell: false,
      row: 'system',
    };
  }

  let html = '';
  switch (kind) {
    case 'image':
      html = htmlImage(content);
      break;
    case 'imagePlaceholder':
      html = '<span class="fallback-img">[图片消息]</span>';
      break;
    case 'transfer':
      html = htmlPay(content, 'transfer');
      break;
    case 'redpacket':
      html = htmlPay(content, 'redpacket');
      break;
    case 'miniprogram':
      html = htmlMiniProgram(content);
      break;
    case 'location':
      html = htmlLocation(content);
      break;
    case 'link':
      html = htmlLink(content);
      break;
    case 'refer':
      html = htmlRefer(content, isSelf);
      break;
    case 'contact':
      html = htmlContact(content);
      break;
    case 'finder':
      html = htmlFinder(content);
      break;
    case 'record':
      html = htmlRecord(content);
      break;
    case 'music':
      html = htmlMusic(content);
      break;
    case 'file':
      html = htmlFile(content, isSelf);
      break;
    case 'note':
      html = htmlNote(content);
      break;
    case 'emoji':
      html = htmlEmoji(content);
      break;
    case 'voice':
      html = htmlVoice(content, opts?.transText || (msg as any).transText);
      break;
    case 'video':
      html = htmlVideo(content);
      break;
    case 'call':
      html = htmlCall(content);
      break;
    default:
      html = htmlTextWithLinks(content);
      break;
  }

  return {
    html,
    cardShell: isRichCardShell(msg) || kind === 'transfer' || kind === 'redpacket' || kind === 'video' || kind === 'emoji',
    row: 'message',
  };
}

/** 离线存证页富消息卡片样式（注入到 HTML style） */
export const WECHAT_EXPORT_RICH_CSS = `
  .msg-bubble.card-shell { padding: 0; background: transparent !important; border: none !important; min-height: 0; box-shadow: none; }
  .msg-bubble.card-shell::before, .msg-bubble.card-shell::after { display: none !important; }
  .wx-card { width: 220px; overflow: hidden; border-radius: 10px; background: #fff; border: 1px solid #e5e7eb; text-align: left; box-shadow: 0 1px 2px rgba(0,0,0,0.04); }
  .wx-card-link { text-decoration: none; color: inherit; display: inline-block; }
  .wx-card-body { padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .wx-card-title { font-size: 12px; font-weight: 600; color: #111; line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .wx-card-des { font-size: 10px; color: #6b7280; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .wx-card-foot { display: flex; align-items: center; gap: 6px; padding-top: 6px; margin-top: 2px; border-top: 1px solid #f3f4f6; font-size: 10px; color: #6b7280; }
  .wx-cover-img, .wx-mp-full { width: 100%; display: block; object-fit: cover; }
  .wx-mp-cover, .wx-link-cover, .wx-finder-cover { width: 100%; height: 110px; background: #f3f4f6; overflow: hidden; }
  .wx-mp-cover .wx-cover-img, .wx-link-cover .wx-cover-img, .wx-finder-cover .wx-cover-img { width: 100%; height: 100%; object-fit: cover; }
  .wx-card-media-fallback { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; min-height: 72px; background: #f3f4f6; color: #9ca3af; font-size: 12px; }
  .wx-foot-logo { width: 14px; height: 14px; border-radius: 3px; object-fit: cover; }
  .wx-ico { font-size: 10px; color: #07c160; }
  .wx-loc { display: flex; gap: 8px; padding: 10px; width: 230px; }
  .wx-loc-ico, .wx-file-ico, .wx-pay-ico, .wx-call-ico { width: 36px; height: 36px; border-radius: 8px; background: #ecfdf5; color: #07c160; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
  .wx-contact { display: flex; gap: 10px; padding: 10px; width: 230px; align-items: center; }
  .wx-contact-av { width: 44px; height: 44px; border-radius: 6px; object-fit: cover; background: #f3f4f6; flex-shrink: 0; }
  .wx-music { display: flex; gap: 8px; padding: 8px; width: 230px; align-items: center; }
  .wx-music-cover { width: 52px; height: 52px; border-radius: 6px; object-fit: cover; background: #f3f4f6; flex-shrink: 0; }
  .wx-file { display: flex; gap: 8px; padding: 8px; width: 240px; align-items: center; }
  .wx-file.self { background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.3); color: #fff; }
  .wx-record-preview { display: flex; flex-direction: column; gap: 2px; margin: 4px 0; }
  .wx-record-line { font-size: 10px; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wx-pay { display: flex; align-items: center; gap: 10px; min-width: 200px; max-width: 240px; padding: 10px 12px; border-radius: 12px; background: #fa9d3b; color: #fff; }
  .wx-pay-ico { width: 36px; height: 36px; border-radius: 999px; background: rgba(255,255,255,0.22); display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; }
  .wx-pay-title { font-size: 14px; font-weight: 700; } .wx-pay-sub { font-size: 10px; opacity: 0.9; }
  .wx-emoji-wrap { display: inline-block; } .wx-emoji { max-width: 120px; max-height: 120px; display: block; cursor: zoom-in; }
  .wx-video { position: relative; width: 200px; border-radius: 8px; overflow: hidden; cursor: pointer; background: #111; }
  .wx-video-poster { width: 100%; height: 140px; object-fit: cover; display: block; }
  .wx-video-dur { position: absolute; right: 6px; bottom: 6px; background: rgba(0,0,0,0.55); color: #fff; font-size: 10px; padding: 1px 6px; border-radius: 4px; }
  .wx-call { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; }
  .wx-text-link { color: #576b95; text-decoration: none; word-break: break-all; } .wx-text-link:hover { text-decoration: underline; }
  .wx-refer { display: flex; flex-direction: column; gap: 6px; min-width: 120px; max-width: 260px; text-align: left; }
  .wx-refer-box { border-radius: 8px; padding: 6px 8px; font-size: 11px; line-height: 1.35; border-left: 2px solid #07c160; background: #f3f4f6; color: #4b5563; }
  .wx-refer-box.self { background: rgba(255,255,255,0.15); border-left-color: rgba(255,255,255,0.7); color: rgba(255,255,255,0.92); }
  .wx-refer-from { font-weight: 600; margin-bottom: 2px; } .wx-refer-main { font-size: 13px; white-space: pre-wrap; word-break: break-word; }
`;
