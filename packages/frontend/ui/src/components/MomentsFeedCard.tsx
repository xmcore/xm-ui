import { createSignal, For, Show } from '../utils/solidCompat';
import { MomentsNineGrid, type MomentsNineGridItem } from './MomentsNineGrid';
import { MomentsFinderCard, type FinderFeedData } from './MomentsFinderCard';
import { Avatar } from './Avatar';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface MomentsFeedLike {
  username: string;
  nickname: string;
  create_time?: number;
}

export interface MomentsFeedComment {
  comment_id?: string;
  username: string;
  nickname: string;
  content: string;
  create_time?: number;
  reply_to_username?: string;
  reply_to_nickname?: string;
}

export interface MomentsFeedData {
  tid?: number;
  feed_id: string;
  username: string;
  nickname: string;
  avatar_url?: string;
  create_time: number;
  content_desc: string;
  content_type?: number;
  location?: string;
  media_list?: MomentsNineGridItem[];
  finder_feed?: FinderFeedData;
  likes?: MomentsFeedLike[];
  comments?: MomentsFeedComment[];
}

export interface MomentsFeedCardProps {
  feed: MomentsFeedData;
  class?: string;
  currentWxid?: string;
  onLike?: (feed: MomentsFeedData) => void;
  onCoverLike?: (feed: MomentsFeedData) => void;
  onComment?: (feed: MomentsFeedData) => void;
  onCopyText?: (text: string) => void;
  onPlayFinder?: (finder: FinderFeedData) => void;
}

