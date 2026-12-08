import { Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Tag } from './Tag';
import { Button } from './Button';
export interface AppCardProps {
  /** 应用的唯一标识 */
  appKey: string
  /** 应用名称 */
  name: string
  /** 描述文字 */
  description?: string
  /** Logo 图片 URL */
  logoUrl?: string | null
  /** 应用类别（如 utility 等） */
  category?: string
  /** 标签颜色类型 */
  tagType?: 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'ghost'
  /** 点击卡片的回调 */
  onClick?: () => void
  /** 右下角额外行为（如：下载按钮） */
  actionContext?: any
}

/**
 * 通用应用展示卡片（App Store 风格）
 */
export function AppCard(props: AppCardProps) {
  return (
    <Card 
      hoverable 
      onClick={props.onClick} 
      class="group transition-all duration-500 hover:-translate-y-2 cursor-pointer overflow-hidden border border-[var(--border-subtle)] bg-[rgba(255,255,255,0.4)] backdrop-blur-3xl hover:bg-[rgba(255,255,255,0.6)] :bg-[rgba(0,0,0,0.5)] shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:border-[rgba(255,255,255,0.4)] :border-[rgba(255,255,255,0.2)]"
      bodyStyle={{ padding: '20px' }}
    >
      <div class="flex flex-col h-full gap-4">
        {/* 上部分：Logo & Name & Tag */}
        <div class="flex gap-4">
          {/* Logo 区域 */}
          <div class="w-14 h-14 shrink-0 flex items-center justify-center overflow-hidden">
            <Show 
              when={props.logoUrl} 
              fallback={<span class="i-carbon-apps text-2xl text-[var(--brand)] opacity-60" />}
            >
              <img src={props.logoUrl!} alt={props.name} class="w-full h-full object-contain drop-shadow-sm" />
            </Show>
          </div>
          
          {/* 标题 & 类别 */}
          <div class="flex flex-col justify-center flex-1 min-w-0">
            <h3 class="text-base font-600 truncate text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors">
              {props.name}
            </h3>
            <Show when={props.category}>
              <div class="mt-1">
                <Tag size="sm" type={props.tagType || 'ghost'} class="text-[10px] tracking-wider font-600">
                  {props.category}
                </Tag>
              </div>
            </Show>
          </div>
        </div>

        {/* 描述区域 */}
        <div class="flex-1">
          <p class="text-xs leading-relaxed text-[var(--text-muted)] line-clamp-2 min-h-[36px]">
            {props.description || '暂无详细描述'}
          </p>
        </div>

        {/* 底部操作区（如按钮、状态） */}
        <Show when={props.actionContext}>
          <div class="pt-2 mt-auto border-t border-[var(--border-subtle)] flex items-center justify-between">
            {props.actionContext}
          </div>
        </Show>
      </div>
    </Card>
  )
}
