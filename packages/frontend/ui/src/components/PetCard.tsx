import { Show, type JSX } from '../utils/solidCompat';
/**
 * PetCard — 桌宠展示卡片组件
 * 
 * 适用于：
 * 1. xm-desktop-pet 产品主页的桌宠卡片网格
 * 2. xm-remote 宿主应用右键菜单等小空间卡片列表（通过 iframe 动态装配桌宠）
 */

export interface PetCardProps {
  id: string
  label: string
  desc: string
  unlocked: boolean
  available?: boolean
  /** 尺寸分级，适应不同宿主环境。右键菜单等紧凑空间推荐使用 'mini' 或 'small' */
  size?: 'normal' | 'small' | 'mini'
  /** 外部可注入 class 类名 */
  class?: string
  /** 外部可注入 style 样式 */
  style?: any
  /** 点击卡片回调 */
  onClick?: (e: MouseEvent) => void
  /** 鼠标按下回调（支持拖拽处理等） */
  onMouseDown?: (e: MouseEvent) => void
  /** 指针按下回调 */
  onPointerDown?: (e: PointerEvent | MouseEvent) => void
  /** 右键回调 */
  onContextMenu?: (e: MouseEvent) => void
  /** 桌宠具体渲染内容插槽（如具体的 LiveSnakeButton 或 宿主 iframe 等） */
  children?: JSX.Element
  /** 传递 element 的 ref 回调 */
  ref?: (el: HTMLDivElement) => void
}

