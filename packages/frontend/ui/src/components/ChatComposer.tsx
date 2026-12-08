import { Component, Show, For, createSignal, createEffect } from 'solid-js';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Textarea } from './Textarea';
import { Popover } from './Popover';
import { VoiceRecorderBar, type VoiceRecorderResult } from './Envelope/VoiceRecorderBar';
import { EmojiStickerPicker, type StickerItem } from './EmojiStickerPicker';

export interface ChatComposerQuote {
  id: string | number;
  senderName: string;
  preview: string;
}

export interface ChatComposerMentionCandidate {
  id: string;
  name: string;
}

export interface ChatComposerProps {
  value: string;
  onChange: (val: string) => void;
  onSend: (text: string) => void | Promise<void>;
  sending?: boolean;
  disabled?: boolean;
  placeholder?: string;
  quote?: ChatComposerQuote | null;
  onClearQuote?: () => void;
  stickers?: StickerItem[];
  onSelectSticker?: (sticker: StickerItem) => void;
  onAddSticker?: () => void;
  onPickImage?: () => void;
  onPickFile?: () => void;
  onScreenCapture?: () => void;
  onSendVoice?: (blob: Blob, durationSec: number) => void | Promise<void>;
  onAudioCall?: () => void;
  onVideoCall?: () => void;
  onSendRedPacket?: () => void;
  onAiPolish?: () => void;
  aiPolishing?: boolean;
  mentionCandidates?: ChatComposerMentionCandidate[];
  onSelectMention?: (member: ChatComposerMentionCandidate) => void;
  class?: string;
}

