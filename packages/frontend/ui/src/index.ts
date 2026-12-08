/**
 * @xmcore/ui — XM UI 组件库
 *
 * 核心组件 + 表单引擎，全部基于 SolidJS + UnoCSS + CSS Variables。
 * 遵循 300 行架构解耦死锁规则，由内部子模块按需聚合导出。
 */

import './utils/solidEventSanitizer';
import './utils/clusterAudioGuardian';
export {
  requestEcosystemPermission,
  isEcosystemPermissionAuthorized,
  setEcosystemPermissionAuthorized,
  installClusterPermissionGuardian,
  type XmPermissionKind,
} from './utils/clusterPermissionGuardian';
export {
  EcosystemPermissionCard,
  ECOSYSTEM_PERMISSION_META,
  type EcosystemPermissionCardProps,
  type PermissionMeta,
} from './components/EcosystemPermissionCard';

export * from './exports/components'
export * from './exports/canvasui'
export * from './compat-index'
export { MobileHeader, type MobileHeaderProps } from './layout/MobileHeader'
export { MobileTabBar, type MobileTabBarProps, type MobileTabBarItem } from './layout/MobileTabBar'
export { MobileMoreSheet, type MobileMoreSheetProps, type MobileMoreSheetItem } from './layout/MobileMoreSheet'
export { PortalTopNav, type PortalTopNavProps, type PortalNavItem } from './layout/PortalTopNav'
export {
  PageScaffold,
  PageScaffoldBody,
  PageScaffoldHeader,
  useResolvedBackdropImage,
  HeaderFilterDock,
  HeaderBackdropLayer,
  HeaderBackdropPicker,
  readStoredBackdrop,
  writeStoredBackdrop,
  usePageScaffold,
  measureSafeAreaInsets,
  detectMobileLandscape,
  supportsHoverPointer,
  analyzeBackdropBrightness,
  compressBackdropImage,
  type SafeAreaInsets,
  type HeaderBackdropMode,
  type HeaderBackdropTheme,
  type HeaderBackdropConfig,
  type HeaderFilterConfig,
  type PageScaffoldHeaderConfig,
  type PageScaffoldProps,
  type ScaffoldContextValue,
} from './layout/PageScaffold'
export { XmRouter, Route, A, Navigate, useSafeNavigate, useSafeParams, resolveAppHref, type XmRouterProps } from './components/XmRouter'
export { commonZh } from './utils/i18nCompat'
export { listDirectorySingleFlight, invalidateDirListCache } from './utils/dirListClient'
export { GlassProvider, useGlass, setXmSurface, type XmSurface } from './contexts/GlassContext'


export { arrayEqual, shallowEqual } from '@xmcore/utils'
export { CHINA_MAP_PROVINCES, type ChinaMapProvince } from './data/china-map-shapes'
export { Room3DViewport, type Room3DViewportProps, type Room3DItem } from './components/Room3DViewport'
export { QuizLockChallenge, type QuizLockChallengeProps, type QuizLockType } from './components/QuizLockChallenge'
export { MarketTradeCard, type MarketTradeCardProps, type MarketItemRarity } from './components/MarketTradeCard'
export { ProximityPairHud, type ProximityPairHudProps, type ProximityChannelMode } from './components/ProximityPairHud'
export {
  saveNativeFileDialog,
  openNativeFileDialog,
  pickBrowserFile,
  useEditorShortcuts,
  type SaveFileDialogOptions,
  type OpenFileDialogOptions,
  type EditorShortcutsOptions,
  type FileDialogFilter,
} from './utils/fileDialog'

// hapticAudio 依赖 @xm/soundkit-synth（内部私有包），已移入 @xmcore/ui/ecosystem

// ═══ 社交大数据 3D 动态画像星云 ═══
// PersonaGalaxy3D 依赖 three.js（可选 peer），已移入子路径入口 '@xmcore/ui/fx'

// ═══ 选项卡本地缓存持久化 ═══
export {
  getTabRoutePath,
  getTabAutoStorageKey,
  getStoredTab,
  setStoredTab,
} from './utils/tabStorage';

// ═══ 跨渠道通用连接与探测公共零件 (OneBot/QQ/WeChat/WhatsApp) ═══
export {
  ChannelProbeBanner,
  ChannelQrScanCard,
  AdvancedChannelConfig,
  type ChannelProbeInfo,
  type ChannelProbeBannerProps,
  type ChannelQrScanCardProps,
  type AdvancedChannelConfigProps,
} from './components/ChannelConnector';

// ═══ 全生态通用沟通调性与俏皮话风格选择器 ═══
export {
  ToneStylePicker,
  DEFAULT_TONE_OPTIONS,
  type ToneStylePickerProps,
  type ToneStyleOption,
  type ToneStyleKey,
  type ToneValue,
} from './components/ToneStylePicker';

// ═══ 行业专属代表人物原型矩阵与所见即所得试听卡片 ═══
export {
  IndustryArchetypeCard,
  INDUSTRY_ARCHETYPES,
  matchRecommendedArchetypeId,
  type ArchetypeItem,
  type IndustryArchetypeCardProps,
} from './components/IndustryArchetypeCard';

// ═══ 开源技能 (Skill) 与插件扩展市场模态框 ═══
export {
  SkillStoreModal,
  BUILTIN_SKILLS,
  parseSkillMarkdownText,
  type SkillItem,
  type SkillStoreModalProps,
} from './components/SkillStoreModal';

