import { LangEntry } from './layout/LangSwitcher';
// i18n 兼容类型
export interface LangInfo {
  code: string
  name: string
  dir?: 'ltr' | 'rtl'
}

export interface CountryGroup {
  country: string
  flag: string
  languages: LangInfo[]
}

export const COUNTRY_LANGUAGES: CountryGroup[] = [
  { country: '中国', flag: 'cn', languages: [
    { code: 'zh', name: '简体中文' }
  ]},
]

// ═══ 兼容旧 @xmcore/ui ═══
// 以下导出保持旧代码兼容性

export { initTheme, isDark, toggleTheme, theme } from '@xmcore/theme'

export const ALL_LANGUAGES: LangInfo[] = COUNTRY_LANGUAGES.flatMap(c => c.languages)

export function findLangInfo(code: string): LangInfo | undefined {
  return ALL_LANGUAGES.find(l => l.code === code)
}

export function findCountryByLang(code: string): CountryGroup | undefined {
  return COUNTRY_LANGUAGES.find(c => c.languages.some(l => l.code === code))
}

export function flagUrl(cc: string): string {
  return `https://flagcdn.com/24x18/${cc}.png`
}

export * from './components/FloatingActionGroup'
export { useTableCrud, type TableCrudOptions } from './hooks/useTableCrud'
export {
  useDragSort,
  createDragSort,
  type DragSortOptions,
  type DragSortReturn,
  type DragItemProps,
  type DragHandleProps,
  type DropPosition
} from './hooks/useDragSort'
export { DragSortHandle, type DragSortHandleProps } from './components/DragSort'
export {
  useCardDrag,
  useCardSortList,
  cardDragService,
  VIP_TIER_PRIORITY,
  getTierPriority,
  sortItemsByDefaultTier,
  type CardDragPayload,
  type CardDragItemProps,
  type CardDragHandleProps,
  type CardDragReturn,
  type UseCardSortListOptions,
  type UseCardSortListReturn,
  type CardVipTier,
} from './hooks/useCardDrag'

/** 供 LangSwitcher 组件使用的语言条目列表（从国家分组转换而来） */
export { XmProDashboard } from './components/XmProDashboard'
export { XmProImportExport } from './components/XmProImportExport'
export { XmProPermissions } from './components/XmProPermissions'
export { XmProWorkflow } from './components/XmProWorkflow'
export { XmProSettings } from './components/XmProSettings'
export { XmProFileGallery } from './components/XmProFileGallery'
export { XmProNotificationCenter } from './components/XmProNotificationCenter'
export { XmProOnboarding } from './components/XmProOnboarding'
export { XmProFeedbackHelp } from './components/XmProFeedbackHelp'
export { XmProSubscriptionBilling } from './components/XmProSubscriptionBilling'

export { XmProSecurityCenter } from './components/XmProSecurityCenter'
export { XmProLocalizationManager } from './components/XmProLocalizationManager'
export { XmProMarketingCampaign } from './components/XmProMarketingCampaign'
export { XmProAsyncExport } from './components/XmProAsyncExport'
export { XmProOrgSelector } from './components/XmProOrgSelector'
export { XmProAuditDiff } from './components/XmProAuditDiff'
export { VoiceWave, type VoiceWaveProps } from './components/VoiceWave'
export { ChatConversation, type ChatConversationProps, type ChatMessage } from './components/ChatConversation'
export { FlowTopology, type FlowTopologyProps, type TopologyNode, type TopologyEdge } from './components/FlowTopology'
export { Gantt, type GanttProps, type GanttTask } from './components/Gantt'
export { PromptEditor, type PromptEditorProps, type PromptVariable } from './components/PromptEditor'
export { GestureLock, type GestureLockProps } from './components/GestureLock'
export { SwipeAction, type SwipeActionProps } from './components/SwipeAction'
export { MessageBell, type MessageItem } from './components/MessageCenter'
export { playNotificationSound, isDndActive, type SoundType } from './components/MessageCenterUtils'
export { BackTop, BackTop as ScrollToTop, type BackTopProps } from './components/BackTop'
export {
  registerKeyboardPetProvider,
  getKeyboardPetProvider,
  type KeyboardPetProviderRenderProps,
  type KeyboardPetProviderRenderer,
} from './components/KeyboardPetRegistry'
export { ScreenSelector } from './components/ScreenSelector'
export { LicensePlatePicker, type LicensePlatePickerProps } from './components/LicensePlatePicker'
export { ScratchCard, type ScratchCardProps } from './components/ScratchCard'
export { OTPCode, type OTPCodeProps } from './components/OTPCode'
export { TinderSwipe, type TinderSwipeProps, type TinderCard } from './components/TinderSwipe'
export { Heatmap, type HeatmapProps, type HeatmapItem } from './components/Heatmap'
export { OrgChart, type OrgChartProps, type OrgNode } from './components/OrgChart'
export {
  ImmersiveBackdrop,
  useImmersiveBackdrop,
  setImmersiveBackdrop,
  clearImmersiveBackdrop,
  currentBackdrop,
  backdropHeight,
  type ImmersiveBackdropProps,
  type ImmersiveBackdropConfig,
} from './components/ImmersiveBackdrop'
