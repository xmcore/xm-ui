/**
 * EnterpriseInviteModal 通用企业邀请领域模型契约
 * 沉淀为 @xmcore/ui 核心标准零件，支持全生态多产品（xmcore-user, 某内部产品 等）无缝复用
 */

export interface EnterpriseInvitationItem {
  id: string
  tenant_id?: string
  app_key?: string
  invite_token: string
  label?: string
  department?: string
  seat_role?: string
  created_by?: string
  max_uses?: number
  used_count?: number
  expires_at: string
  is_revoked?: boolean
  created_at?: string
  updated_at?: string
}

export interface CreateInviteData {
  label?: string
  department?: string
  seat_role?: string
  max_uses?: number
  duration_days?: number
  phone_restricted?: boolean
  target_phone?: string
}

export interface EnterpriseInviteModalProps {
  open: boolean
  onClose: () => void
  tenantId?: string
  tenantName?: string
  invitations?: EnterpriseInvitationItem[]
  loading?: boolean
  onCreateInvite?: (data: CreateInviteData) => Promise<EnterpriseInvitationItem | void>
  onRevokeInvite?: (invitationId: string) => Promise<void>
  onRefresh?: () => void
  buildInviteUrl?: (token: string) => string
}
