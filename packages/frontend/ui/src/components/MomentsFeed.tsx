import { Component, Show, For, createSignal } from 'solid-js';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Card } from './Card';
import { Image } from './Image';
import { Input } from './Input';
import { Empty } from './Empty';
import { filePreview } from './FilePreview';

export interface MomentMediaItem {
  type: 'image' | 'video';
  url: string;
  thumb?: string;
}

export interface MomentCommentItem {
  id: string;
  userId: string;
  userName: string;
  replyToName?: string;
  content: string;
}

export interface MomentPostItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  media?: MomentMediaItem[];
  locationName?: string;
  createdAtLabel: string;
  likedByMe?: boolean;
  likes: { userId: string; userName: string }[];
  comments: MomentCommentItem[];
  canDelete?: boolean;
}

export interface MomentsFeedProps {
  posts: MomentPostItem[];
  loading?: boolean;
  onToggleLike?: (postId: string) => void;
  onComment?: (postId: string, content: string, replyToUserId?: string) => void;
  onDeletePost?: (postId: string) => void;
  onPublishClick?: () => void;
  class?: string;
}

export const MomentsFeed: Component<MomentsFeedProps> = (props) => {
  const [commentingId, setCommentingId] = createSignal<string | null>(null);
  const [commentDraft, setCommentDraft] = createSignal('');

  const submitComment = (postId: string) => {
    const text = commentDraft().trim();
    if (!text) return;
    props.onComment?.(postId, text);
    setCommentDraft('');
    setCommentingId(null);
  };

  return (
    <div class={['flex flex-col gap-4 w-full max-w-2xl mx-auto', props.class || ''].join(' ')}>
      <Show when={!!props.onPublishClick}>
        <div class="flex justify-end">
          <Button size="sm" variant="primary" onClick={() => props.onPublishClick?.()}>
            <span class="i-carbon-camera mr-1.5" />发布动态
          </Button>
        </div>
      </Show>

      <Show
        when={(props.posts || []).length > 0}
        fallback={
          <Card class="p-8">
            <Empty
              icon="i-carbon-aperture"
              description={props.loading ? '正在加载朋友圈...' : '暂无朋友圈动态'}
              onClick={props.onPublishClick}
            />
          </Card>
        }
      >
        <For each={props.posts} keyed={(p) => p.id}>
          {(postItem) => {
            const post = () => postItem();
            return (
              <Card class="p-4 bg-white">
                <div class="flex items-start gap-3">
                  <Avatar src={post().userAvatar} name={post().userName} size={40} shape="square" />
                  <div class="flex-1 min-w-0 flex flex-col gap-2">
                    <div class="flex items-center justify-between gap-2">
                      <span class="text-sm font-semibold text-slate-800 truncate">{post().userName}</span>
                      <Show when={post().canDelete && !!props.onDeletePost}>
                        <IconButton
                          icon="i-carbon-trash-can"
                          size="xs"
                          variant="ghost"
                          tooltip="删除动态"
                          confirmTitle="确定删除这条朋友圈动态吗？"
                          confirmOkVariant="danger"
                          onConfirm={() => props.onDeletePost?.(post().id)}
                        />
                      </Show>
                    </div>

                    <Show when={!!post().content}>
                      <p class="text-[14px] text-slate-800 whitespace-pre-wrap leading-relaxed select-text">
                        {post().content}
                      </p>
                    </Show>

                    <Show when={(post().media?.length || 0) > 0}>
                      <div
                        class={[
                          'grid gap-1.5 max-w-[360px]',
                          (post().media?.length || 0) === 1
                            ? 'grid-cols-1'
                            : (post().media?.length || 0) <= 4
                              ? 'grid-cols-2'
                              : 'grid-cols-3',
                        ]}
                      >
                        <For each={post().media || []} keyed={(m) => m.url}>
                          {(m) => (
                            <div
                              class="aspect-square rounded-md overflow-hidden bg-slate-100 cursor-pointer"
                              onClick={() => filePreview.open({ filename: '朋友圈媒体', url: m().url, fullScreen: true })}
                            >
                              <Image src={m().thumb || m().url} alt="动态图片" class="w-full h-full object-cover" />
                            </div>
                          )}
                        </For>
                      </div>
                    </Show>

                    <div class="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <div class="flex items-center gap-2 truncate">
                        <span>{post().createdAtLabel}</span>
                        <Show when={!!post().locationName}>
                          <span class="text-[var(--brand)] truncate">{post().locationName}</span>
                        </Show>
                      </div>
                      <div class="flex items-center gap-1 shrink-0">
                        <IconButton
                          icon={post().likedByMe ? 'i-carbon-favorite-filled' : 'i-carbon-favorite'}
                          size="xs"
                          variant="ghost"
                          class={post().likedByMe ? '!text-rose-500' : ''}
                          tooltip={post().likedByMe ? '取消赞' : '赞'}
                          onClick={() => props.onToggleLike?.(post().id)}
                        />
                        <IconButton
                          icon="i-carbon-chat"
                          size="xs"
                          variant="ghost"
                          tooltip="评论"
                          onClick={() => setCommentingId((id) => (id === post().id ? null : post().id))}
                        />
                      </div>
                    </div>

                    {/* 点赞与评论区 */}
                    <Show when={post().likes.length > 0 || post().comments.length > 0}>
                      <div class="rounded-md bg-slate-50 px-3 py-2 flex flex-col gap-1.5 text-xs">
                        <Show when={post().likes.length > 0}>
                          <div class="flex items-center gap-1.5 text-slate-700 flex-wrap">
                            <span class="i-carbon-favorite text-rose-500 shrink-0" />
                            <span>{post().likes.map((l) => l.userName).join('、')}</span>
                          </div>
                        </Show>
                        <Show when={post().comments.length > 0}>
                          <div class="flex flex-col gap-1 border-t border-[rgba(226,232,240,0.7)] pt-1.5">
                            <For each={post().comments} keyed={(c) => c.id}>
                              {(c) => (
                                <div class="text-slate-700 leading-relaxed">
                                  <span class="font-medium text-slate-900">{c().userName}</span>
                                  <Show when={!!c().replyToName}>
                                    <span class="text-slate-400 mx-1">回复</span>
                                    <span class="font-medium text-slate-900">{c().replyToName}</span>
                                  </Show>
                                  <span>：{c().content}</span>
                                </div>
                              )}
                            </For>
                          </div>
                        </Show>
                      </div>
                    </Show>

                    {/* 行内评论输入框 */}
                    <Show when={commentingId() === post().id}>
                      <div class="flex items-center gap-2 pt-1">
                        <Input
                          size="sm"
                          value={commentDraft()}
                          onInput={(v) => setCommentDraft(v)}
                          placeholder="写下你的评论..."
                          clearable={false}
                          pasteable={false}
                          class="flex-1"
                        />
                        <Button size="sm" variant="primary" onClick={() => submitComment(post().id)}>
                          发送
                        </Button>
                      </div>
                    </Show>
                  </div>
                </div>
              </Card>
            );
          }}
        </For>
      </Show>
    </div>
  );
};
