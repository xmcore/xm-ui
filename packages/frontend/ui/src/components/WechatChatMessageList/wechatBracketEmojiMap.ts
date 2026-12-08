/** 微信方括号内置表情 → Unicode 展示（与 某内部产品 `WechatEmojiText` 同源；真机无 CDN 时的文本占位） */
export const WECHAT_BRACKET_EMOJI: Record<string, string> = {
  '[微笑]': '🙂',
  '[撇嘴]': '🙁',
  '[色]': '😍',
  '[发呆]': '😳',
  '[得意]': '😎',
  '[流泪]': '😭',
  '[害羞]': '☺️',
  '[闭嘴]': '🤐',
  '[睡]': '😴',
  '[大哭]': '😭',
  '[尴尬]': '😅',
  '[发怒]': '😡',
  '[调皮]': '😜',
  '[呲牙]': '😁',
  '[惊讶]': '😮',
  '[难过]': '😔',
  '[偷笑]': '🤭',
  '[愉快]': '😊',
  '[白眼]': '🙄',
  '[呲牙]': '😁',
  '[旺柴]': '🐕',
  '[捂脸]': '🤦',
  '[奸笑]': '😏',
  '[机智]': '🤓',
  '[耶]': '✌️',
};

const BRACKET_RE = /\[[\u4e00-\u9fa5a-zA-Z0-9]+\]/g;

export function glyphForWechatBracket(token: string): string | null {
  return WECHAT_BRACKET_EMOJI[token] ?? null;
}

/** 整条是否仅由方括号表情组成（真机单独发表情多为 `[微笑]`） */
export function isBracketOnlyEmojiMessage(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  if (glyphForWechatBracket(t)) return true;
  const stripped = t.replace(BRACKET_RE, '');
  return stripped.length === 0 && BRACKET_RE.test(t);
}

export function splitBracketEmojiTokens(text: string): Array<{ kind: 'text' | 'emoji' | 'rawBracket'; value: string }> {
  if (!text) return [];
  const parts: Array<{ kind: 'text' | 'emoji' | 'rawBracket'; value: string }> = [];
  let last = 0;
  const re = new RegExp(BRACKET_RE.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) != null) {
    if (m.index > last) parts.push({ kind: 'text', value: text.slice(last, m.index) });
    const g = glyphForWechatBracket(m[0]);
    parts.push({ kind: g ? 'emoji' : 'rawBracket', value: g ?? m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: 'text', value: text.slice(last) });
  return parts.length ? parts : [{ kind: 'text', value: text }];
}