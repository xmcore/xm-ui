import { createSignal, Show } from 'solid-js'
import { Button } from '../Button'
import { Input } from '../Input'
import { Select } from '../Select'
import { Checkbox } from '../Checkbox'
import { toast } from '../Toast'
import type { CreateInviteData } from './types'

export interface InviteFormProps {
  loading?: boolean
  tenantName?: string
  onSubmit: (data: CreateInviteData) => Promise<void>
  onCancel: () => void
}

/**
 * InviteForm — 通用企业邀请配置表单（零件）
 *
 * 100% 使用 @xmcore/ui 生态基础件（包括 Checkbox、Select、Input、Button 等），
 * 严格杜绝原生 HTML 表单标签。
 */
export function InviteForm(props: InviteFormProps) {
  const [label, setLabel] = createSignal('')
  const [department, setDepartment] = createSignal('')
  const [seatRole, setSeatRole] = createSignal('member')
  const [durationDays, setDurationDays] = createSignal('7')
  const [maxUses, setMaxUses] = createSignal('1')
  const [phoneRestricted, setPhoneRestricted] = createSignal(false)
  const [targetPhone, setTargetPhone] = createSignal('')
  const [submitting, setSubmitting] = createSignal(false)

  const roleOptions = [
    { label: '普通协作成员 (Member)', value: 'member' },
    { label: '团队主管 (Lead)', value: 'lead' },
    { label: '子管理员 (Sub Admin)', value: 'sub_admin' },
  ]

  const durationOptions = [
    { label: '24 小时内有效', value: '1' },
    { label: '7 天内有效 (推荐)', value: '7' },
    { label: '30 天内有效', value: '30' },
    { label: '永久有效 (团队大群拉人)', value: '-1' },
  ]

  const handleGenerate = async () => {
    if (phoneRestricted()) {
      const p = targetPhone().trim()
      if (!p || !/^1\d{10}$/.test(p)) {
        toast.error('请填写合法的 11 位受邀员工手机号')
        return
      }
    }

    setSubmitting(true)
    try {
      await props.onSubmit({
        label: label().trim(),
        department: department().trim(),
        seat_role: seatRole(),
        duration_days: Number(durationDays()),
        max_uses: Number(maxUses()) || 1,
        phone_restricted: phoneRestricted(),
        target_phone: targetPhone().trim(),
      })
      // 重置输入状态
      setLabel('')
      setDepartment('')
      setTargetPhone('')
      setPhoneRestricted(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div class="space-y-4 py-1">
      {/* 提示条 */}
      <div class="p-3 rounded-xl bg-[var(--primary-50,#f5f3ff)] border border-[var(--primary-100,#ede9fe)]">
        <p class="text-xs text-[var(--color-primary,#6366f1)] leading-relaxed m-0">
          生成专属企业加入链接，受邀员工注册或扫码即可自动归属至「{props.tenantName || '当前企业'}」，免去手工逐个分配席位。
        </p>
      </div>

      <div class="space-y-3.5">
        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1">
            <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
              邀请备注标签
            </label>
            <Input
              value={label()}
              onChange={(val) => setLabel(val)}
              placeholder="如：技术部春招、研发一组"
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
              预设所属部门
            </label>
            <Input
              value={department()}
              onChange={(val) => setDepartment(val)}
              placeholder="如：产品研发部、运营中心"
            />
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
            加入后赋予的组织角色
          </label>
          <Select
            value={seatRole()}
            onChange={(val) => setSeatRole(String(val))}
            options={roleOptions}
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="space-y-1">
            <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
              链接有效期
            </label>
            <Select
              value={durationDays()}
              onChange={(val) => setDurationDays(String(val))}
              options={durationOptions}
            />
          </div>

          <div class="space-y-1">
            <label class="text-xs font-semibold text-[var(--text-secondary,#6b7280)]">
              最大可用次数
            </label>
            <Input
              value={maxUses()}
              onChange={(val) => setMaxUses(val)}
              placeholder="1 (输入 -1 表示不限制)"
            />
          </div>
        </div>

        {/* 严格使用生态 Checkbox 零件 */}
        <div class="pt-2 border-t border-[var(--border,#e5e7eb)]">
          <Checkbox
            checked={phoneRestricted()}
            onChange={setPhoneRestricted}
            label="指定手机号防串号保护"
            description="开启后仅限指定手机号兑换激活，其他用户无法加入"
          />
        </div>

        <Show when={phoneRestricted()}>
          <div class="space-y-1 pl-6">
            <label class="text-xs font-medium text-[var(--text-secondary,#6b7280)]">
              受邀员工手机号
            </label>
            <Input
              value={targetPhone()}
              onChange={(val) => setTargetPhone(val)}
              placeholder="输入员工 11 位手机号"
            />
          </div>
        </Show>
      </div>

      <div class="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border,#e5e7eb)]">
        <Button variant="ghost" onClick={props.onCancel}>
          取消
        </Button>
        <Button
          variant="primary"
          icon="i-carbon-link"
          loading={submitting() || props.loading}
          onClick={handleGenerate}
        >
          立即生成邀请
        </Button>
      </div>
    </div>
  )
}

export default InviteForm
