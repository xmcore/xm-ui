import { Component, Show, createMemo } from 'solid-js';
import {
  activeVoiceKey,
  isVoicePlaying,
  isVoiceLoading,
  playVoiceWithResolver,
} from './wechatVoicePlayer';

export interface WechatVoiceBadgeProps {
  /** 语音消息原始内容，支持 [语音: /api/...] 9" 或 [语音] 9" 或纯秒数 9" */
  content: string;
  /** 可选的语音唯一 ID */
  voiceId?: string;
  /** 动态解析真实语音 URL 的异步钩子（兜底无 URL 的控制中心消息） */
  onResolveVoice?: () => Promise<string | null | undefined>;
  /** 附加样式类 */
  class?: string;
  /** 是否紧凑模式 */
  compact?: boolean;
}

export const WechatVoiceBadge: Component<WechatVoiceBadgeProps> = (props) => {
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
    if (/^\d{1,3}$/.test(raw.trim())) {
      return `${raw.trim()}"`;
    }
    return '语音';
  });

  // 3. 唯一标识 Key
  const itemKey = createMemo(() => {
    return props.voiceId || voiceUrl() || props.content;
  });

  // 4. 响应式播放状态
  const isPlayingThis = createMemo(() => {
    return activeVoiceKey() === itemKey() && isVoicePlaying();
  });

  const isLoadingThis = createMemo(() => {
    return activeVoiceKey() === itemKey() && isVoiceLoading();
  });

  const togglePlay = (e: MouseEvent) => {
    e.stopPropagation();
    const url = voiceUrl();
    playVoiceWithResolver(url || undefined, itemKey(), props.onResolveVoice);
  };

  return (
    <span
      class={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full cursor-pointer select-none transition-all duration-200 border shadow-xs ${
        isPlayingThis()
          ? 'bg-[rgba(16,185,129,0.15)] text-emerald-600 border-[rgba(52,211,153,0.4)] shadow-[rgba(16,185,129,0.1)]'
          : isLoadingThis()
          ? 'bg-[rgba(245,158,11,0.15)] text-amber-600 border-[rgba(251,191,36,0.3)]'
          : 'bg-[var(--bg-muted)] hover:bg-[var(--bg-subtle)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.3)]'
      } ${props.class || ''}`}
      onClick={togglePlay}
      title={isPlayingThis() ? '点击暂停' : isLoadingThis() ? '正在加载音频...' : '点击播放微信语音'}
    >
      {/* 麦克风 / 加载圈图标 */}
      <Show
        when={!isLoadingThis()}
        fallback={<span class="i-carbon-circle-dash animate-spin text-xs shrink-0 text-amber-500" />}
      >
        {() => (
          <span
            class={`text-xs shrink-0 transition-transform ${
              isPlayingThis() ? 'i-carbon-pause-outline text-emerald-600 scale-110' : 'i-carbon-microphone opacity-70'
            }`}
          />
        )}
      </Show>

      {/* 3 根声波柱 */}
      <span class="inline-flex items-center gap-0.5 shrink-0">
        <span
          class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
            isPlayingThis() ? 'h-2 animate-bounce' : 'h-1 opacity-50'
          }`}
        />
        <span
          class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
            isPlayingThis() ? 'h-3 animate-pulse' : 'h-2 opacity-60'
          }`}
        />
        <span
          class={`inline-block w-0.5 rounded-full bg-current transition-all duration-200 ${
            isPlayingThis() ? 'h-1.5 animate-bounce' : 'h-1 opacity-50'
          }`}
        />
      </span>

      {/* 时长 */}
      <span class="text-[11px] font-mono font-bold tracking-tight">
        {isLoadingThis() ? '加载中' : duration()}
      </span>

      {/* 播放状态提示微标 */}
      <Show when={isPlayingThis()}>
        {() => (
          <span class="text-[9px] font-bold uppercase tracking-tighter text-emerald-600 animate-pulse">
            播放中
          </span>
        )}
      </Show>
    </span>
  );
};
