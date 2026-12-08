import { Component } from 'solid-js'

export type ActionType = 'FOLD' | 'CHECK' | 'CALL' | 'RAISE' | 'ALL_IN'

export interface DecisionBadgeProps {
  action: ActionType
  amount?: number
  size?: 'sm' | 'md' | 'lg'
  class?: string
}

export const DecisionBadge: Component<DecisionBadgeProps> = (props) => {
  const meta = () => {
    switch (props.action) {
      case 'FOLD':
        return {
          label: '弃牌 (Fold)',
          style: 'bg-slate-100 text-slate-600 border-slate-300',
          dot: 'bg-slate-400',
        }
      case 'CHECK':
        return {
          label: '让牌 (Check)',
          style: 'bg-blue-50 text-blue-700 border-blue-200',
          dot: 'bg-blue-500',
        }
      case 'CALL':
        return {
          label: '跟注 (Call)',
          style: 'bg-emerald-50 text-emerald-700 border-emerald-300',
          dot: 'bg-emerald-500',
        }
      case 'RAISE':
        return {
          label: '加注 (Raise)',
          style: 'bg-amber-50 text-amber-800 border-amber-300',
          dot: 'bg-amber-500',
        }
      case 'ALL_IN':
        return {
          label: '全下 (All-In)',
          style: 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse',
          dot: 'bg-rose-600',
        }
    }
  }

  const sizeClass = () => {
    switch (props.size) {
      case 'sm':
        return 'text-xs px-2 py-0.5'
      case 'lg':
        return 'text-base px-4 py-1.5'
      case 'md':
      default:
        return 'text-sm px-3 py-1'
    }
  }

  return (
    <div
      class={[
        'inline-flex items-center gap-1.5 font-bold rounded-lg border shadow-sm select-none',
        sizeClass(),
        meta().style,
        props.class || '',
      ].filter(Boolean).join(' ')}
    >
      <span class={['w-2 h-2 rounded-full', meta().dot].join(' ')} />
      <span>{meta().label}</span>
      {typeof props.amount === 'number' && props.amount > 0 && (
        <span class="opacity-90 font-extrabold ml-0.5">{props.amount}</span>
      )}
    </div>
  )
}