export function PetCard(props: PetCardProps) {
  const size = () => props.size || 'normal'
  const isAvailable = () => props.available !== false

  // 尺寸常量映射
  const config = {
    normal: {
      borderRadius: '20px',
      displayHeight: '130px',
      titleSize: '14px',
      descSize: '11px',
      padding: '12px 10px',
      lockBgSize: '36px',
      lockSvgSize: 18,
      lockTextSize: '11px',
      lockTextPadding: '3px 8px',
      lockGap: '8px'
    },
    small: {
      borderRadius: '16px',
      displayHeight: '100px',
      titleSize: '12px',
      descSize: '10px',
      padding: '8px 6px',
      lockBgSize: '28px',
      lockSvgSize: 14,
      lockTextSize: '10px',
      lockTextPadding: '2px 6px',
      lockGap: '4px'
    },
    mini: {
      borderRadius: '12px',
      displayHeight: '75px',
      titleSize: '11px',
      descSize: '9px',
      padding: '6px 4px',
      lockBgSize: '24px',
      lockSvgSize: 12,
      lockTextSize: '9px',
      lockTextPadding: '1px 4px',
      lockGap: '2px'
    }
  }

  const currentConfig = () => config[size()]

  return (
    <div
      ref={props.ref}
      data-tauri-drag-region="false"
      onClick={props.onClick}
      onMouseDown={(e) => {
        if (!props.unlocked || !isAvailable()) return
        props.onMouseDown?.(e)
      }}
      onPointerDown={(e) => {
        if (!props.unlocked || !isAvailable()) return
        props.onPointerDown?.(e)
      }}
      onContextMenu={props.onContextMenu}
      class={`no-drag relative flex flex-col bg-white border border-transparent select-none overflow-hidden transition-all duration-250 ease-out
        ${!isAvailable() ? 'cursor-not-allowed opacity-45' : props.unlocked ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}
        ${props.class ?? ''}`}
      style={{
        'border-radius': currentConfig().borderRadius,
        'box-shadow': '0 4px 12px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)',
        'touch-action': 'none',
        '-webkit-app-region': 'no-drag',
        ...props.style
      }}
      onMouseEnter={(e) => {
        if (isAvailable()) {
          e.currentTarget.style.border = '2px solid var(--brand, #2f7ef6)'
          e.currentTarget.style.transform = 'translateY(-2px)'
          e.currentTarget.style.boxShadow = '0 8px 24px var(--brand-20, rgba(var(--brand-rgb, 47, 126, 246), 0.2)), 0 0 0 1px var(--brand-10, rgba(var(--brand-rgb, 47, 126, 246), 0.15))'
        }
      }}
      onMouseLeave={(e) => {
        if (isAvailable()) {
          e.currentTarget.style.border = '2px solid transparent'
          e.currentTarget.style.transform = 'none'
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.02)'
        }
      }}
    >
      {/* 未解锁毛玻璃遮罩 */}
      <Show when={!props.unlocked}>
        <div
          class="xm-pet-mask absolute inset-0 bg-[rgba(255,255,255,0.65)] backdrop-blur-[5px] flex flex-col z-20 pointer-events-none transition-all duration-300"
          style={{
            position: 'absolute',
            'z-index': '20'
          }}
        >
          {/* 上半部：锁标与操作引导 */}
          <div
            style={{
              height: currentConfig().displayHeight,
              display: 'flex',
              'flex-direction': 'column',
              'align-items': 'center',
              'justify-content': 'center',
              gap: currentConfig().lockGap
            }}
          >
            <div
              style={{
                width: currentConfig().lockBgSize,
                height: currentConfig().lockBgSize,
                'border-radius': '50%',
                background: 'linear-gradient(135deg, var(--brand, #2f7ef6), var(--brand-muted, var(--brand, #1f71e8)))',
                display: 'flex',
                'align-items': 'center',
                'justify-content': 'center',
                color: '#fff',
                'box-shadow': '0 4px 12px var(--brand-30, rgba(var(--brand-rgb, 47, 126, 246), 0.3))'
              }}
            >
              <svg
                width={currentConfig().lockSvgSize}
                height={currentConfig().lockSvgSize}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            
            <Show when={size() !== 'mini'}>
              <span
                style={{
                  'font-size': currentConfig().lockTextSize,
                  'font-weight': 'bold',
                  color: 'var(--brand, #2f7ef6)',
                  background: 'rgba(255, 255, 255, 0.9)',
                  padding: currentConfig().lockTextPadding,
                  'border-radius': '10px',
                  'box-shadow': '0 2px 6px rgba(0,0,0,0.05)'
                }}
              >
                立即解锁
              </span>
            </Show>
          </div>

          {/* 下半部：说明文案 (隐藏占位) */}
          <div
            style={{
              padding: currentConfig().padding,
              background: 'transparent',
              'margin-top': 'auto',
              'text-align': 'center'
            }}
          >
            <span
              style={{
                'font-size': currentConfig().titleSize,
                'font-weight': 700,
                color: '#1e293b',
                display: 'block',
                'letter-spacing': '0.5px'
              }}
            >
              {props.label}
            </span>
            <span
              style={{
                'font-size': currentConfig().descSize,
                color: '#64748b',
                display: 'block',
                'margin-top': '4px',
                'white-space': 'nowrap',
                overflow: 'hidden',
                'text-overflow': 'ellipsis'
              }}
            >
              {props.desc}
            </span>
          </div>
        </div>
      </Show>

      {/* 卡片主体高度占位器：撑起卡片标准物理高度 */}
      <div
        style={{
          height: currentConfig().displayHeight,
          width: '100%',
          'pointer-events': 'none',
          visibility: 'hidden'
        }}
      />

      {/* 桌宠全卡片自由漫步插槽：铺满整张卡片，允许宠物穿梭活动至底部文字上方 */}
      <div
        class="xm-pet-card-stage"
        style={{
          position: 'absolute',
          inset: '0',
          width: '100%',
          height: '100%',
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'center',
          'pointer-events': 'none',
          'z-index': 5,
          overflow: 'hidden'
        }}
      >
        {props.children}
      </div>

      {/* 卡片底部：标题与描述区（桌宠可活动漫步于文字层上下方） */}
      <div
        style={{
          padding: currentConfig().padding,
          background: 'rgba(255, 255, 255, 0.45)',
          'border-top': '1px solid rgba(241, 245, 249, 0.6)',
          'margin-top': 'auto',
          'text-align': 'center',
          position: 'relative',
          'z-index': 2,
          'pointer-events': 'none',
          visibility: !props.unlocked ? 'hidden' : 'visible'
        }}
      >
        <span
          style={{
            'font-size': currentConfig().titleSize,
            'font-weight': 700,
            color: '#1e293b',
            display: 'block',
            'letter-spacing': '0.5px'
          }}
        >
          {props.label}
        </span>
        <span
          style={{
            'font-size': currentConfig().descSize,
            color: '#64748b',
            display: 'block',
            'margin-top': '4px',
            'white-space': 'nowrap',
            overflow: 'hidden',
            'text-overflow': 'ellipsis'
          }}
        >
          {isAvailable() ? props.desc : '敬请期待'}
        </span>
      </div>
    </div>
  )
}
