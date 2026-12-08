/**
 * vinylDetach — 唱片「长按拖到桌面」的驱动注册表（@xmcore/ui 侧只定义契约，不依赖桌面壳）。
 *
 * 真正的拖出实现在 `@xm/pet-drag/ui` 的 `installVinylDesktopDetach()`：产品主窗口启动时调用一次，
 * 之后所有 `<VinylDisc>` 自动具备长按拖出 / 拖回能力；未安装驱动（Web、H5）时唱片行为完全不变。
 */
import { createSignal } from '../../utils/solidCompat';

/** 桌面悬浮会话的 kind：叠加层据此用通用唱片渲染 */
export const VINYL_DETACH_KIND = 'xm-vinyl';

/** 长按成立（唱片抬起）时从唱片元素冒泡派发：同处的滑动切歌等手势应监听并取消自己（与 @xm/pet-drag longPress 同名） */
export const DETACH_ARMED_EVENT = 'xm-detach-armed';
/** 真正开始拖出时派发：「长按不动」类功能（长按进入星图）据此取消计时 */
export const DETACH_DRAG_START_EVENT = 'xm-detach-dragstart';
/** 叠层首帧已接住，或拖出失败退回。侧栏拖放据此才拆掉跟手影子。 */
export const DETACH_REVEALED_EVENT = 'xm-detach-revealed';

export type VinylDetachState = 'docked' | 'armed' | 'pending' | 'detached' | 'returning';

/** 拖到桌面后悬浮件上追加的操作按钮（悬停显示）；单击 / 双击始终沿用唱片自身的 onClick / onDblClick */
export interface VinylDetachAction {
  key: string;
  /** UnoCSS 图标类名，如 `i-carbon-skip-forward-filled` */
  icon: string;
  label: string;
  onAction: () => void;
}

/** 随会话同步到桌面悬浮件的可序列化外观数据 */
export interface VinylDetachPayload {
  id?: string;
  title?: string;
  artist?: string;
  coverUrl?: string;
  fallbackCoverUrl?: string;
  isPlaying: boolean;
  variant?: 'large' | 'medium' | 'small' | 'mini';
  interactive?: boolean;
  enableParticles?: boolean;
  enableFirepower?: boolean;
  particleEffect?: string;
  particleColor?: string;
  colors?: string[];
  currentLyricText?: string;
  /** 音频：桌面唱片粒子；视频：桌面小窗播画面 */
  mediaMode?: 'audio' | 'video';
  /** 本地视频绝对路径（桌面叠加层走 stream.localhost，与主播放器一致） */
  videoPath?: string;
  /** 与主窗 `<video src>` 完全一致（由产品注入，桌面端禁止另起炉灶拼 URL） */
  videoPlayUrl?: string;
  videoVolume?: number;
  videoMuted?: boolean;
  videoPlaybackRate?: number;
  playbackTime?: number;
  playbackDuration?: number;
  actions: Array<{ key: string; icon: string; label: string }>;
  /** 由驱动补充：悬浮唱片直径与拖出时的容器宽度（CSS px），用于缩放换算 */
  discSize?: number;
  baseWidth?: number;
}

export interface VinylDetachBinding {
  /** 唱片本体元素（用于取矩形） */
  getElement: () => HTMLElement | undefined;
  getPayload: () => VinylDetachPayload;
  /** 悬浮件上的操作回传：`click` / `dblclick` / 自定义 key */
  onAction: (action: string) => void;
  onState: (state: VinylDetachState) => void;
  /** 交接给叠加层前，本地唱片的跟手位移（CSS px） */
  onOffset: (dx: number, dy: number) => void;
}

export interface VinylDetachHandle {
  onPointerDown: (e: PointerEvent) => void;
  /** 外观数据变化后同步给桌面悬浮件；优先传入 compute 阶段快照，避免 apply 内再读 props */
  sync: (payload?: VinylDetachPayload) => void;
  recall: () => void;
  dispose: () => void;
}

export type VinylDetachDriver = (binding: VinylDetachBinding) => VinylDetachHandle;

/** 由 `@xm/pet-drag/ui` 安装：返回当前桌面上所有唱片悬浮会话 id 集合 */
export type VinylDetachReconcile = () => Promise<ReadonlySet<string>>;

const [driver, setDriver] = createSignal<VinylDetachDriver | null>(null);
const [reconcile, setReconcile] = createSignal<VinylDetachReconcile | null>(null);

let sharedDesktopSessionIds: Promise<ReadonlySet<string>> | null = null;

/** 产品已按曲目 id 接管拖出后的单击（如音乐会话中枢）。未接管时单击仍走唱片原来的 onClick。 */
let detachedClickOwned = false;

export function claimVinylDetachClickOwner(): void {
  detachedClickOwned = true;
}

export function vinylDetachClickOwned(): boolean {
  return detachedClickOwned;
}

/** 当前已安装的拖出驱动（响应式）；未安装返回 null */
export const vinylDetachDriver = driver;

/** 安装 / 卸载（传 null）拖出驱动；返回卸载函数 */
export function registerVinylDetachDriver(next: VinylDetachDriver | null): () => void {
  setDriver(() => next);
  return () => {
    if (driver() === next) setDriver(() => null);
  };
}

export function registerVinylDetachReconcile(next: VinylDetachReconcile | null): () => void {
  setReconcile(() => next);
  sharedDesktopSessionIds = null;
  return () => {
    if (reconcile() === next) setReconcile(() => null);
    sharedDesktopSessionIds = null;
  };
}

function loadDesktopVinylSessionIds(): Promise<ReadonlySet<string>> {
  const fn = reconcile();
  if (!fn) return Promise.resolve(new Set());
  if (!sharedDesktopSessionIds) {
    sharedDesktopSessionIds = fn().catch(() => new Set<string>()).finally(() => {
      queueMicrotask(() => {
        sharedDesktopSessionIds = null;
      });
    });
  }
  return sharedDesktopSessionIds;
}

/** 同一帧内多次挂载槽位时合并为一次 snapshot 查询 */
export function vinylDetachShouldReconcile(trackId: string | undefined): Promise<boolean> {
  const id = trackId?.trim();
  if (!id) return Promise.resolve(false);
  const sid = `${VINYL_DETACH_KIND}:${id}`;
  return loadDesktopVinylSessionIds().then((set) => set.has(sid));
}

export { VinylDetachSlot, type VinylDetachSlotProps } from './VinylDetachSlot';
