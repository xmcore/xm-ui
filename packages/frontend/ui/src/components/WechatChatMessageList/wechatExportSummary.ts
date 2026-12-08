/**
 * 导出可读摘要：与消息列表 detectRichKind / parse* 同源，供 Excel·CSV·存证文案使用
 */
import { detectRichKind } from './WechatRichPayload';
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
import { stripSystemPrefix } from './wechatBubbleUtils';
import type { WechatChatMessageItem } from './types';

function voiceSummary(content: string): string {
  const sec = content.match(/(\d+)\s*(?:["”]|秒|s)/);
  return sec ? `[语音 ${sec[1]}秒]` : '[语音]';
}

/** 将消息 content 转为人类可读单行/短文摘要（非原始 XML/JSON） */
export function summarizeWechatMessage(msg: WechatChatMessageItem): string {
  const c = (msg.content || '').trim();
  if (!c) return '';
  const kind = detectRichKind(msg);

  switch (kind) {
    case 'system':
      return stripSystemPrefix(c) || '[系统消息]';
    case 'image':
      return '[图片]';
    case 'imagePlaceholder':
      return '[图片消息]';
    case 'transfer':
      return `[微信转账] ${(c.replace(/^\[微信转账\]\s*/, '') || '¥0.00')}`;
    case 'redpacket':
      return `[微信红包] ${(c.replace(/^\[微信红包\]\s*/, '') || '恭喜发财')}`;
    case 'miniprogram': {
      const p = parseMiniProgramContent(c);
      return p ? `[小程序] ${p.title}${p.source ? ` · ${p.source}` : ''}` : '[小程序]';
    }
    case 'location': {
      const p = parseLocationContent(c);
      return p ? `[位置] ${p.name}${p.addr ? ` · ${p.addr}` : ''}` : '[位置]';
    }
    case 'link': {
      const p = parseLinkContent(c);
      return p ? `[链接] ${p.title}` : '[链接]';
    }
    case 'refer': {
      const p = parseReferContent(c);
      if (!p) return '[引用]';
      const ref = p.refContent ? `（引用: ${p.refContent}）` : '';
      return `${p.text || '[引用]'}${ref}`;
    }
    case 'contact': {
      const p = parseContactContent(c);
      return p ? `[名片] ${p.nickname}` : '[名片]';
    }
    case 'finder': {
      const p = parseFinderContent(c);
      return p ? `[视频号] ${p.nickname}${p.desc ? ` · ${p.desc}` : ''}` : '[视频号]';
    }
    case 'record': {
      const p = parseChatRecordContent(c);
      return p ? `[聊天记录] ${p.title}（${p.count || p.preview.length}条）` : '[聊天记录]';
    }
    case 'music': {
      const p = parseMusicContent(c);
      return p ? `[音乐] ${p.title}${p.singer ? ` - ${p.singer}` : ''}` : '[音乐]';
    }
    case 'file': {
      const p = parseFileCardContent(c);
      return p ? `[文件] ${p.title}${p.size ? ` (${p.size})` : ''}` : '[文件]';
    }
    case 'note': {
      const p = parseNoteContent(c);
      return p ? `[笔记] ${p.title}` : '[笔记]';
    }
    case 'emoji':
      return parseEmojiContent(c) ? '[表情]' : '[表情]';
    case 'voice':
      return voiceSummary(c);
    case 'video': {
      const v = parseWechatVideoContent(c);
      return v ? `[视频] ${v.duration || ''}`.trim() : '[视频]';
    }
    case 'call':
      return c.replace(/^\[通话\]\s*/, '') || '[通话]';
    default:
      return c;
  }
}