export function MomentsFeedCard(props: MomentsFeedCardProps) {
  const [expanded, setExpanded] = createSignal(false);
  const [avatarErr, setAvatarErr] = createSignal(false);

  const formatTime = (ts: number) => {
    if (!ts) return '刚刚';
    const now = Math.floor(Date.now() / 1000);
    const diff = now - ts;
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
    if (diff < 86400 * 2) return '昨天';
    if (diff < 86400 * 3) return '前天';
    const d = new Date(ts * 1000);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  const getAvatarColor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colors = [
      'bg-blue-600', 'bg-emerald-600', 'bg-violet-600', 'bg-amber-600',
      'bg-rose-600', 'bg-cyan-600', 'bg-indigo-600', 'bg-teal-600'
    ];
    return colors[Math.abs(hash) % colors.length];
  };

  const handleCopy = (e: MouseEvent) => {
    e.stopPropagation();
    const text = props.feed.content_desc || '';
    if (props.onCopyText) {
      props.onCopyText(text);
    } else 
      writeSystemClipboardText(text);
    
  };

  const textLength = () => props.feed.content_desc?.length || 0;
  const isLongText = () => textLength() > 180;
  const isSelf = () => props.currentWxid && props.currentWxid === props.feed.username;

  return (
    <div class={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex gap-3 text-slate-800 dark:text-slate-100 ${props.class || ''}`}>
      {/* 左侧：微信风格微圆角头像 */}
      <div class="shrink-0">
        <Avatar
          src={props.feed.avatar_url}
          name={props.feed.nickname || props.feed.username || '友'}
          size="md"
          shape="square"
          class="!w-10 !h-10 !rounded-md shadow-xs select-none"
        />
      </div>

      {/* 右侧：主体内容流 */}
      <div class="flex-1 min-w-0 flex flex-col gap-2">
        {/* 作者与身份标签 */}
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="font-semibold text-[13.5px] text-[#576b95] dark:text-[#7d90a9] hover:underline cursor-pointer tracking-tight">
              {props.feed.nickname || props.feed.username}
            </span>
            <Show when={isSelf()}>
              <span class="px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-50 text-emerald-600 dark:bg-[rgba(6,78,59,0.7)] dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                我
              </span>
            </Show>
            <span class="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              @{props.feed.username}
            </span>
          </div>
        </div>

        {/* 正文内容 (支持折叠) */}
        <Show when={props.feed.content_desc}>
          <div class="relative">
            <div class={`text-[13px] leading-relaxed whitespace-pre-wrap select-text break-words ${
              isLongText() && !expanded() ? 'line-clamp-4' : ''
            }`}>
              {props.feed.content_desc}
            </div>
            <Show when={isLongText()}>
              <button
                onClick={() => setExpanded(!expanded())}
                class="text-[12px] text-[#576b95] dark:text-[#7d90a9] hover:underline font-medium mt-0.5 select-none"
              >
                {expanded() ? '收起' : '全文'}
              </button>
            </Show>
          </div>
        </Show>

        {/* 视频号（Channels / Finder）专属展示卡片 */}
        <Show when={props.feed.finder_feed}>
          <div class="pt-1">
            <MomentsFinderCard
              finder={props.feed.finder_feed!}
              friendWxid={props.feed.username}
              friendNickname={props.feed.nickname || props.feed.username}
              onPlay={props.onPlayFinder}
            />
          </div>
        </Show>

        {/* 兼容模式：若有 content_type === 28 但暂无 finder_feed 实体时优雅回退 */}
        <Show when={!props.feed.finder_feed && props.feed.content_type === 28 && props.feed.media_list && props.feed.media_list.length > 0}>
          <div class="pt-1">
            <MomentsFinderCard
              finder={{
                nickname: props.feed.nickname || props.feed.username,
                cover_url: props.feed.media_list![0].url,
                thumb_url: props.feed.media_list![0].thumb_url,
                desc: props.feed.content_desc,
              }}
              friendWxid={props.feed.username}
              friendNickname={props.feed.nickname || props.feed.username}
              onPlay={props.onPlayFinder}
            />
          </div>
        </Show>

        {/* 普通多媒体九宫格（非视频号） */}
        <Show when={!props.feed.finder_feed && props.feed.content_type !== 28 && props.feed.media_list && props.feed.media_list.length > 0}>
          <div class="pt-0.5">
            <MomentsNineGrid items={props.feed.media_list!} />
          </div>
        </Show>

        {/* 位置信息 (POI / 城市) */}
        <Show when={props.feed.location}>
          <div class="flex items-center gap-1 text-[11px] text-[#576b95] dark:text-[#7d90a9] font-medium">
            <span class="i-carbon-location text-xs shrink-0" />
            <span class="truncate max-w-sm">{props.feed.location}</span>
          </div>
        </Show>

        {/* 底部时间与快捷操作 */}
        <div class="flex items-center justify-between pt-1 text-xs">
          <div class="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            {formatTime(props.feed.create_time)}
          </div>

          <div class="flex items-center gap-2">
            <button
              onClick={handleCopy}
              class="px-2 py-0.5 text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 rounded transition-colors"
              title="复制正文"
            >
              <span class="i-carbon-copy text-xs" />
              <span>复制</span>
            </button>

            <Show when={props.onLike}>
              <button
                onClick={() => props.onLike?.(props.feed)}
                class="px-2.5 py-1 rounded-md text-[11px] font-medium bg-rose-50 hover:bg-rose-100 dark:bg-[rgba(76,5,25,0.7)] dark:hover:bg-rose-900 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center gap-1 transition-all active:scale-95"
              >
                <span class="i-carbon-favorite text-xs" />
                <span>点赞</span>
              </button>
            </Show>

            <Show when={props.onCoverLike}>
              <button
                onClick={() => props.onCoverLike?.(props.feed)}
                class="px-2.5 py-1 rounded-md text-[11px] font-medium bg-amber-50 hover:bg-amber-100 dark:bg-[rgba(120,53,15,0.7)] dark:hover:bg-amber-900 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-1 transition-all active:scale-95"
                title="点赞好友微信朋友圈相册封面"
              >
                <span class="i-carbon-image text-xs" />
                <span>赞封面</span>
              </button>
            </Show>

            <Show when={props.onComment}>
              <button
                onClick={() => props.onComment?.(props.feed)}
                class="px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-50 hover:bg-indigo-100 dark:bg-[rgba(30,27,75,0.7)] dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 transition-all active:scale-95"
              >
                <span class="i-carbon-chat text-xs" />
                <span>评论</span>
              </button>
            </Show>
          </div>
        </div>

        {/* 微信经典点赞与评论灰底气泡 */}
        <Show when={(props.feed.likes && props.feed.likes.length > 0) || (props.feed.comments && props.feed.comments.length > 0)}>
          <div class="mt-1 bg-slate-50 dark:bg-[rgba(30,41,59,0.7)] rounded-md p-2.5 text-[11.5px] flex flex-col gap-1.5 border border-slate-100 dark:border-slate-800">
            {/* 点赞列表 */}
            <Show when={props.feed.likes && props.feed.likes.length > 0}>
              <div class="flex items-start gap-1.5 leading-snug text-slate-700 dark:text-slate-300">
                <span class="i-carbon-favorite-filled text-rose-500 mt-0.5 shrink-0 text-xs" />
                <div class="flex flex-wrap gap-1">
                  <For keyed={false} each={props.feed.likes}>
                    {(like, idx) => (
                      <span>
                        <span class="font-medium text-[#576b95] dark:text-[#7d90a9] hover:underline cursor-pointer">
                          {like().nickname || like().username}
                        </span>
                        {idx < props.feed.likes!.length - 1 ? '、' : ''}
                      </span>
                    )}
                  </For>
                </div>
              </div>
            </Show>

            {/* 评论列表 */}
            <Show when={props.feed.comments && props.feed.comments.length > 0}>
              <div class={`flex flex-col gap-1 ${props.feed.likes && props.feed.likes.length > 0 ? 'pt-1.5 border-t border-slate-200 dark:border-slate-700' : ''}`}>
                <For keyed={false} each={props.feed.comments}>
                  {(c) => (
                    <div class="leading-snug select-text">
                      <span class="font-medium text-[#576b95] dark:text-[#7d90a9] hover:underline cursor-pointer">
                        {c().nickname || c().username}
                      </span>
                      <Show when={c().reply_to_nickname}>
                        <span class="text-slate-400 mx-1">回复</span>
                        <span class="font-medium text-[#576b95] dark:text-[#7d90a9] hover:underline cursor-pointer">
                          {c().reply_to_nickname}
                        </span>
                      </Show>
                      <span class="text-slate-500 dark:text-slate-400 mx-1">:</span>
                      <span class="text-slate-800 dark:text-slate-200">{c().content}</span>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
}
