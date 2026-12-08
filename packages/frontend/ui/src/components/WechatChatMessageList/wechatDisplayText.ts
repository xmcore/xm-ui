/** 入库/会话列表用内部标记，展示前剥掉以对齐微信真机 */
const INBOUND_PREFIXES = ['[群消息含@]', '[有人@我]'] as const;

/** 去掉 U+200B 等不可见分隔（@ 昵称后常见） */
export function normalizeWechatInboundDisplay(raw?: string): string {
  let s = (raw ?? '').replace(/\u200b|\u2060|\ufeff/g, '').trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const p of INBOUND_PREFIXES) {
      if (s.startsWith(p)) {
        s = s.slice(p.length).replace(/^\s+/, '');
        changed = true;
      }
    }
  }
  return s;
}