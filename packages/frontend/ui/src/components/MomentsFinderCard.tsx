import { createSignal, Show } from '../utils/solidCompat';
import { openExternalUrl } from '../utils/openExternalUrl';
import { resolveSnsVideoUrl, normalizeMediaUrl } from '../utils/resolveSnsVideo';
import { filePreview } from './FilePreview';
import { VideoPlayerModal } from './VideoPlayer';
import {
  formatFinderBase64Id,
  formatDuration,
  buildChannelsFeedUrl,
  resolveFinderCoverUrl,
  getFinderAspectRatioClass,
  executeFinderMarketingAction,
  type FinderFeedData,
  type MomentsFinderCardProps,
} from './MomentsFinderCard.utils';

export { formatFinderBase64Id, buildChannelsFeedUrl, type FinderFeedData, type MomentsFinderCardProps };

/**
 * 微信朋友圈视频号（Channels / Finder）专属展示卡片
 * 1:1 对齐真实微信朋友圈设计，内嵌防封营销矩阵闭环联动
 */
export function MomentsFinderCard(props: MomentsFinderCardProps) {
  const [imgError, setImgError] = createSignal(false);
  const [videoOpen, setVideoOpen] = createSignal(false);
  const [imgLoaded, setImgLoaded] = createSignal(false);
  const [resolvedVideoUrl, setResolvedVideoUrl] = createSignal('');
  const [isResolving, setIsResolving] = createSignal(false);
  const [marketingStatus, setMarketingStatus] = createSignal<{
    executing: boolean;
    actionDone?: string;
    msg?: string;
  }>({ executing: false });

  const coverSrc = () => resolveFinderCoverUrl(props.finder.cover_url || props.finder.thumb_url);
  const channelsUrl = () => buildChannelsFeedUrl(props.finder.object_id, props.finder.object_nonce_id);

  const videoPlayUrl = () => {
    const raw = props.finder.video_url || '';
    if (!raw) return '';
    if (raw.startsWith('/api/') || raw.startsWith('blob:') || raw.startsWith('data:')) {
      return normalizeMediaUrl(raw);
    }
    // 微信视频号专属流鉴权防护：若缺少 token 参数，微信源站必定拦截 (400 token not exist)
    // 直接返回空，避免底层 video 标签加载失败产生 410 请求
    if ((raw.includes('qq.com') || raw.includes('tc.qq.com')) && !raw.includes('token=')) {
      return '';
    }
    if (raw.includes('qq.com') || raw.includes('tc.qq.com')) {
      return normalizeMediaUrl(`/api/chat/media/sns_video?url=${encodeURIComponent(raw)}`);
    }
    return raw;
  };

  const handleClick = async (e: MouseEvent) => {
    e.stopPropagation();
    if (props.onPlay) {
      props.onPlay(props.finder);
      return;
    }
    const rawUrl = props.finder.video_url?.trim() || '';

    // 1. 若已经是本地解密后的有效 MP4 直链，直接弹窗播放
    if (rawUrl && rawUrl.includes('.mp4') && (rawUrl.startsWith('/api/') || rawUrl.includes('127.0.0.1'))) {
      setResolvedVideoUrl(normalizeMediaUrl(rawUrl));
      setVideoOpen(true);
      return;
    }

    // 2. 优先调用后端解析器探测本地已解密缓存或拉取流
    if (rawUrl) {
      setIsResolving(true);
      try {
        const localUrl = await resolveSnsVideoUrl(rawUrl);
        if (localUrl) {
          setResolvedVideoUrl(localUrl);
          setVideoOpen(true);
          return;
        }
      } catch {
        setResolvedVideoUrl('');
      } finally {
        setIsResolving(false);
      }
    }

    // 3. 若未命中本地解密缓存且具备微信官方详情页直链
    // 微信对视频号实施严格的时效 Token 与专有流加密保护，直接自动唤起微信/浏览器观看官方原画，同时弹窗呈现视听中枢
    if (channelsUrl()) {
      void openExternalUrl(channelsUrl());
      setResolvedVideoUrl('');
      setVideoOpen(true);
      return;
    }

    filePreview.open({
      url: coverSrc(),
      filename: props.finder.desc || `${props.finder.nickname} 的视频号`,
      enableOcr: true,
    });
  };

  const handleTriggerMarketing = async (e: MouseEvent) => {
    e.stopPropagation();
    if (marketingStatus().executing) return;
    setMarketingStatus({ executing: true, msg: '仿生策略仲裁中...' });

    try {
      const res = await executeFinderMarketingAction(
        props.finder,
        props.friendWxid,
        props.friendNickname
      );
      if (res?.status === 'skipped') {
        setMarketingStatus({ executing: false, actionDone: 'skipped', msg: res.error_msg || '风控避让' });
      } else if (res) {
        const actName = res.action_type === 'comment' ? '已评论' : res.action_type === 'favorite' ? '已收藏' : '已点赞';
        setMarketingStatus({ executing: false, actionDone: res.action_type, msg: actName });
        props.onMarketingAction?.(res);
      }
    } catch (err: any) {
      console.error('[MomentsFinderCard] 触发营销互动失败:', err);
      setMarketingStatus({ executing: false, msg: '执行中断' });
    }
  };

  return (
    <div
      class={`group relative overflow-hidden rounded-xl border border-[rgba(226,232,240,0.8)] dark:border-[rgba(30,41,59,0.8)] bg-slate-900 shadow-sm transition-all hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 max-w-[280px] sm:max-w-[300px] cursor-pointer select-none ${
        props.class || ''
      }`}
      onClick={handleClick}
    >
      {/* 矩阵互动状态指示浮层 */}
      <Show when={marketingStatus().actionDone}>
        <div class="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-600 text-white shadow-md flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {marketingStatus().msg}
        </div>
      </Show>

      {/* 视频号官方动态标识 */}
      <Show when={channelsUrl()}>
        <div class="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r from-[rgba(245,158,11,0.9)] to-[rgba(249,115,22,0.9)] text-white shadow-md backdrop-blur-sm flex items-center gap-1 pointer-events-none">
          <svg class="w-2.5 h-2.5 fill-current" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" />
            <polygon points="10,8 16,12 10,16" />
          </svg>
          视频号
        </div>
      </Show>

      {/* 封面大图视窗 */}
      <div class={`relative w-full ${getFinderAspectRatioClass(props.finder.width, props.finder.height)} bg-slate-800 overflow-hidden flex items-center justify-center`}>
        <Show when={imgError() || !coverSrc()}>
          <div class="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400">
            <span class="i-carbon-video text-3xl mb-2 text-slate-500" />
            <span class="text-xs font-medium">视频号内容</span>
            <span class="text-[10px] text-slate-500 mt-1 truncate max-w-full">
              {props.finder.nickname || '精彩视频'}
            </span>
          </div>
        </Show>

        <Show when={!imgError() && coverSrc()}>
          <img
            src={coverSrc()}
            alt={props.finder.desc || props.finder.nickname || '视频号封面'}
            loading="lazy"
            referrerPolicy="no-referrer"
            crossOrigin="anonymous"
            class={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              imgLoaded() ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
          />
        </Show>

        {/* 顶部与底部暗色氛围渐变 */}
        <div class="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[rgba(0,0,0,0.4)] to-transparent pointer-events-none" />
        <div class="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[rgba(0,0,0,0.7)] via-[rgba(0,0,0,0.3)] to-transparent pointer-events-none" />

        {/* 居中微信经典毛玻璃播放三角按钮 */}
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="w-12 h-12 rounded-full bg-[rgba(0,0,0,0.45)] backdrop-blur-md border border-[rgba(255,255,255,0.3)] flex items-center justify-center text-white shadow-xl transition-all duration-300 group-hover:scale-115 group-hover:bg-[rgba(0,0,0,0.6)] group-active:scale-95">
            <Show
              when={!isResolving()}
              fallback={<span class="i-carbon-circle-dash animate-spin text-xl text-white" />}
            >
              <svg class="w-5 h-5 ml-0.5 fill-current text-white drop-shadow-sm" viewBox="0 0 24 24">
                <polygon points="8,5 19,12 8,19" />
              </svg>
            </Show>
          </div>
        </div>

        {/* 右下角：视频时长指示器 */}
        <Show when={formatDuration(props.finder.duration)}>
          <div class="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md text-[11px] font-mono font-medium text-[rgba(255,255,255,0.95)] bg-[rgba(0,0,0,0.6)] backdrop-blur-md border border-[rgba(255,255,255,0.1)] shadow-sm pointer-events-none">
            {formatDuration(props.finder.duration)}
          </div>
        </Show>
      </div>

      {/* 底部作者条幅栏与自动化矩阵互动按钮 */}
      <div class="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-[rgba(30,41,59,0.9)] flex items-center justify-between gap-1.5">
        <div class="flex items-center gap-1.5 min-w-0 flex-1">
          <div class="w-4 h-4 rounded-full bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center shrink-0 shadow-xs">
            <svg class="w-2.5 h-2.5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5" />
              <polygon points="10,8 16,12 10,16" />
            </svg>
          </div>
          <span class="text-[12px] font-semibold text-slate-800 dark:text-slate-200 truncate hover:text-[#576b95] dark:hover:text-[#7d90a9] transition-colors">
            {props.finder.nickname || props.finder.username || '视频号'}
          </span>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          {/* 矩阵防封智能互动快捷触发按钮 */}
          <button
            type="button"
            disabled={marketingStatus().executing || !!marketingStatus().actionDone}
            onClick={handleTriggerMarketing}
            class={`h-6 px-2 rounded-full text-[11px] font-medium flex items-center gap-1 transition-all border-none cursor-pointer shadow-xs ${
              marketingStatus().actionDone
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300'
                : marketingStatus().executing
                ? 'bg-[var(--brand-10)] text-[var(--brand)] animate-pulse'
                : 'bg-[var(--brand-10)] hover:bg-[var(--brand-20)] text-[var(--brand)]'
            }`}
            title="触发旗舰版视频号防封自动化精细互动（智能单视频互斥抽样与仿生完播）"
          >
            <Show
              when={marketingStatus().executing}
              fallback={<span class="i-carbon-flash text-xs" />}
            >
              <span class="i-carbon-circle-dash animate-spin text-xs" />
            </Show>
            <span>{marketingStatus().msg || '矩阵触达'}</span>
          </button>

          <Show when={channelsUrl()}>
            <button
              type="button"
              class="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer border-none shadow-xs"
              onClick={(e) => {
                e.stopPropagation();
                void openExternalUrl(channelsUrl());
              }}
              title="在微信 / 浏览器中打开完整视频号"
            >
              <span class="i-carbon-launch text-[11px]" />
            </button>
          </Show>
        </div>
      </div>

      {/* 弹窗播放器 */}
      <Show when={videoOpen()}>
        <VideoPlayerModal
          open={true}
          url={resolvedVideoUrl() || videoPlayUrl()}
          channelsUrl={channelsUrl()}
          onOpenExternal={() => void openExternalUrl(channelsUrl())}
          onRetry={async () => {
            const raw = props.finder.video_url?.trim();
            if (raw) {
              const res = await resolveSnsVideoUrl(raw);
              if (res) setResolvedVideoUrl(res);
            }
          }}
          poster={coverSrc()}
          title={props.finder.desc || `${props.finder.nickname} 的视频号`}
          onClose={() => setVideoOpen(false)}
        />
      </Show>
    </div>
  );
}
