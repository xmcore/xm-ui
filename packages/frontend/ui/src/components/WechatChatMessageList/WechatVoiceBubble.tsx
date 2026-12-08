import { Component, Show, createMemo } from 'solid-js';
import {
  activeVoiceKey,
  isVoicePlaying,
  isVoiceLoading,
  playVoiceWithResolver,
} from './wechatVoicePlayer';

export interface WechatVoiceBubbleProps {
  content: string;
  transText?: string;
  isSelf: boolean;
  voiceId?: string;
  onResolveVoice?: () => Promise<string | null | undefined>;
}

export const WechatVoiceBubble: Component<WechatVoiceBubbleProps> = (props) => {
  // 1. 提取静态音频 URL
  const voiceUrl = createMemo(() => {
    const raw = props.content || '';
    const explicit = raw.match(/\[语音:\s*([^\]]+)\]\s*(.*)/);
    if (explicit) return explicit[1].trim();
    if (raw.startsWith('/api/chat/media/voice_') || raw.startsWith('data:audio/')) {
      return raw.split('\n')[0].trim();
    }
    return '';
  });

  // 2. 提取语音时长
  const duration = createMemo(() => {
    const raw = props.content || '';
    const explicit = raw.match(/\[语音:\s*([^\]]+)\]\s*(.*)/);
    if (explicit && explicit[2]) {
      return explicit[2].split('\n')[0].trim();
    }
    const legacy = raw.match(/^\[语音\]\s*(.*)/);
    if (legacy && legacy[1]) {
      return legacy[1].split('\n')[0].trim();
    }
    const secWithUnit = raw.match(/^(\d{1,3})\s*(?:"|秒|'|”)$/);
    if (secWithUnit) {
      return `${secWithUnit[1]}"`;
    }
    return '语音';
  });

  // 3. 计算气泡自适应宽度（微信原生算法：根据秒数从 72px 弹性延伸至 192px）
  const bubbleWidthPx = createMemo(() => {
    const dStr = duration();
    const num = parseInt(dStr, 10);
    if (isNaN(num) || num <= 0) return 80;
    const clamped = Math.min(Math.max(num, 1), 60);
    return Math.round(72 + (clamped / 60) * 120);
  });

  // 4. 唯一标识 Key
  const itemKey = createMemo(() => {
    return props.voiceId || voiceUrl() || props.content;
  });

  // 5. 响应式播放/加载状态
  const isPlayingThis = createMemo(() => {
    return activeVoiceKey() === itemKey() && isVoicePlaying();
  });

  const isLoadingThis = createMemo(() => {
    return activeVoiceKey() === itemKey() && isVoiceLoading();
  });

  // 6. 点击播放/暂停
  const togglePlay = (e: MouseEvent) => {
    e.stopPropagation();
    const url = voiceUrl();
    playVoiceWithResolver(url || undefined, itemKey(), props.onResolveVoice);
  };

  // 7. 转文字内容
  const effectiveTransText = createMemo(() => {
    if (props.transText) return props.transText;
    const match = props.content.match(/\[(?:转文字|转写|文字)\]\s*([\s\S]+)$/);
    return match ? match[1].trim() : '';
  });

  return (
    <div class="flex flex-col gap-1 max-w-full select-none">
      {/* 语音条 */}
      <div
        class={`flex items-center gap-2.5 py-1 px-1 rounded-lg cursor-pointer transition-all duration-150 ${
          props.isSelf ? 'flex-row-reverse' : 'flex-row'
        }`}
        style={{ 'min-width': `${bubbleWidthPx()}px` }}
        onClick={togglePlay}
        title={isPlayingThis() ? '点击暂停' : isLoadingThis() ? '正在加载音频...' : '点击播放语音'}
      >
        {/* 音频图标与 3 根动态声波柱 */}
        <div class="flex items-center gap-1 shrink-0">
          <Show
            when={!isLoadingThis()}
            fallback={<span class="i-carbon-circle-dash animate-spin text-xs opacity-75" />}
          >
            {() => (
              <span
                class={`text-sm transition-transform ${
                  props.isSelf ? 'rotate-180' : ''
                } ${isPlayingThis() ? 'i-carbon-volume-up text-brand' : 'i-carbon-volume-up opacity-80'}`}
              />
            )}
          </Show>

          {/* 3 根声波律动柱 */}
          <div class={`flex items-center gap-0.5 ${props.isSelf ? 'flex-row-reverse' : 'flex-row'}`}>
            <span
              class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
                isPlayingThis() ? 'h-2 animate-bounce' : 'h-1.5 opacity-60'
              }`}
            />
            <span
              class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
                isPlayingThis() ? 'h-3.5 animate-pulse' : 'h-2.5 opacity-70'
              }`}
            />
            <span
              class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
                isPlayingThis() ? 'h-2 animate-bounce' : 'h-1.5 opacity-60'
              }`}
            />
          </div>
        </div>

        {/* 语音时长文本 */}
        <span class="text-xs font-semibold tracking-wide shrink-0">
          {isLoadingThis() ? '加载中...' : duration()}
        </span>

        {/* 状态徽记 */}
        <Show when={isPlayingThis()}>
          {() => (
            <span class="text-[9px] font-bold opacity-75 uppercase tracking-tighter shrink-0">播放中</span>
          )}
        </Show>
      </div>

      {/* 微信 1:1 风格转文字卡片 */}
      <Show when={Boolean(effectiveTransText())}>
        {() => (
          <div
            class={`mt-1 pt-1.5 border-t text-xs leading-relaxed select-text flex flex-col gap-0.5 ${
              props.isSelf
                ? 'border-[rgba(255,255,255,0.25)] text-[rgba(255,255,255,0.95)]'
                : 'border-[rgba(0,0,0,0.06)] text-slate-800'
            }`}
          >
            <div class="break-words font-normal">{effectiveTransText()}</div>
            <div class="self-end text-[9px] opacity-60 flex items-center gap-0.5 font-sans select-none">
              <span class="i-carbon-translate text-[10px]" />
              <span>微信转文字</span>
            </div>
          </div>
        )}
      </Show>
    </div>
  );
};
