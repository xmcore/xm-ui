/// VideoCard — 全生态统一视频预览卡片零件 · 支持首帧异步提取与全屏弹窗播放 (≤ 300 行)
import { createMemo, Show, Component } from 'solid-js';
import { Checkbox } from '../Checkbox';
import { VideoPlaybackProgress } from '../VideoPlaybackProgress';
import { filePreview } from '../FilePreview';
import type { VideoCardProps } from './types';
import { VideoCardDetachSlot } from './VideoCardDetachSlot';
import { VIDEO_CARD_FMT_COLOR } from './helpers';
import { useVideoCardThumbnail } from './useVideoCardThumbnail';

export const VideoCard: Component<VideoCardProps> = (props) => {
  let cardRef: HTMLDivElement | undefined;

  const resolvedPath = createMemo(() => props.filePath || props.entry?.path || '');
  const { resolvedSource, thumbnail } = useVideoCardThumbnail({
    getPath: resolvedPath,
    getPreviewUrl: () => props.previewUrl,
    getCoverUrl: () => props.coverUrl,
    getCardRef: () => cardRef,
  });
  const resolvedName = createMemo(() => {
    if (props.fileName) return props.fileName;
    if (props.title) return props.title;
    if (props.entry?.name) return props.entry.name;
    const p = resolvedPath();
    return p ? p.split(/[/\\]/).pop() || '' : '';
  });

  const resolvedExt = createMemo(() => {
    if (props.entry?.extension) return String(props.entry.extension).toLowerCase();
    const name = resolvedName();
    const lastDot = name.lastIndexOf('.');
    return lastDot > 0 ? name.substring(lastDot + 1).toLowerCase() : 'mp4';
  });

  const resolvedSize = createMemo(() => {
    if (props.sizeDisplay) return props.sizeDisplay;
    if (props.entry?.size_display) return props.entry.size_display;
    const bytes = props.fileSize ?? props.entry?.size;
    if (!bytes || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  });

  const handlePlay = (e?: MouseEvent) => {
    e?.stopPropagation();
    const p = resolvedPath();
    const playUrl = resolvedSource() || p;
    if (!playUrl) return;
    if (props.onVideoPlay) {
      props.onVideoPlay(p || playUrl);
    } else {
      filePreview.open({
        filename: resolvedName(),
        url: playUrl,
        fileType: 'video',
      });
    }
  };

  const isCompact = () => Boolean(props.compact);
  const isInvalid = () => Boolean(props.invalid);
  const showOverlayActions = () =>
    Boolean(props.actions) && (props.hideDetails === true || isCompact());
  const detachAppearance = () => ({
    id: resolvedPath(),
    title: resolvedName(),
    coverUrl: thumbnail() || props.coverUrl || undefined,
    mediaMode: 'video' as const,
    videoPath: resolvedPath(),
    videoPlayUrl: resolvedSource(),
    isPlaying: Boolean(props.isPlaying),
    playbackTime: props.playbackTime,
    playbackDuration: props.playbackDuration,
    variant: 'small' as const,
  });

  const cardBody = (
    <div
      ref={cardRef}
      data-select-key={resolvedPath()}
      class={`video-card group relative flex flex-col bg-white rounded-xl overflow-hidden cursor-pointer select-none transition-all duration-200 border ${
        props.isPlaying
          ? 'ring-2 ring-[var(--brand,#07c160)] border-transparent shadow-sm'
          : props.isSelected
          ? 'ring-2 ring-[var(--brand,#07c160)] border-[var(--brand,#07c160)] shadow-sm'
          : props.isActive
          ? 'ring-2 ring-[var(--brand,#07c160)] border-[var(--brand,#07c160)] shadow-sm'
          : 'border-gray-200 hover:border-[var(--brand,#07c160)] hover:shadow-xs'
      } ${props.heightClass || (isCompact() ? 'h-[160px]' : '')} ${props.class || ''}`}
      onClick={() => {
        const p = resolvedPath();
        if (props.onSelect) props.onSelect(p);
        else if (props.onClick) props.onClick(p);
        else if (isInvalid()) props.onInvalidClick?.(p);
        else handlePlay();
      }}
      onDblClick={(e) => {
        const p = resolvedPath();
        if (props.onDblClick) props.onDblClick(p);
        else if (isInvalid()) props.onInvalidClick?.(p);
        else handlePlay(e);
      }}
      onContextMenu={(e) => props.onContextMenu?.(e, resolvedPath())}
    >
      {/* 视频第一帧封面展示区域 */}
      <div class={`relative w-full overflow-hidden flex items-center justify-center bg-[#111827] ${
        isCompact() ? 'flex-1 min-h-0' : 'aspect-video bg-[#f3f4f6]'
      }`}>
        <Show when={props.selectable}>
          <div
            class="absolute top-1.5 right-1.5 z-20"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <Checkbox
              checked={Boolean(props.isSelected)}
              onChange={() => props.onToggleSelect?.(resolvedPath())}
            />
          </div>
        </Show>
        <Show
          when={thumbnail()}
          fallback={
            <Show
              when={resolvedSource() && !isInvalid()}
              fallback={
                <div class="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-gray-500">
                  <span class={isInvalid() ? 'i-carbon-warning-alt text-xl text-amber-400' : 'i-carbon-video text-xl animate-pulse'} />
                </div>
              }
            >
              <video
                src={resolvedSource()}
                preload="metadata"
                muted
                playsinline
                class="w-full h-full object-cover pointer-events-none"
              />
            </Show>
          }
        >
          <img
            src={thumbnail()!}
            alt={resolvedName()}
            class={`w-full h-full object-cover transition-transform duration-300 ${isInvalid() ? 'opacity-55 grayscale-[55%]' : 'group-hover:scale-105'}`}
            loading="lazy"
          />
        </Show>

        {/* 左上角播放状态 / 格式徽章 */}
        <div class="absolute top-1.5 left-1.5 flex items-center gap-1 z-10 pointer-events-none">
          <Show when={props.showBadge !== false}>
            <span
              class="px-1.5 py-0.2 rounded text-[9px] font-bold tracking-wider uppercase text-white shadow-xs"
              style={{ background: VIDEO_CARD_FMT_COLOR[resolvedExt()] || 'var(--brand,#07c160)' }}
            >
              {resolvedExt()}
            </span>
          </Show>
          <Show when={isInvalid()}>
            <span class="px-1.5 py-0.2 rounded text-[9px] font-bold tracking-wider text-white bg-amber-500 shadow-xs">
              {props.invalidLabel || '已失效'}
            </span>
          </Show>
        </div>

        {/* 右上角操作区（仅 hideDetails / compact，避免与底部 actions 重复） */}
        <Show when={showOverlayActions()}>
          <div
            class="absolute top-1.5 right-1.5 z-20 flex items-center gap-1"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {props.actions}
          </div>
        </Show>

        {/* 底部渐变半透明信息栏 */}
        <div class="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[rgba(0,0,0,0.85)] to-transparent flex items-end justify-between gap-2 px-2 pb-0.5 z-10 pointer-events-none">
          <span class="text-[9.5px] text-white font-medium truncate flex-1 min-w-0" title={resolvedName()}>
            {resolvedName()}
          </span>
          <Show when={resolvedSize()}>
            <span class="text-[8.5px] text-gray-300 font-mono font-medium ml-auto shrink-0">
              {resolvedSize()}
            </span>
          </Show>
        </div>

        {/* 播放热区仅落在圆钮上，避免全屏遮罩抢掉右上角自定义 actions 的点击 */}
        <Show when={!isInvalid()}>
          <div class="absolute inset-0 flex items-center justify-center transition-all duration-200 z-15 pointer-events-none">
            <div
              class="w-8 h-8 rounded-full bg-[rgba(0,0,0,0.55)] group-hover:bg-white text-white group-hover:text-[var(--brand,#07c160)] flex items-center justify-center shadow-md transform scale-95 group-hover:scale-110 transition-all duration-200 backdrop-blur-xs pointer-events-auto cursor-pointer"
              onClick={handlePlay}
              onPointerDown={(e) => e.stopPropagation()}
              title="点击全屏预览播放短视频"
            >
              <span class="i-carbon-play-filled-alt text-base ml-0.5" />
            </div>
          </div>
        </Show>
      </div>

      {/* 下半部详情控制栏（仅非 hideDetails 模式显示，去除与画面底部重复的标题） */}
      <Show when={!props.hideDetails && !isCompact()}>
        <div class="px-2.5 py-2 flex flex-col gap-1 bg-white">
          <Show when={props.playbackDurationLabel || typeof props.playbackDuration === 'number'}>
            <VideoPlaybackProgress
              class="w-full" percent={props.playbackPercent ?? 0}
              currentTime={props.playbackTime} duration={props.playbackDuration}
              positionLabel={props.playbackPositionLabel} durationLabel={props.playbackDurationLabel}
            />
          </Show>
          <div
            class="flex items-center justify-between text-[11px] text-gray-500 pt-0.5"
            onPointerDown={(e) => props.actions && e.stopPropagation()}
          >
            <span class={`truncate max-w-[130px] font-mono text-[10.5px] ${isInvalid() ? 'text-amber-600 font-sans font-medium' : ''}`}>
              {isInvalid() ? '源文件已不存在' : (props.entry?.modified ? new Date(props.entry.modified).toLocaleDateString() : '点击播放')}
            </span>
            <Show when={props.actions} fallback={<span class="text-[10px] text-gray-400">{isInvalid() ? '无法播放' : '点击全屏播放'}</span>}>
              {props.actions}
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );

  if (props.detachable === false || isInvalid()) return cardBody;

  return (
    <VideoCardDetachSlot
      appearance={detachAppearance}
      onClick={() => handlePlay()}
      onDblClick={() => handlePlay()}
    >
      {cardBody}
    </VideoCardDetachSlot>
  );
};

export default VideoCard;
