import { createSignal, Show } from 'solid-js'
import { Dialog } from '../Dialog'
import { Button } from '../Button'
import { Input } from '../Input'
import { Tag } from '../Tag'
import { toast } from '../Toast'
import { InviteForm } from './InviteForm'
import { InviteHistory } from './InviteHistory'
import type { CreateInviteData, EnterpriseInvitationItem, EnterpriseInviteModalProps } from './types'
import { writeSystemClipboardText } from '@xmcore/utils'

export * from './types'

/**
 * EnterpriseInviteModal — 全生态标准企业邀请与席位中枢弹窗（公共座舱零件）
 *
 * 遵循造汽车思想：
 * 1. 100% 采用 @xmcore/ui 生态基础组件（Dialog, Button, Input, Select, Checkbox, Tag 等），杜绝原生散装标签；
 * 2. 统一支持：发起邀请配置、防超卖准入、历史记录查询、实时状态灯、一键复制链接、主动吊销失效；
 * 3. 沉淀至 @xmcore/ui 公共包，供 xmcore-user、某内部产品 及全生态所有产品开箱即用。
 */
export function EnterpriseInviteModal(props: EnterpriseInviteModalProps) {
  const [activeTab, setActiveTab] = createSignal<'create' | 'history' | 'created'>('create')
  const [recentlyCreatedInv, setRecentlyCreatedInv] = createSignal<EnterpriseInvitationItem | null>(null)

  const buildUrl = (token: string) => {
    if (props.buildInviteUrl) {
      return props.buildInviteUrl(token)
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://xmcore.top'
    return `${origin}/xmcore-user/join?token=${token}`
  }

  const handleCreateSubmit = async (data: CreateInviteData) => {
    if (!props.onCreateInvite) {
      toast.warning('当前环境未注入邀请创建处理器')
      return
    }

    try {
      const result = await props.onCreateInvite(data)
      if (result) {
        setRecentlyCreatedInv(result)
        setActiveTab('created')
      } else {
        setActiveTab('history')
      }
      toast.success('企业专属邀请生成成功')
      props.onRefresh?.()
    } catch (e: any) {
      toast.error(e?.message || '生成邀请失败，请重试')
    }
  }

  const handleCopy = async (token: string) => {
    const url = buildUrl(token)
    try {
    await writeSystemClipboardText(url).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      toast.success('企业专属邀请链接已复制到剪贴板')
    } catch {
      toast.error('复制失败，请手动选中文本复制')
    }
  }

  const handleClose = () => {
    setActiveTab('create')
    setRecentlyCreatedInv(null)
    props.onClose()
  }

  return (
    <Dialog
      open={props.open}
      onClose={handleClose}
      title="企业成员邀请中枢"
      size="lg"
    >
      <div class="space-y-4">
        {/* 顶部租户标识与 Tab 切换导航 */}
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--border,#e5e7eb)]">
          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold text-[var(--text-primary,#111827)]">
              {props.tenantName || '企业专属租户'}
            </span>
            <Tag type="primary" class="text-xs font-mono">
              席位外联
            </Tag>
          </div>

          <div class="flex items-center p-1 rounded-xl bg-[var(--bg-subtle,#f3f4f6)] text-xs font-medium">
            <button
              type="button"
              class={`px-3 py-1.5 rounded-lg transition-all cursor-pointer border-0 ${
                activeTab() === 'create' || activeTab() === 'created'
                  ? 'bg-[var(--bg-card,#ffffff)] text-[var(--color-primary,#6366f1)] shadow-xs font-semibold'
                  : 'bg-transparent text-[var(--text-secondary,#6b7280)] hover:text-[var(--text-primary,#111827)]'
              }`}
              onClick={() => setActiveTab('create')}
            >
              生成新邀请
            </button>
            <button
              type="button"
              class={`px-3 py-1.5 rounded-lg transition-all cursor-pointer border-0 flex items-center gap-1.5 ${
                activeTab() === 'history'
                  ? 'bg-[var(--bg-card,#ffffff)] text-[var(--color-primary,#6366f1)] shadow-xs font-semibold'
                  : 'bg-transparent text-[var(--text-secondary,#6b7280)] hover:text-[var(--text-primary,#111827)]'
              }`}
              onClick={() => setActiveTab('history')}
            >
              <span>邀请历史记录</span>
              <Show when={props.invitations && props.invitations.length > 0}>
                <span class="px-1.5 py-0.2 rounded-full text-[10px] bg-[var(--primary-100,#e0e7ff)] text-[var(--color-primary,#6366f1)] font-mono">
                  {props.invitations?.length}
                </span>
              </Show>
            </button>
          </div>
        </div>

        {/* Tab 1: 刚刚生成完成的成功卡片 */}
        <Show when={activeTab() === 'created' && recentlyCreatedInv()}>
          {(inv) => (
            <div class="space-y-4 py-2">
              <div class="p-4 rounded-xl bg-[var(--primary-50,#f5f3ff)] border border-[var(--primary-200,#ddd6fe)] space-y-2">
                <div class="flex items-center gap-2">
                  <span class="i-carbon-checkmark-filled text-[var(--color-primary,#6366f1)] text-lg" />
                  <span class="font-medium text-sm text-[var(--text-primary,#111827)]">
                    专属邀请链接已生成成功
                  </span>
                </div>
                <p class="text-xs text-[var(--text-secondary,#6b7280)] leading-relaxed m-0">
                  受邀员工通过该链接注册或扫码即可直接绑定至本企业，并在后台自动分配席位配额。
                </p>
              </div>

              <div class="space-y-1.5">
                <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
                  专属加入链接
                </label>
                <div class="flex gap-2">
                  <div class="flex-1">
                    <Input value={buildUrl(inv().invite_token)} readonly />
                  </div>
                  <Button
                    variant="primary"
                    icon="i-carbon-copy"
                    onClick={() => handleCopy(inv().invite_token)}
                  >
                    复制链接
                  </Button>
                </div>
              </div>

              <div class="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border,#e5e7eb)]">
                <Button variant="outline" onClick={() => setActiveTab('create')}>
                  继续生成
                </Button>
                <Button variant="ghost" onClick={() => setActiveTab('history')}>
                  查看历史记录
                </Button>
                <Button variant="primary" onClick={handleClose}>
                  完成
                </Button>
              </div>
            </div>
          )}
        </Show>

        {/* Tab 2: 生成新邀请表单 */}
        <Show when={activeTab() === 'create'}>
          <InviteForm
            tenantName={props.tenantName}
            loading={props.loading}
            onSubmit={handleCreateSubmit}
            onCancel={handleClose}
          />
        </Show>

        {/* Tab 3: 邀请历史记录与吊销管理 */}
        <Show when={activeTab() === 'history'}>
          <InviteHistory
            invitations={props.invitations || []}
            loading={props.loading}
            onRevoke={async (id) => {
              if (props.onRevokeInvite) {
                await props.onRevokeInvite(id)
                props.onRefresh?.()
              }
            }}
            onCopyLink={(inv) => handleCopy(inv.invite_token)}
          />
        </Show>
      </div>
    </Dialog>
  )
}

export default EnterpriseInviteModal
