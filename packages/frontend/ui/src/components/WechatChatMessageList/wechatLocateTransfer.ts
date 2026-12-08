import type { WechatChatMessageItem } from './types';
import { isWechatTransferMessage } from './wechatBubbleUtils';

/** 自当前系统提醒向前（再向后）找最近一条转账气泡，滚动居中并返回其 id 供高亮 */
export function locateNearestTransferMessage(
  list: WechatChatMessageItem[],
  fromMsg: { id?: string | number },
): string | number | null {
  const fromIdx = list.findIndex((m) => String(m.id) === String(fromMsg.id));
  const start = fromIdx >= 0 ? fromIdx : list.length;
  let target: WechatChatMessageItem | undefined;
  for (let i = start - 1; i >= 0; i--) {
    if (isWechatTransferMessage(list[i])) {
      target = list[i];
      break;
    }
  }
  if (!target) {
    for (let i = start + 1; i < list.length; i++) {
      if (isWechatTransferMessage(list[i])) {
        target = list[i];
        break;
      }
    }
  }
  if (target?.id == null) return null;
  const tid = target.id;
  requestAnimationFrame(() => {
    document.getElementById(`wechat-msg-${tid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  return tid;
}
