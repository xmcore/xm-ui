import { Show, type JSX } from 'solid-js';
import { Card } from '../Card';
import { Tag } from '../Tag';
import { Button } from '../Button';

export type SealCapsuleStatus = 'sealed' | 'unlocked' | 'burned';
export type SealUnlockMode = 'time_lock' | 'passcode' | 'vault';

export interface SealCapsuleCardProps {
  /** 胶囊标题 */
  title: string;
  /** 收信人/对象名称 */
  recipientName: string;
  /** 关系标签（如：爸爸、妈妈、暗恋的人、宝宝） */
  relationLabel?: string;
  /** 封存状态 */
  status: SealCapsuleStatus;
  /** 解锁模式 */
  unlockMode: SealUnlockMode;
  /** 解锁时间或状态说明文案 */
  unlockHint?: string;
  /** 已启封时展示的正文摘要 */
  previewText?: string;
  /** 语音时长（秒），> 0 时展示语音标识 */
  voiceDurationSec?: number;
  /** 附件数量 */
  attachmentCount?: number;
  /** 封存时间展示文本 */
  sealedAtText?: string;
  /** 操作按钮文案 */
  actionLabel?: string;
  /** 点击卡片或主操作 */
  onAction?: () => void;
  /** 右上角附加插槽（如删除、分享按钮） */
  extra?: JSX.Element;
  /** 自定义类名 */
  class?: string;
}

const MODE_META: Record<SealUnlockMode, { label: string; icon: string }> = {
  time_lock: { label: '时光锁', icon: 'i-carbon-time' },
  passcode: { label: '口令密匣', icon: 'i-carbon-password' },
  vault: { label: '树洞封存', icon: 'i-carbon-locked' },
};

const STATUS_META: Record<SealCapsuleStatus, { label: string; type: 'brand' | 'success' | 'default' }> = {
  sealed: { label: '封缄中', type: 'brand' },
  unlocked: { label: '已启封', type: 'success' },
  burned: { label: '已归档', type: 'default' },
};

/**
 * 通用封缄/时光胶囊卡片零件
 * 纯白浅色基调 + 品牌令牌高亮，兼容未启封神秘遮罩态与已启封摘要态。
 */
export function SealCapsuleCard(props: SealCapsuleCardProps) {
  const modeInfo = () => MODE_META[props.unlockMode] ?? MODE_META.time_lock;
  const statusInfo = () => STATUS_META[props.status] ?? STATUS_META.sealed;
  const isLocked = () => props.status === 'sealed';

  return (
    <Card
      class={[
        'p-4 bg-white border transition-all duration-200 flex flex-col gap-3',
        isLocked()
          ? 'border-[rgba(var(--brand-rgb),0.22)] hover:border-[var(--brand)]'
          : 'border-gray-200 hover:border-gray-300',
        props.class,
      ]}
    >
      {/* 顶栏：对象 + 状态 + 操作插槽 */}
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-wrap">
          <div class="w-7 h-7 rounded-full bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0">
            <span class={[isLocked() ? 'i-ri-mail-lock-line' : 'i-ri-mail-open-line', 'text-sm']} />
          </div>
          <span class="text-xs font-semibold text-gray-800 truncate">{props.recipientName}</span>
          <Show when={props.relationLabel}>
            <Tag size="sm" type="default">{props.relationLabel}</Tag>
          </Show>
          <Tag size="sm" type={statusInfo().type}>{statusInfo().label}</Tag>
        </div>
        <Show when={props.extra}>
          <div class="shrink-0 flex items-center gap-1">{props.extra}</div>
        </Show>
      </div>

      {/* 标题与内容区 */}
      <div class="flex flex-col gap-1.5">
        <h4 class="text-sm font-semibold text-gray-900 truncate">{props.title}</h4>
        <Show
          when={!isLocked() && props.previewText}
          fallback={
            <div class="rounded-lg px-3 py-2.5 bg-[#f9fafb] border border-dashed border-gray-200 flex items-center gap-2 text-xs text-gray-500">
              <span class={[modeInfo().icon, 'text-[var(--brand)] shrink-0']} />
              <span class="truncate">
                {props.unlockHint ?? '火漆封缄中，待约定条件达成后可揭开'}
              </span>
            </div>
          }
        >
          <p class="text-xs text-gray-600 line-clamp-2 leading-relaxed">{props.previewText}</p>
        </Show>
      </div>

      {/* 媒体指标与底部操作 */}
      <div class="flex items-center justify-between gap-2 pt-1 border-t border-gray-100">
        <div class="flex items-center gap-3 text-[11px] text-gray-500 min-w-0">
          <span class="inline-flex items-center gap-1 shrink-0">
            <span class={modeInfo().icon} />
            {modeInfo().label}
          </span>
          <Show when={(props.voiceDurationSec ?? 0) > 0}>
            <span class="inline-flex items-center gap-1 shrink-0 text-[var(--brand)]">
              <span class="i-carbon-microphone" />
              {props.voiceDurationSec}s
            </span>
          </Show>
          <Show when={(props.attachmentCount ?? 0) > 0}>
            <span class="inline-flex items-center gap-1 shrink-0">
              <span class="i-carbon-image" />
              {props.attachmentCount}
            </span>
          </Show>
          <Show when={props.sealedAtText}>
            <span class="truncate hidden sm:inline">{props.sealedAtText}</span>
          </Show>
        </div>

        <Show when={props.onAction}>
          <Button
            size="sm"
            variant={isLocked() ? 'primary' : 'outline'}
            onClick={() => props.onAction?.()}
          >
            {props.actionLabel ?? (isLocked() ? '尝试启封' : '查看信件')}
          </Button>
        </Show>
      </div>
    </Card>
  );
}
