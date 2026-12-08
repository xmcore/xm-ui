import { Component } from 'solid-js'

export interface PokerCardProps {
  rank?: string // '2'-'9', 'T', 'J', 'Q', 'K', 'A'
  suit?: 's' | 'h' | 'c' | 'd' // s=Spade, h=Heart, c=Club, d=Diamond
  size?: 'xs' | 'sm' | 'md' | 'lg'
  faceDown?: boolean
  selected?: boolean
  class?: string
  onClick?: () => void
}

export const PokerCard: Component<PokerCardProps> = (props) => {
  const sizeConfig = () => {
    switch (props.size) {
      case 'xs':
        return {
          box: 'w-7 h-10 rounded p-0.5',
          corner: 'text-[8px]',
          cornerTop: 'top-[2px] left-[2px] right-[2px]',
          cornerBottom: 'hidden',
          center: 'text-xs mt-1.5',
        }
      case 'sm':
        return {
          box: 'w-9 h-[52px] rounded-md p-0.5',
          corner: 'text-[9px]',
          cornerTop: 'top-[2px] left-[3px] right-[3px]',
          cornerBottom: 'bottom-[2px] left-[3px] right-[3px]',
          center: 'text-sm',
        }
      case 'lg':
        return {
          box: 'w-16 h-[90px] rounded-xl p-1.5',
          corner: 'text-sm',
          cornerTop: 'top-[4px] left-[6px] right-[6px]',
          cornerBottom: 'bottom-[4px] left-[6px] right-[6px]',
          center: 'text-2xl',
        }
      case 'md':
      default:
        return {
          box: 'w-12 h-[68px] rounded-lg p-1',
          corner: 'text-[11px]',
          cornerTop: 'top-[3px] left-[4px] right-[4px]',
          cornerBottom: 'bottom-[3px] left-[4px] right-[4px]',
          center: 'text-lg',
        }
    }
  }

  // 四色牌标准规范: 黑桃=黑, 红桃=红, 草花=绿, 方片=蓝
  const suitColorClass = () => {
    switch (props.suit) {
      case 's':
        return 'text-slate-900 border-slate-300'
      case 'h':
        return 'text-rose-600 border-rose-300'
      case 'c':
        return 'text-emerald-600 border-emerald-300'
      case 'd':
        return 'text-blue-600 border-blue-300'
      default:
        return 'text-slate-800 border-slate-200'
    }
  }

  const renderSuitIcon = () => {
    switch (props.suit) {
      case 's':
        return '♠'
      case 'h':
        return '♥'
      case 'c':
        return '♣'
      case 'd':
        return '♦'
      default:
        return '?'
    }
  }

  return (
    <div
      onClick={props.onClick}
      class={[
        'relative box-border overflow-hidden shrink-0 select-none flex items-center justify-center border font-bold transition-all duration-150',
        sizeConfig().box,
        props.faceDown
          ? 'shadow-inner'
          : 'bg-white shadow-sm',
        !props.faceDown && suitColorClass(),
        props.selected ? 'ring-2 ring-[var(--brand)] -translate-y-1 shadow-md' : '',
        props.class || '',
      ].filter(Boolean).join(' ')}
      style={
        props.faceDown
          ? {
              background: 'linear-gradient(135deg, var(--brand) 0%, color-mix(in srgb, var(--brand) 72%, #0f172a) 100%)',
              'border-color': 'rgba(var(--brand-rgb), 0.65)',
            }
          : undefined
      }
    >
      {props.faceDown ? (
        <div class="w-full h-full rounded flex items-center justify-center border border-[rgba(255,255,255,0.2)]">
          <div class="w-2.5 h-2.5 rounded-full bg-[rgba(255,255,255,0.3)]" />
        </div>
      ) : (
        <>
          <div class={`absolute ${sizeConfig().cornerTop} flex items-center justify-between leading-none ${sizeConfig().corner}`}>
            <span>{props.rank || 'A'}</span>
            <span class="text-[0.85em]">{renderSuitIcon()}</span>
          </div>
          <div class={`leading-none opacity-90 ${sizeConfig().center}`}>
            {renderSuitIcon()}
          </div>
          <div class={`absolute ${sizeConfig().cornerBottom} flex items-center justify-between leading-none rotate-180 ${sizeConfig().corner}`}>
            <span>{props.rank || 'A'}</span>
            <span class="text-[0.85em]">{renderSuitIcon()}</span>
          </div>
        </>
      )}
    </div>
  )
}
