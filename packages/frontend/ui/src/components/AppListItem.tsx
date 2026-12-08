import { Show, JSX } from '../utils/solidCompat';
import { Tag } from './Tag';
import { Button } from './Button';
export interface AppListItemProps {
  /** 应用标题 */
  name: string
  /** 应用描述 */
  description?: string
  /** Logo 链接 */
  logoUrl?: string | null
  /** 应用所属类别名称（外显用） */
  category?: string
  /** 平台类型（如 tauri, web 等） */
  appType?: string
  /** 最新版本号 */
  latestVersion?: string | null
  /** 展示用的热度/下载量 */
  downloads?: number | string
  
  /** 处于高亮状态（搜索命中等） */
  isHighlight?: boolean
  /** 淡化状态（未命中搜索等） */
  isDimmed?: boolean
  
  /** 卡片点击事件 */
  onClick?: (e: MouseEvent) => void
  /** 右侧主要操作按钮区域插槽 */
  actionContext?: JSX.Element
}

/**
 * 列表形式的应用单元行组件，提取自应用商店以实现全局复用。
 */
export function AppListItem(props: AppListItemProps) {
  return (
    <div 
      onClick={props.onClick}
      class={`w-full flex flex-col md:flex-row md:items-center py-2.5 px-2.5 sm:py-3 sm:px-3 md:py-4 md:px-5 bg-[rgba(255,255,255,0.5)] hover:bg-[rgba(0,0,0,0.05)] :bg-[rgba(255,255,255,0.05)] border-b border-[rgba(0,0,0,0.05)] last:border-b-0 cursor-pointer transition-all duration-300 group ${props.isHighlight ? 'ring-2 ring-[var(--brand)] z-50 relative bg-white shadow-[0_0_30px_rgba(0,193,96,0.3)]' : ''} ${props.isDimmed ? 'opacity-20 grayscale blur-[1px]' : ''}`}
    >
      {/* 桌面端/通用：左侧 Logo 与 标题内容区 */}
      <div class="flex items-start md:items-center gap-2.5 sm:gap-3 md:gap-4 flex-1 min-w-0">
        <div class="shrink-0 flex items-center justify-center overflow-hidden bg-gradient-to-br from-[rgba(0,0,0,0.05)] to-transparent rounded-md sm:rounded-lg md:rounded-xl border border-[rgba(0,0,0,0.05)] shadow-inner w-9 h-9 sm:w-10 sm:h-10 md:w-12 md:h-12 group-hover:scale-105 transition-transform duration-300">
          <Show 
            when={props.logoUrl} 
            fallback={<span class="i-carbon-apps text-[60%] md:text-2xl text-[var(--brand)] opacity-60" />}
          >
            <img src={props.logoUrl!} alt={props.name} class="w-full h-full object-contain p-1 drop-shadow-md" draggable={false} />
          </Show>
        </div>
        
        <div class="flex flex-col min-w-0 flex-1">
          <div class="flex items-center justify-between md:justify-start gap-1 md:gap-3 min-w-0 pr-1">
            <div class="flex items-center flex-wrap gap-1.5 min-w-0">
              <h3 class="text-sm sm:text-[15px] md:text-lg font-800 md:font-900 tracking-tight truncate text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors inline-block min-w-0">
                {props.name}
              </h3>
              <div class="flex items-center gap-1">
                <Show when={props.category}>
                  <Tag size="sm" type="ghost" class="text-[9px] md:text-xs font-600 shrink-0 px-1 md:px-1.5 h-[16px] md:h-6 leading-none flex items-center scale-90 md:scale-100 origin-left">
                    {props.category}
                  </Tag>
                </Show>
                <Show when={props.appType}>
                  <Tag size="sm" type={props.appType === 'web' ? 'info' : 'success'} class="text-[9px] md:text-xs font-800 shrink-0 px-1.5 h-[16px] md:h-6 rounded-full flex items-center shadow-sm scale-90 md:scale-100 origin-left uppercase">
                    {props.appType!}
                  </Tag>
                </Show>
              </div>
            </div>
          </div>
          
          {/* 桌面端描述 - 普通排列 */}
          <p class="hidden md:block text-[var(--text-secondary)] text-sm line-clamp-1 font-500 mt-1 max-w-2xl">
            {props.description || '暂无详细描述'}
          </p>
        </div>
      </div>
      
      {/* 移动端专用的中间描述行 */}
      <Show when={props.description}>
        <p class="md:hidden text-[var(--text-secondary)] text-[11px] leading-snug line-clamp-2 font-500 mt-2 mb-1 pl-[44px] sm:pl-[52px]">
          {props.description}
        </p>
      </Show>

      {/* 右侧/移动端底部：指标与操作区 */}
      <div class="flex items-center justify-between md:justify-end gap-2 sm:gap-3 md:gap-4 mt-1.5 sm:mt-2 md:mt-0 pl-[44px] sm:pl-[52px] md:pl-0">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1 text-[11px] md:text-sm font-mono font-700 text-[var(--brand)]">
             <span class="i-carbon-repo-source-code opacity-70" />
             <span>{props.latestVersion || '未发布'}</span>
          </div>
          
          <Show when={props.downloads !== undefined}>
            <div class="flex items-center gap-1 text-[11px] md:text-sm font-mono font-600 text-[var(--text-muted)] md:text-[var(--text-primary)]">
               <span class="i-carbon-download opacity-70" />
               <span>{props.downloads}</span>
            </div>
          </Show>
        </div>
        
        <Show when={props.actionContext}>
          <div class="scale-95 md:scale-100 origin-right">
            {props.actionContext}
          </div>
        </Show>
      </div>
    </div>
  )
}