// ═══ 全生态统一远程桌面与控制公共零件 (向日葵/ToDesk/星控) ═══
// RemoteControl 依赖 @xm/rtc-core 与 @xm/eco（内部私有包），已移入 @xmcore/ui/ecosystem
export {
  SplitResizer,
  ResizableThreeColumn,
  type SplitResizerProps,
  type ResizableThreeColumnProps,
} from './components/ResizableSplit';

// ═══ 玖天乐游 8 大官方经典棋牌规则总表 (1:1 官方完整定义) ═══
export * from './constants/rules';

// ═══ 全生态通用多媒体资产切图画廊与音频试听微卡片 ═══
export {
  AudioPreviewCard,
  type AudioPreviewCardProps,
} from './components/AudioPreviewCard';
export {
  AssetGalleryGrid,
  type AssetItem,
  type AssetGalleryGridProps,
} from './components/AssetGalleryGrid';

// ═══ 全生态通用字体预览卡片与米字格书法手写采样画板 ═══
export {
  FontPreviewCard,
  type FontLicenseRisk,
  type FontPreviewCardProps,
} from './components/FontPreviewCard';
export {
  CalligraphyPad,
  type StrokePolyline,
  type CalligraphyCellResult,
  type CalligraphyPadProps,
} from './components/CalligraphyPad';

// ═══ 全网用户实时在线态势公共零件 ═══
export * from './components/UserPresence';

// ═══ 全生态通用地理位置查看与研判公共零件 ═══
export * from './components/LocationViewer';

// ═══ 全生态通用文件拖拽吸附与多源加载公共零件 ═══
export { FileDropZone, type FileDropZoneProps } from './components/FileDropZone';
export { useFileDragDrop, type UseFileDragDropOptions } from './hooks/useFileDragDrop';
export { nativePathToFile, collectFilesFromNativePaths } from './utils/uploadFileScanner';

// ═══ 全生态通用色彩科学与调色板公共零件 ═══
export * from './components/color';

// ═══ 全生态通用配对推演、跨期顺位锁号与分期履约进度零件 ═══
export {
  TraitMatchCard,
  type TraitMatchSubject,
  type TraitProbabilityItem,
  type TraitMatchCardProps,
} from './components/TraitMatchCard';
export {
  SlotBookingMatrix,
  type SlotQueueStatus,
  type BookingSlotItem,
  type BookingPeriodItem,
  type SlotBookingMatrixProps,
} from './components/SlotBookingMatrix';
export {
  MilestoneFundProgress,
  type FundStageItem,
  type MilestoneFundProgressProps,
} from './components/MilestoneFundProgress';

// ═══ 全生态通用无线音频频谱、参量均衡器与局域网扫码接入零件 ═══
export {
  AudioSpectrumMeter,
  type AudioSpectrumMeterProps,
} from './components/AudioSpectrumMeter';
export {
  ParametricEqPanel,
  EQ_BAND_LABELS,
  DEFAULT_EQ_PRESETS,
  type EqPresetOption,
  type ParametricEqPanelProps,
} from './components/ParametricEqPanel';
export {
  NetAdapterTopologyCard,
  type NetDiagnosticStepItem,
  type NetAdapterTopologyCardProps,
} from './components/NetAdapterTopologyCard';

// ═══ 全生态通用设备透明配对码与配额进度公共零件 ═══
export {
  PairingCodeCard,
  type PairingCodeCardProps,
} from './components/PairingCodeCard';
export {
  QuotaProgressBar,
  type QuotaProgressBarProps,
} from './components/QuotaProgressBar';

// ═══ 全生态通用物流时间轴、商品规格卡、收货地址卡与外设状态胶囊（L1 纯视觉零件） ═══
export {
  Timeline,
  type TimelineItem,
  type TimelineProps,
} from './components/Timeline';
export {
  ProductSkuCard,
  type ProductSkuCardProps,
} from './components/ProductSkuCard';
export {
  AddressCard,
  type AddressCardProps,
} from './components/AddressCard';
export {
  DeviceStatusPill,
  type DeviceStatusPillProps,
} from './components/DeviceStatusPill';

// ═══ 子路径入口的符号回抛（workspace 内部产品直连使用）═══
// 公开 npm 产物的纯净性由 scripts/build-lib.mjs + verify-publish.mjs
// 在构建期强制保证（fx 走独立 fx 入口，ecosystem 由桩替换），
// 因此源码层的回抛不会污染发布包。
export * from './fx/index'
export {
  MetricSpotlightCard,
  BenchmarkBarItem,
  BenchmarkComparePanel,
  CompilerHeroBanner,
  type MetricSpotlightCardProps,
  type BenchmarkBarItemProps,
  type BenchmarkComparePanelProps,
  type BenchmarkDatasetRow,
  type CompilerHeroBannerProps,
} from './components/benchmark'
export {
  StandardFooter,
  type StandardFooterConfig,
  type StandardFooterAction,
} from './layout/PageScaffold/StandardFooter'
export { MobileMorePage, type MobileMorePageProps } from './layout/MobileMorePage'
export {
  TabJumpArcOverlay,
  type TabJumpArcOverlayProps,
  type TabJumpArcTrigger,
  type TabJumpEffectMode,
} from './layout/TabJumpArcOverlay'
export {
  useOverscrollTabSwitch,
  type OverscrollTabSwitchOptions,
} from './layout/useOverscrollTabSwitch'