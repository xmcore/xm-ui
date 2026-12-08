/**
 * 远控「三法宝」主舞台类型契约
 * 千里眼（画面）/ 顺风耳（声音）/ 照妖镜（隐身），单 WebGL 上下文统一渲染。
 */
import type { AssistVisualMode } from '../RemoteStarMap/types'

export type RemoteArtifactKey = 'eye' | 'ear' | 'mirror'

export type RemoteQualityLevel = 'smooth' | 'balanced' | 'hd' | 'lossless'

/** 舞台当前应呈现的法宝实时状态（由产品层下发，驱动材质 / 动效） */
export interface RemoteArtifactStageState {
  /** 会话视觉态：空闲 / 待命被控 / 连接中 / 已接通 */
  mode: AssistVisualMode
  /** 品牌主色（十六进制），注入法宝金属高光 */
  brandColor: string
  /** 千里眼：当前画质档位（环转速 / 虹膜锐度） */
  quality: RemoteQualityLevel
  /** 顺风耳：是否开启声音 */
  audioEnabled: boolean
  /** 顺风耳：实时音量电平 0~1（驱动声波环振幅） */
  audioLevel: number
  /** 照妖镜：隐身是否生效（镜面显影 / 隐没） */
  veilActive: boolean
  /** 已接通时的远端画面（贴入千里眼瞳孔） */
  remoteStream?: MediaStream | null
  /** 低功耗：暂停渲染循环 */
  paused?: boolean
}

/** 投影到屏幕的法宝锚点（供 HTML 标签层定位，范围 0~1） */
export interface RemoteArtifactAnchor {
  key: RemoteArtifactKey
  /** 名称标签点（主体下方） */
  x: number
  y: number
  /** 主体中心 */
  cx: number
  cy: number
  /** 主体在屏幕上的直径，占视口宽度的比例。占位圆必须用它，而不是另写一个小图标 */
  span: number
  /** 是否在相机正面可见 */
  visible: boolean
}

export interface RemoteArtifactStageCallbacks {
  /** 悬停法宝（null = 离开） */
  onHover?: (key: RemoteArtifactKey | null) => void
  /** 点击聚焦法宝；传 null 表示退回全景 */
  onFocus?: (key: RemoteArtifactKey | null) => void
  /** 滚轮快调：千里眼=画质档位增量，顺风耳=音量增量，照妖镜=切换 */
  onWheelAdjust?: (key: RemoteArtifactKey, direction: 1 | -1) => void
  /** 法宝屏幕锚点更新（用于 HTML 标签层） */
  onAnchors?: (anchors: RemoteArtifactAnchor[]) => void
  /** 按下法宝（长按拖出与单击聚焦共用这一下） */
  onArtifactPointerDown?: (key: RemoteArtifactKey, event: PointerEvent) => void
  /** 首帧已画到画布（桌面拖出接力回执） */
  onReady?: () => void
}

/** 仅保留操作提示；主界面不再展示典故名称 */
export const ARTIFACT_LABELS: Record<RemoteArtifactKey, { name: string; hint: string }> = {
  eye: { name: '画面', hint: '滚轮切换画质挡位' },
  ear: { name: '声音', hint: '滚轮调节音量' },
  mirror: { name: '隐身', hint: '滚轮切换隐身' },
}

export const QUALITY_ORDER: RemoteQualityLevel[] = ['smooth', 'balanced', 'hd', 'lossless']
