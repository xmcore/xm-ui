import { Component, Show } from 'solid-js';
import { WechatVoiceBubble } from './WechatVoiceBubble';
import { WechatVideoBubble, parseWechatVideoContent } from './WechatVideoBubble';
import { WechatImageBubble } from './WechatImageBubble';
import { WechatPayCards } from './WechatPayCards';
import { WechatMiniProgramCard, parseMiniProgramContent } from './WechatMiniProgramCard';
import { WechatLocationCard, parseLocationContent } from './WechatLocationCard';
import { WechatLinkCard, parseLinkContent } from './WechatLinkCard';
import { WechatQuoteBubble, parseReferContent } from './WechatQuoteBubble';
import { WechatContactCard, parseContactContent } from './WechatContactCard';
import { WechatFinderCard, parseFinderContent } from './WechatFinderCard';
import { WechatEmojiBubble, parseEmojiContent } from './WechatEmojiBubble';
import { WechatChatRecordCard, parseChatRecordContent } from './WechatChatRecordCard';
import { WechatMusicCard, parseMusicContent } from './WechatMusicCard';
import { WechatFileCard, parseFileCardContent } from './WechatFileCard';
import { WechatNoteCard, parseNoteContent } from './WechatNoteCard';
import {
  isPendingTransferNotice,
  isWechatImageMessage,
  isWechatSystemMessage,
  stripSystemPrefix,
} from './wechatBubbleUtils';
import { WechatTextWithLinks } from './WechatTextWithLinks';
import type { WechatChatMessageItem } from './types';
import { normalizeWechatInboundDisplay } from './wechatDisplayText';
import { isBracketOnlyEmojiMessage } from './wechatBracketEmojiMap';

export function detectRichKind(msg: WechatChatMessageItem): string {
  const c = normalizeWechatInboundDisplay(msg.content);
  // 系统通知优先：杜绝「待接收的转账」被误画成橙卡
  if (isWechatSystemMessage(msg)) return 'system';
  // 表情卡先于通用图片，避免 chat_emoji 进入照片画廊/被当静态图壳
  if (parseEmojiContent(c) || isBracketOnlyEmojiMessage(c)) return 'emoji';
  if (isWechatImageMessage(msg)) return 'image';
  if (c === '[图片]' || c.startsWith('[图片]')) return 'imagePlaceholder';
  if (msg.type === 'transfer' || c.startsWith('[微信转账]')) return 'transfer';
  if (msg.type === 'redpacket' || c.startsWith('[微信红包]')) return 'redpacket';
  if (parseMiniProgramContent(c)) return 'miniprogram';
  if (parseLocationContent(c)) return 'location';
  if (parseLinkContent(c)) return 'link';
  if (parseReferContent(c)) return 'refer';
  if (parseContactContent(c)) return 'contact';
  if (parseFinderContent(c)) return 'finder';
  if (parseChatRecordContent(c)) return 'record';
  if (parseMusicContent(c)) return 'music';
  if (parseFileCardContent(c) || msg.type === 'file' || c.startsWith('[文件')) return 'file';
  if (parseNoteContent(c)) return 'note';
  if (msg.type === 'voice' || c.startsWith('[语音') || c.startsWith('/api/chat/media/voice_') || c.startsWith('data:audio/')) return 'voice';
  if (msg.type === 'video' || parseWechatVideoContent(c) || c.startsWith('[视频')) return 'video';
  if (msg.type === 'call' || c.startsWith('[通话') || c.startsWith('[语音/视频通话')) return 'call';
  return 'text';
}

/** 卡片类去底色壳（引用/文件仍走气泡底；转账红包自带橙底） */
export function isRichCardShell(msg: WechatChatMessageItem): boolean {
  const k = detectRichKind(msg);
  if (['miniprogram', 'location', 'link', 'contact', 'finder', 'emoji', 'record', 'music', 'note', 'transfer', 'redpacket'].includes(k)) {
    return true;
  }
  const v = parseWechatVideoContent(msg.content);
  return !!(v?.poster || v?.playable);
}

