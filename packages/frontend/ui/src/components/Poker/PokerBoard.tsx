import { Component, For } from 'solid-js'
import { PokerCard } from './PokerCard'

export interface CardData {
  rank: string
  suit: 's' | 'h' | 'c' | 'd'
}

export interface PokerBoardProps {
  cards?: CardData[]
  pot?: number
  stage?: 'preflop' | 'flop' | 'turn' | 'river'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  class?: string
}

export const PokerBoard: Component<PokerBoardProps> = (props) => {
  const displayCards = () => props.cards || []

  const stageLabel = () => {
    switch (props.stage) {
      case 'flop':
        return '翻牌圈 (Flop)'
      case 'turn':
        return '转牌圈 (Turn)'
      case 'river':
        return '河牌圈 (River)'
      case 'preflop':
      default:
        return '翻前 (Preflop)'
    }
  }

  return (
    <div
      class={[
        'inline-flex flex-col items-center justify-center w-fit max-w-full mx-auto p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-inner',
        props.class || '',
      ].filter(Boolean).join(' ')}
    >
      {/* 状态与底池指示 */}
      <div class="flex items-center justify-between gap-4 w-full mb-2.5 text-xs">
        <span class="font-medium text-slate-500">{stageLabel()}</span>
        {typeof props.pot === 'number' && (
          <div class="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-semibold text-[11px]">
            <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>底池: {props.pot} BB</span>
          </div>
        )}
      </div>

      {/* 公共牌 5 槽位 */}
      <div class="flex items-center gap-2">
        <For keyed={false} each={[0, 1, 2, 3, 4]}>
          {(index) => {
            const card = () => displayCards()[index]
            return (
              <div>
                {card() ? (
                  <PokerCard
                    rank={card()!.rank}
                    suit={card()!.suit}
                    size={props.size || 'md'}
                  />
                ) : (
                  <div
                    class={[
                      'box-border border-2 border-dashed border-slate-300 flex items-center justify-center bg-slate-100 shrink-0',
                      props.size === 'xs'
                        ? 'w-7 h-10 rounded'
                        : props.size === 'sm'
                          ? 'w-9 h-[52px] rounded-md'
                          : props.size === 'lg'
                            ? 'w-16 h-[90px] rounded-xl'
                            : 'w-12 h-[68px] rounded-lg',
                    ].join(' ')}
                  >
                    <span class="text-slate-300 text-xs">·</span>
                  </div>
                )}
              </div>
            )
          }}
        </For>
      </div>
    </div>
  )
}
