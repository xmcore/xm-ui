import { For, Show, createSignal } from 'solid-js'
import { Button } from '../Button'
import { Tag } from '../Tag'
import { Tooltip } from '../Tooltip'
import { toast } from '../Toast'
import type { EnterpriseInvitationItem } from './types'

export interface InviteHistoryProps {
  invitations: EnterpriseInvitationItem[]
  loading?: boolean
  onRevoke: (invitationId: string) => Promise<void>
  onCopyLink: (inv: EnterpriseInvitationItem) => void
}

/**
 * InviteHistory — 企业邀请历史记录列表（零件）
 *
 * 100% 使用 @xmcore/ui 生态基础件（Button, Tag, Tooltip 等），严格规避原生标签。
 */
export function InviteHistory(props: InviteHistoryProps) {
  const [revokingId, setRevokingId] = createSignal<string | null>(null)

  const formatExpiry = (timeStr: string) => {
    try {
      const date = new Date(timeStr)
      if (isNaN(date.getTime())) return timeStr
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    } catch {
      return timeStr
    }
  }

  const handleRevoke = async (inv: EnterpriseInvitationItem) => {
    setRevokingId(inv.id)
    try {
      await props.onRevoke(inv.id)
      toast.success('邀请链接已成功吊销')
    } catch (e: any) {
      toast.error(e?.message || '吊销失败，请重试')
    } finally {
      setRevokingId(null)
    }
  }

  return (
    <div class="space-y-3 py-1">
      <Show
        when={props.invitations && props.invitations.length > 0}
        fallback={
          <div class="py-12 flex flex-col items-center justify-center text-center space-y-2 text-[var(--text-secondary,#6b7280)]">
            <span class="i-carbon-task text-4xl text-[var(--text-muted,#9ca3af)]" />
            <p class="text-sm font-medium m-0">暂无历史邀请记录</p>
            <p class="text-xs text-[var(--text-muted,#9ca3af)] m-0">
              点击上方“生成新邀请”发起员工席位邀请，生成的记录与状态将汇总在此处。
            </p>
          </div>
        }
      >
        <div class="max-h-[380px] overflow-y-auto space-y-2.5 pr-1">
          <For keyed={false} each={props.invitations}>
            {(inv) => {
              const isRevoked = () => Boolean(inv().is_revoked)
              const isExpired = () => !isRevoked() && new Date(inv().expires_at).getTime() < Date.now()
              const isExhausted = () => !isRevoked() && inv().max_uses !== -1 && (inv().used_count || 0) >= (inv().max_uses || 1)
              const isActive = () => !isRevoked() && !isExpired() && !isExhausted()

              return (
                <div
                  class={`p-3.5 rounded-xl border transition-all duration-200 ${
                    isRevoked()
                      ? 'bg-[var(--bg-subtle,#f9fafb)] border-[var(--border,#e5e7eb)] opacity-75'
                      : isActive()
                      ? 'bg-[var(--bg-card,#ffffff)] border-[var(--border,#e5e7eb)] hover:border-[var(--color-primary,#6366f1)] shadow-xs'
                      : 'bg-[var(--bg-subtle,#f9fafb)] border-[var(--border,#e5e7eb)] opacity-85'
                  }`}
                >
                  <div class="flex items-start justify-between gap-3">
                    <div class="space-y-1.5 flex-1 min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        {/* 状态徽标与呼吸灯 */}
                        <div class="flex items-center gap-1.5 shrink-0">
                          <span
                            class={`w-2 h-2 rounded-full ${
                              isRevoked()
                                ? 'bg-red-500'
                                : isExpired()
                                ? 'bg-amber-500'
                                : isExhausted()
                                ? 'bg-gray-400'
                                : 'bg-emerald-500 animate-pulse'
                            }`}
                          />
                          <Show when={isRevoked()}>
                            <Tag type="danger" class="text-xs">已吊销</Tag>
                          </Show>
                          <Show when={isExpired()}>
                            <Tag type="warning" class="text-xs">已过期</Tag>
                          </Show>
                          <Show when={isExhausted()}>
                            <Tag type="secondary" class="text-xs">已满额</Tag>
                          </Show>
                          <Show when={isActive()}>
                            <Tag type="success" class="text-xs">生效中</Tag>
                          </Show>
                        </div>

                        <span class={`font-semibold text-xs truncate ${isRevoked() ? 'line-through text-[var(--text-muted,#9ca3af)]' : 'text-[var(--text-primary,#111827)]'}`}>
                          {inv().label || '员工席位邀请'}
                        </span>

                        <Show when={inv().department}>
                          <span class="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-hover,#f3f4f6)] text-[var(--text-secondary,#6b7280)] font-medium">
                            {inv().department}
                          </span>
                        </Show>

                        <span class="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[var(--primary-50,#eef2ff)] text-[var(--color-primary,#6366f1)] font-semibold">
                          {inv().seat_role || 'member'}
                        </span>
                      </div>

                      {/* 兑换指标与有效期 */}
                      <div class="flex items-center gap-4 text-xs text-[var(--text-secondary,#6b7280)] font-mono flex-wrap">
                        <div class="flex items-center gap-1">
                          <span>兑换次数:</span>
                          <span class="font-semibold text-[var(--text-primary,#111827)]">
                            {inv().used_count || 0}
                          </span>
                          <span>/</span>
                          <span>{inv().max_uses === -1 ? '不限次' : `${inv().max_uses || 1} 次`}</span>
                        </div>

                        <div class="flex items-center gap-1">
                          <span>截止时间:</span>
                          <span>{formatExpiry(inv().expires_at)}</span>
                        </div>
                      </div>
                    </div>

                    {/* 操作按钮区 */}
                    <div class="flex items-center gap-1.5 shrink-0">
                      <Show when={isActive()}>
                        <Tooltip content="复制该邀请专属加入链接">
                          <Button
                            variant="outline"
                            size="sm"
                            icon="i-carbon-copy"
                            onClick={() => props.onCopyLink(inv)}
                          >
                            复制
                          </Button>
                        </Tooltip>

                        <Tooltip content="吊销后此链接将立刻失效阻断">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon="i-carbon-stop-outline"
                            loading={revokingId() === inv().id}
                            onClick={() => handleRevoke(inv())}
                          >
                            吊销
                          </Button>
                        </Tooltip>
                      </Show>
                    </div>
                  </div>
                </div>
              )
            }}
          </For>
        </div>
      </Show>
    </div>
  )
}

export default InviteHistory