interface WechatRichPayloadProps {
  message: WechatChatMessageItem;
  isSelf: boolean;
  onImageClick?: (url: string) => void;
  onFileClick?: (file: { name: string; url?: string }) => void;
  /** 点击「待接收的转账」中可点「转账」时，滚动定位到对应转账气泡 */
  onLocateTransfer?: () => void;
  /** @deprecated 图片错误态已内聚到 WechatImageBubble */
  imgError?: boolean;
  setImgError?: (v: boolean) => void;
}

/** 气泡正文富消息分发（零件总装，禁止业务仓再写分支） */
export const WechatRichPayload: Component<WechatRichPayloadProps> = (props) => {
  const msg = () => props.message;
  const kind = () => detectRichKind(msg());
  const content = () => normalizeWechatInboundDisplay(msg().content);

  return (
    <>
      <Show when={kind() === 'system'}>
        <Show
          when={isPendingTransferNotice(msg())}
          fallback={<span>{stripSystemPrefix(content())}</span>}
        >
          <span>
            {(() => {
              const text = stripSystemPrefix(content());
              const idx = text.lastIndexOf('转账');
              if (idx < 0) return text;
              return (
                <>
                  {text.slice(0, idx)}
                  <span
                    role="link"
                    class="inline text-[#576b95] cursor-pointer hover:underline"
                    onClick={(e) => {
                      e.stopPropagation();
                      props.onLocateTransfer?.();
                    }}
                  >
                    转账
                  </span>
                  {text.slice(idx + 2)}
                </>
              );
            })()}
          </span>
        </Show>
      </Show>
      <Show when={kind() === 'image' || kind() === 'imagePlaceholder'}>
        <WechatImageBubble content={content()} isSelf={props.isSelf} onPreview={props.onImageClick} />
      </Show>
      <WechatPayCards content={content()} isTransfer={kind() === 'transfer'} isRedPacket={kind() === 'redpacket'} />
      <Show when={kind() === 'miniprogram'}>
        <WechatMiniProgramCard
          content={content()}
          isSelf={props.isSelf}
          messageId={msg().id}
          capturedAt={typeof msg().capturedAt === 'number' ? msg().capturedAt : undefined}
          talker={msg().sessionWxid}
          accountId={msg().accountId}
        />
      </Show>
      <Show when={kind() === 'location'}><WechatLocationCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'link'}><WechatLinkCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'refer'}><WechatQuoteBubble content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'contact'}><WechatContactCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'finder'}><WechatFinderCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'emoji'}>
        <WechatEmojiBubble content={content()} isSelf={props.isSelf} onPreview={props.onImageClick} />
      </Show>
      <Show when={kind() === 'record'}><WechatChatRecordCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'music'}><WechatMusicCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'note'}><WechatNoteCard content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'file'}>
        <WechatFileCard content={content()} isSelf={props.isSelf} onOpen={props.onFileClick} />
      </Show>
      <Show when={kind() === 'voice'}>
        <WechatVoiceBubble content={content()} transText={(msg() as any).transText} isSelf={props.isSelf} />
      </Show>
      <Show when={kind() === 'video'}><WechatVideoBubble content={content()} isSelf={props.isSelf} /></Show>
      <Show when={kind() === 'call'}>
        <div class="flex items-center gap-1.5 py-0.5">
          <span class={[
            'text-sm',
            content().includes('视频') ? 'i-carbon-video' : 'i-carbon-phone',
          ]} />
          <span class="font-medium text-xs">{content().replace(/^\[通话\]\s*/, '')}</span>
        </div>
      </Show>
      <Show when={kind() === 'text'}>
        <WechatTextWithLinks text={content()} isSelf={props.isSelf} />
      </Show>
    </>
  );
};
