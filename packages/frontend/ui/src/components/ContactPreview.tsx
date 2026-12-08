import { createMemo, For, JSX, Show } from '../utils/solidCompat';
import { Button } from './Button';
/**
 * ContactPreview — 联系方式预览组件
 * 
 * 用于展示脱敏、模糊处理的联系方式（预览态），通过模糊效果和高级感设计吸引用户付费解锁。
 * 支持传入假数据或真实脱敏数据。
 */

export interface ContactPreviewItem {
  type: 'phone' | 'email' | 'link' | 'text'
  label: string
  value: string
  /** 是否已手动脱敏 */
  masked?: boolean
}

export interface ContactPreviewProps {
  title?: string
  subtitle?: string
  /** 预览列表 */
  items?: ContactPreviewItem[]
  /** 是否锁定（显示模糊遮罩） */
  locked?: boolean
  /** 点击解锁/升级的回调 */
  onUnlock?: () => void
  /** 按钮文字 */
  unlockText?: string
  class?: string
}

export function ContactPreview(props: ContactPreviewProps) {
  const isLocked = createMemo(() => props.locked ?? true);

  const maskValue = (value: string, type: ContactPreviewItem['type']) => {
    if (type === 'phone') {
      if (value.length >= 11) {
        return value.slice(0, 3) + '****' + value.slice(-4)
      }
      return value.slice(0, 2) + '***' + value.slice(-2)
    }
    if (type === 'email') {
      const [user, domain] = value.split('@')
      if (user && domain) {
        return user[0] + '***' + user[user.length - 1] + '@' + domain
      }
    }
    return '******'
  }

  // 默认占位假数据（当 locked 为 true 且未传 items 时显示）
  const defaultItems: ContactPreviewItem[] = [
    { type: 'phone', label: '负责人电话', value: '13800000000' },
    { type: 'phone', label: '固定电话', value: '010-12345678' },
    { type: 'email', label: '企业邮箱', value: 'contact@enterprise.com' },
  ]

  const displayItems = () => {
    if (props.items && props.items.length > 0) return props.items
    return defaultItems
  }

  return (
    <div class={`relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm transition-all ${props.class || ''}`}>
      {/* 头部标题 */}
      <div class="px-6 pt-6 mb-4 relative z-10">
        <h3 class="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
          {props.title || '联系方式预览'}
        </h3>
        <Show when={isLocked()}>
          <p class="text-xs text-[var(--text-tertiary)] font-medium">
            {props.subtitle || '锁定状态下仅展示部分脱敏信息，升级后可查看完整详情'}
          </p>
        </Show>
      </div>

      {/* 联系方式列表 */}
      <div class="flex flex-col gap-1 relative z-10 px-2 pb-2">
        <For keyed={false} each={displayItems()}>
          {(item) => (
            <div class="flex items-center gap-4 px-4 py-3 rounded-xl transition-colors hover:bg-[var(--brand-10)] group">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-10)] border border-[var(--border-subtle)] text-xl transition-all group-hover:scale-105">
                <span class={
                  item().type === 'phone' ? 'i-carbon-phone text-blue-600' : 
                  item().type === 'email' ? 'i-carbon-email text-emerald-600' : 'i-carbon-link text-indigo-600'
                } />
              </div>
              <div class="flex flex-col gap-0.5">
                <span class="text-[10px] font-bold text-[var(--text-tertiary)] uppercase tracking-wider">
                  {item().label}
                </span>
                <span class={`text-sm font-semibold font-mono tracking-wider transition-all ${
                  isLocked() ? 'blur-[4px] opacity-40 select-none' : 'text-[var(--text-primary)]'
                }`}>
                  {isLocked() && !item().masked ? maskValue(item().value, item().type) : item().value}
                </span>
              </div>
            </div>
          )}
        </For>
      </div>

      {/* 锁定态遮罩与 CTA */}
      <Show when={isLocked()}>
        <div class="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[rgba(255,255,255,0.85)]">
           <div class="flex flex-col items-center gap-4 text-center p-6 animate-fade-in">
              <div class="relative">
                <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-10)] border border-[var(--border-subtle)] text-xl text-[var(--product-brand,var(--brand,#1296DB))] shadow-sm">
                  <span class="i-carbon-locked" />
                </div>
              </div>
              
              <div class="flex flex-col gap-1">
                <span class="text-base font-bold text-[var(--text-primary)] tracking-tight">升级订阅解锁联系方式</span>
                <span class="text-xs text-[var(--text-secondary)] max-w-[240px] leading-relaxed">
                  该企业包含 <span class="text-[var(--text-primary)] font-bold">5+ 条</span> 深度联系信息，升级专业版立即获取完整号码与邮箱。
                </span>
              </div>
              
              <Button 
                variant="primary" 
                size="md" 
                class="mt-1 font-bold tracking-wider hover:scale-105 active:scale-95 transition-all"
                onClick={() => props.onUnlock?.()}
              >
                {props.unlockText || '立即一键解锁'}
              </Button>
           </div>
        </div>
      </Show>
    </div>
  )
}
