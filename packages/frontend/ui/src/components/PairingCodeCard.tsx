import { Component, For, Show, createMemo } from 'solid-js';
import { Card } from './Card';
import { Button } from './Button';
import { Tag } from './Tag';
import { toast } from './Toast';

export interface PairingCodeCardProps {
  /** 配对码字符串（如 6 位数字/字母） */
  code: string;
  /** 卡片标题 */
  title?: string;
  /** 透明授权说明文案 */
  description?: string;
  /** 剩余有效秒数 */
  expiresInSeconds?: number;
  /** 是否正在生成/刷新 */
  loading?: boolean;
  /** 刷新配对码回调 */
  onRefresh?: () => void;
  /** 额外样式类 */
  class?: string;
}

/**
 * 通用设备透明配对码展示卡片
 * 适用于跨端扫码/配对码绑定场景，内置一键复制与倒计时提示。
 */
export const PairingCodeCard: Component<PairingCodeCardProps> = (props) => {
  const chars = createMemo(() => {
    const raw = (props.code || '').trim();
    if (!raw) return ['-', '-', '-', '-', '-', '-'];
    return raw.split('');
  });

  const formatRemaining = (secs?: number) => {
    if (secs == null || secs <= 0) return '已过期，请刷新';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}分${String(s).padStart(2, '0')}秒后失效`;
  };

  const handleCopy = async () => {
    const raw = (props.code || '').trim();
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      toast.success('配对码已复制到剪贴板');
    } catch {
      toast.error('复制失败，请手动记录配对码');
    }
  };

  return (
    <Card
      compact={true}
      class={['p-4 bg-white border border-[#e5e7eb] rounded-xl space-y-3', props.class]}
    >
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <span class="i-carbon-qr-code text-base text-[var(--brand)]" />
          <span class="text-sm font-semibold text-[#111827]">
            {props.title ?? '设备透明授权配对码'}
          </span>
        </div>
        <Show when={props.expiresInSeconds !== undefined}>
          <Tag type={props.expiresInSeconds && props.expiresInSeconds > 0 ? 'brand' : 'warning'} size="sm">
            {formatRemaining(props.expiresInSeconds)}
          </Tag>
        </Show>
      </div>

      <div class="flex items-center justify-center gap-2 py-2">
        <For keyed={false} each={chars()}>
          {(ch) => (
            <div class="w-10 h-12 rounded-lg border border-[rgba(var(--brand-rgb),0.25)] bg-[var(--brand-10)] flex items-center justify-center text-xl font-bold tracking-wider text-[var(--brand)] select-all">
              {ch()}
            </div>
          )}
        </For>
      </div>

      <Show when={props.description}>
        <p class="text-xs text-[#6b7280] leading-relaxed text-center">
          {props.description}
        </p>
      </Show>

      <div class="flex items-center justify-end gap-2 pt-1">
        <Button
          size="sm"
          variant="outline"
          onClick={handleCopy}
          disabled={!props.code}
        >
          <span class="i-carbon-copy mr-1" />
          复制配对码
        </Button>
        <Show when={props.onRefresh}>
          <Button
            size="sm"
            variant="primary"
            loading={props.loading}
            onClick={() => props.onRefresh?.()}
          >
            <span class="i-carbon-renew mr-1" />
            重新生成
          </Button>
        </Show>
      </div>
    </Card>
  );
};