export const ChatComposer: Component<ChatComposerProps> = (props) => {
  const [draft, setDraft] = createSignal(props.value || '');
  const [voiceMode, setVoiceMode] = createSignal(false);
  const [showMention, setShowMention] = createSignal(false);

  createEffect(
    () => props.value,
    (next) => {
      if (next !== draft()) setDraft(next || '');
    },
  );

  const handleInput = (val: string) => {
    setDraft(val);
    props.onChange(val);
    if (props.mentionCandidates && props.mentionCandidates.length > 0 && val.endsWith('@')) {
      setShowMention(true);
    } else if (!val.includes('@')) {
      setShowMention(false);
    }
  };

  const handleSend = async () => {
    const text = draft().trim();
    if (!text || props.sending || props.disabled) return;
    await props.onSend(text);
    setDraft('');
    props.onChange('');
    setShowMention(false);
  };

  const insertEmoji = (emoji: string) => {
    const next = `${draft()}${emoji}`;
    setDraft(next);
    props.onChange(next);
  };

  return (
    <div class={['flex flex-col bg-white border-t border-[rgba(226,232,240,0.8)] select-none', props.class || ''].join(' ')}>
      {/* 顶部工具栏 */}
      <div class="px-3 py-1.5 flex items-center justify-between gap-2 border-b border-slate-100">
        <div class="flex items-center gap-1 flex-wrap">
          <Popover
            trigger="click"
            placement="top-start"
            showArrow={true}
            content={
              <EmojiStickerPicker
                stickers={props.stickers}
                onSelectEmoji={insertEmoji}
                onSelectSticker={props.onSelectSticker}
                onAddSticker={props.onAddSticker}
              />
            }
          >
            <IconButton icon="i-carbon-face-satisfied" size="sm" variant="ghost" tooltip="表情与收藏表情" />
          </Popover>

          <Show when={!!props.onPickImage}>
            <IconButton icon="i-carbon-image" size="sm" variant="ghost" tooltip="发送图片" onClick={() => props.onPickImage?.()} />
          </Show>
          <Show when={!!props.onPickFile}>
            <IconButton icon="i-carbon-folder" size="sm" variant="ghost" tooltip="发送文件" onClick={() => props.onPickFile?.()} />
          </Show>
          <Show when={!!props.onScreenCapture}>
            <IconButton icon="i-carbon-cut" size="sm" variant="ghost" tooltip="截屏标注" onClick={() => props.onScreenCapture?.()} />
          </Show>
          <Show when={!!props.onSendVoice}>
            <IconButton
              icon={voiceMode() ? 'i-carbon-keyboard' : 'i-carbon-microphone'}
              size="sm"
              variant={voiceMode() ? 'brand-soft' : 'ghost'}
              tooltip={voiceMode() ? '切换文字输入' : '语音消息'}
              onClick={() => setVoiceMode((v) => !v)}
            />
          </Show>
          <Show when={!!props.onSendRedPacket}>
            <IconButton icon="i-carbon-gift" size="sm" variant="ghost" tooltip="发红包 / 转账" onClick={() => props.onSendRedPacket?.()} />
          </Show>
          <Show when={!!props.onAiPolish}>
            <IconButton
              icon="i-carbon-magic-wand"
              size="sm"
              variant="ghost"
              tooltip="AI 润色"
              loading={props.aiPolishing}
              onClick={() => props.onAiPolish?.()}
            />
          </Show>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <Show when={!!props.onAudioCall}>
            <IconButton icon="i-carbon-phone" size="sm" variant="ghost" tooltip="语音通话" onClick={() => props.onAudioCall?.()} />
          </Show>
          <Show when={!!props.onVideoCall}>
            <IconButton icon="i-carbon-video" size="sm" variant="ghost" tooltip="视频通话" onClick={() => props.onVideoCall?.()} />
          </Show>
        </div>
      </div>

      {/* @成员快捷弹出层 */}
      <Show when={showMention() && (props.mentionCandidates?.length || 0) > 0}>
        <div class="mx-3 mt-1.5 p-1.5 rounded-md border border-slate-200 bg-white shadow-sm flex flex-wrap gap-1 max-h-24 overflow-y-auto">
          <For each={props.mentionCandidates || []} keyed={(m) => m.id}>
            {(member) => (
              <Button
                size="sm"
                variant="ghost"
                class="!text-xs !py-0.5 !px-2"
                onClick={() => {
                  const m = member();
                  const next = `${draft()}${m.name} `;
                  setDraft(next);
                  props.onChange(next);
                  props.onSelectMention?.(m);
                  setShowMention(false);
                }}
              >
                @{member().name}
              </Button>
            )}
          </For>
        </div>
      </Show>

      {/* 引用回复预览条 */}
      <Show when={!!props.quote}>
        <div class="mx-3 mt-2 px-2.5 py-1.5 rounded bg-slate-100 flex items-center justify-between gap-2 text-xs text-slate-600">
          <span class="truncate">
            回复 <strong class="text-slate-800">{props.quote?.senderName}</strong>：{props.quote?.preview}
          </span>
          <IconButton icon="i-carbon-close" size="xs" variant="ghost" onClick={() => props.onClearQuote?.()} />
        </div>
      </Show>

      {/* 主体输入或语音录制区 */}
      <div class="p-3 flex flex-col gap-2">
        <Show
          when={!voiceMode()}
          fallback={
            <VoiceRecorderBar
              onRecorded={(res: VoiceRecorderResult) => {
                props.onSendVoice?.(res.blob, res.durationSec);
                setVoiceMode(false);
              }}
            />
          }
        >
          <Textarea
            bare={true}
            rows={3}
            value={draft()}
            loading={props.aiPolishing}
            loadingText="AI 润色中..."
            placeholder={props.placeholder || '输入消息，Enter 发送，Shift+Enter 换行...'}
            onInput={(v) => handleInput(v)}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            class="!text-sm resize-none"
          />
          <div class="flex items-center justify-between">
            <span class="text-[11px] text-slate-400">Enter 发送 · Shift + Enter 换行</span>
            <Button
              size="sm"
              variant="primary"
              loading={props.sending}
              disabled={!draft().trim() || props.disabled}
              onClick={handleSend}
            >
              发送
            </Button>
          </div>
        </Show>
      </div>
    </div>
  );
};
