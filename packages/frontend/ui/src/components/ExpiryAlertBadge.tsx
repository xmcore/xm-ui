import { Component, createMemo } from 'solid-js';
import { Tag } from './Tag';

export interface ExpiryAlertBadgeProps {
  /** 有效期截止日（YYYY-MM-DD） */
  expiryDate?: string | null;
  /** 提前预警天数，默认 90 天 */
  warnDays?: number;
  class?: string;
}

/** 通用证照/资质/合同临期预警徽章（红黄绿三态） */
export const ExpiryAlertBadge: Component<ExpiryAlertBadgeProps> = (props) => {
  const status = createMemo(() => {
    const raw = (props.expiryDate || '').trim();
    if (!raw) return { type: 'info' as const, label: '未设置效期' };
    const ts = Date.parse(raw);
    if (Number.isNaN(ts)) return { type: 'info' as const, label: raw };
    const days = Math.ceil((ts - Date.now()) / 86_400_000);
    const warn = props.warnDays ?? 90;
    if (days < 0) return { type: 'danger' as const, label: `已过期 ${Math.abs(days)} 天` };
    if (days <= warn) return { type: 'warning' as const, label: `临期 ${days} 天` };
    return { type: 'success' as const, label: '正常有效' };
  });

  return (
    <Tag type={status().type} variant="outline" class={props.class}>
      {status().label}
    </Tag>
  );
};
