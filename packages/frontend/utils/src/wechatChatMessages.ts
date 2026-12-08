/**
 * xmcore-bot 本机聊天历史查询契约。
 * 纯路径拼装，不含抖音解析、不含界面。xmcore-bot 与其它产品共用，禁止再手拼 /chat/messages。
 */

export const FILE_HELPER_WXID = 'filehelper';
export const FILE_HELPER_NAME = '文件传输助手';
export const XM_BOT4_LOCAL_API = 'http://127.0.0.1:42041/api';

export interface WechatChatMessagesQuery {
  sessionName: string;
  wxid?: string;
  accountId?: string;
  contextCount?: number;
  beforeTs?: number;
  afterTs?: number;
  targetTs?: number;
  lock?: boolean;
}

export function buildWechatChatMessagesPath(query: WechatChatMessagesQuery): string {
  const q = new URLSearchParams();
  q.set('session_name', query.sessionName);
  if (query.wxid) q.set('wxid', query.wxid);
  if (query.accountId) q.set('account_id', query.accountId);
  q.set('context_count', String(query.contextCount ?? 30));
  if (query.beforeTs) q.set('before_ts', String(query.beforeTs));
  if (query.afterTs) q.set('after_ts', String(query.afterTs));
  if (query.targetTs) q.set('target_ts', String(query.targetTs));
  if (query.lock) q.set('lock', 'true');
  return `/chat/messages?${q.toString()}`;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
}

/** 兼容 xmcore-bot request 已解包的 `{ messages }` 与原始 `{ data: { messages } }`。 */
export function collectMessageTexts(payload: unknown): string[] {
  const root = asRecord(payload);
  const data = asRecord(root?.data);
  const list = Array.isArray(root?.messages)
    ? root.messages
    : Array.isArray(data?.messages)
      ? data.messages
      : [];
  const texts: string[] = [];
  for (const row of list) {
    const record = asRecord(row);
    const content = record?.content ?? record?.text;
    if (typeof content === 'string' && content.trim()) texts.push(content);
  }
  return texts;
}
