import type { JSX } from '@solidjs/web';

import type { VideoOverflowAction } from './VideoControlsOverflow';
import type { VideoEpisodeItem, VideoEpisodeListData } from './VideoEpisodeTypes';
import type { VideoEpisodeDrawerExtraTab } from './VideoEpisodeDrawer';

export type { VideoEpisodeItem, VideoEpisodeListData };

/**
 * 片头片尾智能跳过契约（全生态播放器通用）
 *
 * 由调用方（如 `@xm/media-credits`）注入，播放器只负责执行与提示，不含任何识别算法。
 */
export interface VideoSkipPoints {
  /** 起播后直接跳到该秒（片头跳过） */
  introEnd?: number;
  /** 播放到该秒时立即切下一集（片尾跳过） */
  outroStart?: number;
  /** 片尾提前量（秒），默认 2；到点即回调 onOutroReached */
  outroLeadSeconds?: number;
  /** 片尾到点回调，通常接"切下一集" */
  onOutroReached?: () => void;
  /** 用户点"撤销跳过"时回调 */
  onUndo?: (kind: 'intro' | 'outro') => void;
}

export interface VideoControlsProps {
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  speed: number;
  progress: number;
  visible: boolean;
  poster?: string;
  title?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  onTogglePlayMode?: () => void;
  isFullscreen?: boolean;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrevEpisode?: () => void;
  onNextEpisode?: () => void;
  onTogglePlay: () => void;
  onSeek: (percent: number) => void;
  onSeekRelative: (seconds: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleFullscreen?: () => void;
  customActionsSlot?: JSX.Element;
  customLeftSlot?: JSX.Element;
  /** 控制条已折叠成三个点时，并入左右菜单，不再在点旁边再排图标 */
  leftOverflowActions?: VideoOverflowAction[];
  rightOverflowActions?: VideoOverflowAction[];
  /** 铺开时与快进、倍速、音量、全屏合并后对半排到左右 */
  sideToolItems?: JSX.Element[];
  /** 进度条上方信息。原来放歌词的位置，主页用来放作者和文案 */
  metaSlot?: JSX.Element;
  /** 与主窗 `<video src>` 一致，拖到桌面后播同一路画面 */
  detachSrc?: string;
  /** 桌面会话 id。预览里用素材 id，避免同一条视频再点时从头播 */
  detachId?: string;
}

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  title?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  onTogglePlayMode?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrevEpisode?: () => void;
  onNextEpisode?: () => void;
  customActionsSlot?: JSX.Element;
  customLeftSlot?: JSX.Element;
  leftOverflowActions?: VideoOverflowAction[];
  rightOverflowActions?: VideoOverflowAction[];
  sideToolItems?: JSX.Element[];
  /** 进度条上方信息，见 VideoControlsProps.metaSlot */
  metaSlot?: JSX.Element;
  /** 图集：透明舞台，底栏仍在，不播视频 */
  still?: boolean;
  /** 失败时不盖错误层，交给调用方换地址或留在封面上 */
  silentError?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  class?: string;
  /** 画面相对窗口。contain 完整放进容器，cover 铺满裁切。默认 contain */
  fit?: 'contain' | 'cover';
  /** 解码出画面宽高后回调，预览舞台按真实比例收紧，避免竖屏被锁进 16:9 黑框 */
  onIntrinsicSize?: (width: number, height: number) => void;
  crossOrigin?: 'anonymous' | 'use-credentials';
  onEnded?: () => void;
  onError?: (e: Event) => void;
  onRetry?: () => void;
  /** 仅视频号等专属场景；普通本地文件播放勿传 */
  channelsUrl?: string;
  onOpenExternal?: () => void;
  /** 配合 onOpenExternal 的通用按钮文案（无 channelsUrl 时使用） */
  externalActionLabel?: string;
  errorTitle?: string;
  errorDescription?: string;
  /** 边下边播：片头未就绪时自动缓冲重试，对齐迅雷「先加载再播」 */
  progressiveWait?: boolean;
  onPlayStateChange?: (playing: boolean) => void;
  /** 播放进度（秒）；边下边播可据此滑动追窗 */
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  /** 用户拖动/相对跳转后的目标秒数 */
  onSeekPosition?: (currentTime: number, duration: number) => void;
  /** 原生 video 行内样式（如特权画质滤镜） */
  videoStyle?: JSX.CSSProperties;
  /** 断点续播存储键（localStorage）；与 resumeAtSeconds 取较大值 */
  playbackMemoryKey?: string;
  /** 云端/业务侧续播秒数（可选） */
  resumeAtSeconds?: number;
  /** 文件预览登记身份，桌面唱片回控这一份播放器 */
  playbackKey?: string;
  /** hls.js 配置装饰器：业务侧可注入统一缓存或请求拦截器 */
  decorateHlsConfig?: (config: Record<string, any>) => Record<string, any>;
  /** 桌面小窗：只留画面和暂停 Logo，底栏交给外面的播控条 */
  stage?: boolean
  /** 只留画面。播放暂停交给外面那一条播控，单击不自己改播放态 */
  bare?: boolean
  /** 舞台静音，声音留在主窗口 */
  silent?: boolean
  /** 暂停时盖上的产品 Logo SVG；缺省按当前产品加载 */
  pauseLogo?: string
  /** 舞台跟主窗口的播放状态与进度 */
  externalPlaying?: boolean
  externalTime?: number
  onStageClick?: () => void
  /** 舞台首帧，桌面叠层据此结束 pending */
  onSurfaceReady?: () => void
  /** 片头片尾智能跳过：由调用方注入跳过点，播放器负责执行与可撤销提示 */
  skipPoints?: VideoSkipPoints
}

export interface VideoPlayerModalProps {
  open: boolean;
  url: string;
  title?: string;
  poster?: string;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  onTogglePlayMode?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrevEpisode?: () => void;
  onNextEpisode?: () => void;
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** 仅视频号等专属场景；普通本地文件播放勿传 */
  channelsUrl?: string;
  onOpenExternal?: () => void;
  externalActionLabel?: string;
  errorTitle?: string;
  errorDescription?: string;
  /** 边下边播：片头未就绪时自动缓冲重试 */
  progressiveWait?: boolean;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onSeekPosition?: (currentTime: number, duration: number) => void;
  onClose: () => void;
  onError?: (e: Event) => void;
  onRetry?: () => void;
  /** 多集列表：右侧 hover 小三角展开选集抽屉 */
  episodes?: VideoEpisodeListData;
  onSelectEpisode?: (path: string) => void;
  episodeDrawerExtraTab?: VideoEpisodeDrawerExtraTab;
  customActionsSlot?: JSX.Element;
  videoStyle?: JSX.CSSProperties;
  playbackMemoryKey?: string;
  resumeAtSeconds?: number;
  /** hls.js 配置装饰器：业务侧可注入统一缓存或请求拦截器 */
  decorateHlsConfig?: (config: Record<string, any>) => Record<string, any>;
}
