import { Show } from 'solid-js'
import { Button } from './Button'
import { Image } from './Image'
import { Tag } from './Tag'

export interface BlurUnlockCardProps {
  /** 预览图或高清图 URL（未解锁时自动叠加高糊与遮罩） */
  imageUrl?: string
  /** 悬念标题，如“猜猜谁被夹门缝里了？” */
  title: string
  /** 副标题/悬念提示文案 */
  subtitle?: string
  /** 解锁价格（单位：元，如 1.99） */
  priceYuan?: number
  /** 是否已解锁 */
  unlocked?: boolean
  /** 正在发起支付/解锁中 */
  loading?: boolean
  /** 已有多少位好友解锁 */
  unlockCount?: number
  /** 高斯模糊强度（像素，默认 18） */
  blurRadius?: number
  /** 解锁按钮文案（默认 立即付费解锁） */
  unlockText?: string
  /** 点击解锁回调 */
  onUnlock?: () => void
  /** 额外样式类 */
  class?: string
}

/**
 * BlurUnlockCard — 社交裂变高糊悬念解锁卡片
 * 用于朋友圈/群聊分享落地页的付费或积分好奇解锁场景，100% 绑定 var(--brand) 令牌。
 */
export function BlurUnlockCard(props: BlurUnlockCardProps) {
  const isUnlocked = () => Boolean(props.unlocked)
  const blurPx = () => (isUnlocked() ? 0 : (props.blurRadius ?? 18))
  const priceLabel = () => {
    const p = props.priceYuan
    return typeof p === 'number' && p > 0 ? `¥${p.toFixed(2)}` : '免费查看'
  }

  return (
    <div
      class={[
        'w-full max-w-sm rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm transition-shadow hover:shadow-md',
        props.class,
      ]}
    >
      <div class="relative aspect-square w-full bg-gray-100 overflow-hidden">
        <Show
          when={props.imageUrl}
          fallback={
            <div class="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400">
              <span class="i-carbon-image text-3xl" />
              <span class="text-xs">暂无预览画面</span>
            </div>
          }
        >
          <div
            class="w-full h-full transition-all duration-500"
            style={{
              filter: blurPx() > 0 ? `blur(${blurPx()}px) scale(1.08)` : 'none',
            }}
          >
            <Image src={props.imageUrl!} fit="cover" class="w-full h-full" />
          </div>
        </Show>

        <Show when={!isUnlocked()}>
          <div class="absolute inset-0 bg-[rgba(0,0,0,0.35)] flex flex-col items-center justify-center p-5 text-center gap-3">
            <div class="w-12 h-12 rounded-full bg-[rgba(255,255,255,0.9)] text-[var(--brand)] flex items-center justify-center shadow-sm">
              <span class="i-carbon-locked text-xl" />
            </div>
            <div class="text-white text-sm font-semibold leading-snug drop-shadow-sm">
              {props.title}
            </div>
            <Show when={props.subtitle}>
              <div class="text-[rgba(255,255,255,0.85)] text-xs leading-relaxed max-w-[220px]">
                {props.subtitle}
              </div>
            </Show>
            <Button
              size="sm"
              variant="primary"
              loading={props.loading}
              onClick={() => props.onUnlock?.()}
            >
              <span class="i-carbon-view mr-1" />
              {props.unlockText || `${priceLabel()} 解锁高清图`}
            </Button>
          </div>
        </Show>

        <Show when={isUnlocked()}>
          <div class="absolute top-3 right-3">
            <Tag type="brand" size="sm">
              <span class="i-carbon-unlocked mr-1" />
              已解锁
            </Tag>
          </div>
        </Show>
      </div>

      <div class="px-4 py-3 flex items-center justify-between gap-2 border-t border-gray-100 bg-white">
        <div class="min-w-0">
          <div class="text-xs font-medium text-gray-800 truncate">{props.title}</div>
          <div class="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
            <span class="i-carbon-user-multiple" />
            <span>已有 {props.unlockCount ?? 0} 位好友围观解锁</span>
          </div>
        </div>
        <Show when={!isUnlocked()}>
          <span class="text-xs font-semibold text-[var(--brand)] shrink-0">
            {priceLabel()}
          </span>
        </Show>
      </div>
    </div>
  )
}
