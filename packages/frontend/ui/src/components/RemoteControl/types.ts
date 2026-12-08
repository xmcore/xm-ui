/**
 * RemoteControl 零部件统一契约定义
 * 严格遵循 docs/standards/ 规范，单文件严格 ≤ 300 行
 */

import type { JSX } from '@solidjs/web';
import type { RemoteTouchMode } from './remoteTouchGestures'

export type RemoteDisplayMode = 'fit' | 'original' | 'stretch'

export type RemoteQualityLevel = 'smooth' | 'balanced' | 'hd' | 'lossless'

export type RemoteChannelMode = 'p2p' | 'relay' | 'lan'

export interface RemoteQualityMetrics {
  /** 往返时延 RTT (ms) */
  rtt: number
  /** 实时帧率 FPS */
  fps: number
  /** 丢包率 (0~100) */
  lossRate: number
  /** 当前连接模式 */
  channel: RemoteChannelMode
  /** 实时分辨率 */
  resolution?: { width: number; height: number }
  /** 当前传输码率 (kbps) */
  bitrateKbps?: number
}

export interface RemoteInputEvent {
  type: 'mousemove' | 'mousedown' | 'mouseup' | 'click' | 'dblclick' | 'contextmenu' | 'scroll' | 'keydown' | 'keyup' | 'shortcut' | 'text'
  /** type='text'：整段文字直接上屏（手机软键盘 / 输入法，保留大小写与中文） */
  text?: string
  /** 相对被控端画面的归一化 X (0.0 ~ 1.0) */
  rx?: number
  /** 相对被控端画面的归一化 Y (0.0 ~ 1.0) */
  ry?: number
  /** 绝对像素 X（备用） */
  x?: number
  /** 绝对像素 Y（备用） */
  y?: number
  /** 鼠标按键: 0=左键, 1=中键, 2=右键 */
  button?: number
  /** 键盘键值 (KeyboardEvent.key) */
  key?: string
  /** 键盘代码 (KeyboardEvent.code) */
  code?: string
  /** 滚轮增量 */
  deltaX?: number
  deltaY?: number
  /** 系统快捷键动作，如 "ctrl_alt_del", "win_d", "alt_tab", "task_mgr" */
  action?: string
}

export interface RemoteToolbarProps {
  /** 当前画质 */
  quality: RemoteQualityLevel
  onQualityChange: (quality: RemoteQualityLevel) => void
  /** 当前画面适应模式 */
  displayMode: RemoteDisplayMode
  onDisplayModeChange: (mode: RemoteDisplayMode) => void
  /** 被控端显示器列表（由 display_catalog 回执填充） */
  displays?: { id: number; name: string; primary?: boolean }[]
  /** 最近连接，供会话中切换被控 */
  peers?: { id: string; label: string; hint?: string }[]
  activePeerId?: string
  onSelectPeer?: (id: string) => void
  /** 当前显示器 ID */
  displayId?: number
  displayCount?: number
  onDisplayChange?: (id: number) => void
  /** 快捷键下发 */
  onSendShortcut: (action: string) => void
  /** 剪贴板双向同步 */
  clipboardSync: boolean
  onToggleClipboardSync: (enabled: boolean) => void
  /** 会话内推送本地剪贴板到被控端（W4） */
  onPushClipboard?: () => void
  /** 会话内发送文件到被控端（W4） */
  onSendFile?: () => void
  /** 会话内感恩互动（heart / muyu / coffee） */
  onSendGratitude?: (gift: 'heart' | 'muyu' | 'coffee') => void
  /** 全屏切换 */
  isFullscreen: boolean
  onToggleFullscreen: () => void
  /** 断开连接回调 */
  onDisconnect: () => void
  /** 触屏操控模式（传入 onTouchModeChange 后移动端控制坞显示切换键） */
  touchMode?: RemoteTouchMode
  onTouchModeChange?: (mode: RemoteTouchMode) => void
  /** 移动端控制坞的软键盘 / 组合键输出（不传则隐藏键盘入口） */
  onInputEvent?: (event: RemoteInputEvent) => void
  /** 收起工作台回到宿主页面（会话保持）；不传则不显示 */
  onMinimize?: () => void
  /** 工具栏「画面/声音/隐身」下拉面板是否展开 */
  sessionSettingsOpen?: boolean
  onToggleSessionSettings?: () => void
  /** 由产品注入的面板内容（通常为 RemoteArtifactBar embedded） */
  sessionSettingsPanel?: JSX.Element
  /** 额外的操作插槽 */
  class?: string
}

export interface RemoteCanvasProps {
  /** 远端视频流 (WebRTC MediaStream) */
  stream?: MediaStream | null
  /** 或者二进制静态帧图像数据 (JPEG/WebP Uint8Array / Blob / DataURL) */
  frameData?: Uint8Array | Blob | string | null
  /** 显示模式，默认 'fit' */
  displayMode?: RemoteDisplayMode
  /** 真实分辨率（宽/高） */
  targetWidth?: number
  targetHeight?: number
  /** 用户鼠标与键盘操作事件上报回调 */
  onInputEvent?: (event: RemoteInputEvent) => void
  /** 是否允许键盘鼠标控制（若为只读观摩模式设为 false） */
  interactive?: boolean
  /** 网络质量指标（传入则在左下角渲染 HUD 悬浮指示） */
  metrics?: RemoteQualityMetrics | null
  /** 顺风耳：是否播放远端系统声音（默认静音） */
  audioEnabled?: boolean
  /** 远端声音播放音量 0~1（默认 0.8） */
  volume?: number
  /** 触屏操控模式，默认 'direct'（点哪里就点哪里）；'trackpad' 为触控板模式 */
  touchMode?: RemoteTouchMode
  class?: string
}
