import type { Component } from 'solid-js';
import type { RechargeTierItem } from './RechargeTierChart';

export interface TierContextMenuProps {
  x: number;
  y: number;
  index: number;
  tier: RechargeTierItem;
  totalCount: number;
  onEdit: () => void;
  onDelete: () => void;
}

export const TierContextMenu: Component<TierContextMenuProps> = (props) => {
  return (
    <div
      class="tier-context-menu absolute z-30 bg-[rgba(255,255,255,0.98)] backdrop-blur-md border border-gray-200 rounded-lg shadow-lg py-1 px-1 text-xs w-44 animate-in fade-in zoom-in-95 duration-100"
      style={{ left: `${props.x}px`, top: `${props.y}px` }}
    >
      <div class="px-2 py-1 text-[10px] text-gray-400 font-mono border-b border-gray-100 flex items-center justify-between">
        <span>档位 #{props.index + 1}</span>
        <span class="text-brand font-semibold">满{props.tier.min_amount}送{props.tier.bonus}</span>
      </div>
      <button
        type="button"
        onClick={props.onEdit}
        class="w-full text-left px-2 py-1.5 hover:bg-gray-50 rounded flex items-center gap-1.5 text-gray-700 cursor-pointer"
      >
        <span class="i-carbon-edit text-brand" />
        <span>编辑该档位数值</span>
      </button>
      <button
        type="button"
        disabled={props.totalCount <= 1}
        onClick={props.onDelete}
        class={`w-full text-left px-2 py-1.5 rounded flex items-center gap-1.5 transition-colors cursor-pointer ${
          props.totalCount <= 1 ? 'opacity-40 cursor-not-allowed text-gray-400' : 'text-red-600 hover:bg-red-50'
        }`}
      >
        <span class="i-carbon-trash-can" />
        <span>删除该档位</span>
      </button>
    </div>
  );
};
