import { Component, Show } from 'solid-js';

interface WechatPayCardsProps {
  content?: string;
  isTransfer: boolean;
  isRedPacket: boolean;
}

/** 微信转账 / 红包拟真卡片（独立橙红底，不依赖气泡壳颜色） */
export const WechatPayCards: Component<WechatPayCardsProps> = (props) => (
  <>
    <Show when={props.isTransfer}>
      <div class="flex items-center gap-2.5 min-w-[200px] max-w-[240px] px-3 py-2.5 rounded-xl bg-[#fa9d3b] text-white shadow-sm select-none">
        <div class="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.22)] flex items-center justify-center shrink-0">
          <div class="i-carbon-currency text-xl text-white" />
        </div>
        <div class="flex flex-col min-w-0 text-left">
          <span class="text-sm font-bold tracking-wide">
            {(props.content || '').replace(/^\[微信转账\]\s*/, '') || '¥0.00'}
          </span>
          <span class="text-[10px] text-[rgba(255,255,255,0.9)]">微信转账</span>
        </div>
      </div>
    </Show>
    <Show when={props.isRedPacket}>
      <div class="flex items-center gap-2.5 min-w-[200px] max-w-[240px] px-3 py-2.5 rounded-xl bg-[#fa9d3b] text-white shadow-sm select-none">
        <div class="w-9 h-9 rounded-full bg-[rgba(255,255,255,0.22)] flex items-center justify-center shrink-0">
          <div class="i-carbon-gift text-xl text-white" />
        </div>
        <div class="flex flex-col min-w-0 text-left">
          <span class="text-xs font-bold truncate">
            {(props.content || '').replace(/^\[微信红包\]\s*/, '') || '微信红包'}
          </span>
          <span class="text-[10px] text-[rgba(255,255,255,0.9)]">恭喜发财，大吉大利</span>
        </div>
      </div>
    </Show>
  </>
);
