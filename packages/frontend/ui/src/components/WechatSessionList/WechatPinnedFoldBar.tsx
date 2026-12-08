import { Component } from 'solid-js';

export interface WechatPinnedFoldBarProps {
  collapsed: boolean;
  foldedCount: number;
  onToggle: () => void;
}

/** 对齐微信「折叠置顶聊天」分区条 */
export const WechatPinnedFoldBar: Component<WechatPinnedFoldBarProps> = (props) => {
  return (
    <div
      role="button"
      class="px-3 h-9 flex items-center gap-2 cursor-pointer select-none bg-[#ededed] hover:bg-[#e5e5e5] text-[#888] text-[12px]"
      onClick={props.onToggle}
      title={props.collapsed ? '展开置顶聊天' : '折叠置顶聊天'}
    >
      <span class="i-carbon-list text-[14px] shrink-0" />
      <span class="flex-1 min-w-0 truncate">
        {props.collapsed
          ? `折叠置顶聊天${props.foldedCount > 0 ? ` (${props.foldedCount})` : ''}`
          : '折叠置顶聊天'}
      </span>
      <span
        class={[
          'text-[12px] shrink-0 transition-transform',
          props.collapsed ? 'i-carbon-chevron-down' : 'i-carbon-chevron-up',
        ].join(' ')}
      />
    </div>
  );
};
