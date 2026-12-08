// ═══ 数据展示、高阶表格与卡片列表零件 ═══
export { ApiPropsTable, type ApiPropsTableProps, type ApiPropRow, type ApiEventRow, type ApiSlotRow } from '../../components/ApiPropsTable'
export { Statistic, type StatisticProps } from '../../components/Statistic'
export { Progress, type ProgressProps } from '../../components/Progress'
export { ProgressCircle, type ProgressCircleProps } from '../../components/ProgressCircle'
export { ProgressRing, type ProgressRingProps, type ProgressRingStatus } from '../../components/ProgressRing'
export { Trend, type TrendProps } from '../../components/Trend'
export { Table, formatTableIso, type TableProps, type TableColumn, type ColumnDef, type TableCellPreset, type TableDatetimeMode, type TableSortOrder, type TableSortState } from '../../components/Table'
export { Pagination, type PaginationProps } from '../../components/Pagination'
export {
  statusSwitchColumn,
  iconActionsColumn,
  avatarTitleMetaColumn,
  contactIconsColumn,
  productBadgeTableColumn,
  matrixProductBadgeColumn,
  mediaPreviewColumn,
  fileTitleColumn,
  standardActionsColumn,
  copyableColumn,
  externalLinkColumn,
  type TableRowIconAction,
  type IconActionsColumnConfig,
  type StandardActionsConfig,
} from '../../components/TableColumnKits'
export { FileIcon, getFileIconClass, type FileIconProps } from '../../components/FileIcon'
export { ProTableFilterBar, type ProTableFilterBarProps } from '../../components/ProTableFilterBar'
export {
  MobileFilterToolbar,
  type MobileFilterToolbarProps,
  type FilterDimension,
  type FilterDimensionOption,
} from '../../components/MobileFilterToolbar'
export {
  ProFilterTrigger,
  ProductFilterPopover,
  UserFilterPopover,
  StatusFilterPopover,
  DateRangeFilterPopover,
  SelectFilterPopover,
  FilterSearchInput,
  ProFilterGroup,
  getProductUsageMap,
  recordProductUsage,
  getRecentUsersList,
  recordUserUsage,
  type ProFilterTriggerProps,
  type ProductFilterPopoverProps,
  type UserFilterPopoverProps,
  type StatusFilterPopoverProps,
  type DateRangeFilterPopoverProps,
  type SelectFilterPopoverProps,
  type ProFilterGroupProps,
} from '../../components/ProFilterPopover'
export type { FilterSearchInputProps } from '../../components/ProFilterPopover/FilterSearchInput'
export { ListOpsBar, type ListOpsBarProps } from '../../components/ListOpsBar'
export { ProTableMobileFilterModal, type ProTableMobileFilterModalProps } from '../../components/ProTableMobileFilterModal'
export { ProTableMobilePagination, type ProTableMobilePaginationProps } from '../../components/ProTableMobilePagination'
export { collectTableFiltersFromColumns, type ProTableFilterField, type ProTableFilterType } from '../../components/proTableFilterTypes'
export { AdaptiveStreamContainer, type AdaptiveStreamContainerProps } from '../../components/AdaptiveStreamContainer'
export { useAdaptiveStream, type UseAdaptiveStreamOptions } from '../../hooks/useAdaptiveStream'
export { ProFilter, type ProFilterProps } from '../../components/ProFilter'
export { ProCardGrid, type ProCardGridProps, type ProCardGridLayout } from '../../components/ProCardGrid'
export { useTabKeepAliveState, type UseTabKeepAliveStateOptions, type UseTabKeepAliveStateResult, type TabCacheRecord } from '../../hooks/useTabKeepAliveState'
export { useClientPagination, type ClientPaginationOptions, type ClientPaginationResult } from '../../hooks/useClientPagination'
export { Card, type CardProps } from '../../components/Card'
export { AppCard, type AppCardProps } from '../../components/AppCard'
export { AppListItem, type AppListItemProps } from '../../components/AppListItem'
export { BentoGrid, BentoItem, type BentoGridProps, type BentoItemProps } from '../../components/bento'
export { Tag, type TagProps, type TagType, type TagVariant, type TagSize, type TagShape } from '../../components/Tag'
export { Badge, type BadgeProps } from '../../components/Badge'
export { KeyBadge, type KeyBadgeProps } from '../../components/KeyBadge'
export { StatusDot, type StatusDotProps } from '../../components/StatusDot'
export { StatusIcon, type StatusIconProps } from '../../components/StatusIcon'
export { ProBadge, type ProBadgeProps } from '../../components/ProBadge'
export { BookReaderViewer, type BookReaderViewerProps, type BookChapterItem, type BookReaderTheme } from '../../components/BookReader/BookReaderViewer'
export { DataCleanerSuite, type DataCleanerSuiteProps } from '../../components/DataCleaner/DataCleanerSuite'
export { IdCardInspector, type IdCardInspectorProps, type IdCardReportData, type IdCardItem } from '../../components/DataCleaner/IdCardInspector'
export { AdComplianceScanner, type AdComplianceScannerProps, type AdComplianceReportData, type ComplianceHitItem, type WordFrequencyItem } from '../../components/DataCleaner/AdComplianceScanner'
export { ListBatchTransformer, type ListBatchTransformerProps, type ListTransformOptions, type ListTransformResult } from '../../components/DataCleaner/ListBatchTransformer'
export { CodecStudio, type CodecStudioProps, type CodecResult, type CodecMode } from '../../components/DataCleaner/CodecStudio'
export { TypographyBeautifier, type TypographyBeautifierProps, type TypographyFormatResult, type TextMetricStats } from '../../components/DataCleaner/TypographyBeautifier'
export { UserBadge, type UserBadgeProps } from '../../components/UserBadge'
export { UserChip, type UserChipProps } from '../../components/UserChip'
export {
  ContactCard,
  type ContactCardProps,
  type ContactCardCornerBadge,
  type ContactCardBadgeTone,
} from '../../components/ContactCard'
export { PetCard, type PetCardProps } from '../../components/PetCard'
export { PriceText, type PriceTextProps } from '../../components/PriceText'
export { Calendar, type CalendarProps } from '../../components/Calendar'
export { Avatar, type AvatarProps } from '../../components/Avatar'
export { AvatarGroup, type AvatarGroupProps, type AvatarGroupItem } from '../../components/AvatarGroup'
export { AvatarSlotGroup, type AvatarSlotGroupProps, type AvatarSlotGroupItem } from '../../components/AvatarSlotGroup'
export { MediaThumbSlot, type MediaThumbSlotProps, type MediaThumbItem } from '../../components/MediaThumbSlot'
export { MediaFillBoard, mediaFillShape, type MediaFillBoardProps, type MediaFillItem, type MediaFillKind } from '../../components/MediaFillBoard'
export { AccountCapsule, type AccountCapsuleProps } from '../../components/AccountCapsule'
export { AccountCapsuleBar, type AccountCapsuleBarProps, type AccountCapsuleItem } from '../../components/AccountCapsuleBar'
export {
  CoverFlowPicker,
  type CoverFlowPickerProps,
  type CoverFlowPickerOption,
  type CoverFlowProfileState,
} from '../../components/CoverFlowPicker'
export { MediaGrid, type MediaGridProps } from '../../components/MediaGrid'
export { MomentsNineGrid, type MomentsNineGridProps, type MomentsNineGridItem } from '../../components/MomentsNineGrid'
export { MomentsFinderCard, type MomentsFinderCardProps, type FinderFeedData, formatFinderBase64Id, buildChannelsFeedUrl } from '../../components/MomentsFinderCard'
export { MomentsFeedCard, type MomentsFeedCardProps, type MomentsFeedData, type MomentsFeedLike, type MomentsFeedComment } from '../../components/MomentsFeedCard'
export * from '../../components/MomentsFinderMarketing'
export { Skeleton, type SkeletonProps, type SkeletonType } from '../../components/Skeleton'
export { Empty, type EmptyProps } from '../../components/Empty'
export { DetachGhost, type DetachGhostProps } from '../../components/DetachGhost'
export { InlineLoading, type InlineLoadingProps, type InlineLoadingVariant, type InlineLoadingAppearance, type InlineLoadingLayout } from '../../components/InlineLoading'
export { Carousel, type CarouselProps, type CarouselItem } from '../../components/Carousel'
export { Carousel3D, type Carousel3DProps, type Carousel3DItem } from '../../components/Carousel3D'
export { SphereCarousel, type SphereCarouselProps, type SphereCarouselItem } from '../../components/SphereCarousel'
export { InfiniteScroll, type InfiniteScrollProps } from '../../components/InfiniteScroll'
export { ScrollLoadList, type ScrollLoadListProps } from '../../components/ScrollLoadList'
export { HorizontalDockRail, type HorizontalDockRailProps } from '../../components/HorizontalDockRail'
export { ScrollRail, type ScrollRailProps } from '../../components/ScrollRail'
export {
  useDragToScroll,
  bindDragToScrollNativeListeners,
  type DragToScrollHandlers,
} from '../../hooks/useDragToScroll'
export { InfiniteMarquee, type InfiniteMarqueeProps } from '../../components/InfiniteMarquee'
export { Descriptions, type DescriptionsProps, type DescriptionsItem } from '../../components/Descriptions'
export { DetailGrid, DetailItem, type DetailGridProps, type DetailItemProps, type DetailItemConfig } from '../../components/DetailGrid'
export { Timeline, type TimelineProps, type TimelineItem } from '../../components/Timeline'
export {
  ScheduleTimeline,
  type ScheduleTimelineProps,
  type ScheduleTimelineItem,
  type ScheduleTimelineColor,
} from '../../components/ScheduleTimeline'
export { ScheduleEventCard, type ScheduleEventCardProps } from '../../components/ScheduleEventCard'
export { Countdown, type CountdownProps } from '../../components/Countdown'
export { Result, type ResultProps, type ResultStatus } from '../../components/Result'
export { TreeRow, TreeCaret, type TreeRowProps, type TreeCaretProps } from '../../components/TreeRow'
export { TreeView, type TreeViewProps, type TreeNode } from '../../components/TreeView'
export { FlowCanvas, buildBezierPath, pathMidpoint, type FlowCanvasProps, type FlowAnchor, type FlowLink } from '../../components/FlowCanvas'
export { FileBrowserTree, type FileBrowserTreeProps, type FileBrowserTreeNode } from '../../components/FileBrowserTree'
export { FolderTree, type FolderTreeProps } from '../../components/FolderTree'
export type { LanShareHost, LanShareDir, DriveInfo as FolderDriveInfo } from '../../components/FolderTree/types'
export {
    chooseWebDirectory,
    listWebDirectory,
    getWebFile,
    getWebFileBlobUrl,
    setTempWebFile,
    getWebDrives,
    requestWebDrivePermission,
    deleteWebDrive
} from '../../components/FolderTree/webFileSystem'
export * from '../../components/charts'

export { AppCloneCard, type AppCloneCardProps, type SandboxedAppInfo, type SandboxInstanceInfo } from '../../components/AppCloneCard';
export { HighlightedText, escapeHighlightRegExp, type HighlightedTextProps } from '../../components/HighlightedText';
export { CitationBadge, type CitationBadgeProps } from '../../components/CitationBadge';
export {
  SendStatusIndicator,
  type SendStatusIndicatorProps,
  type SendStatus,
} from '../../components/SendStatusIndicator';
export * from '../../components/ReplyTraceDialog';
export {
  WechatChatMessageList,
  WechatMessageBubble,
  WechatBubbleIndicators,
  WechatVoiceBubble,
  WechatVoiceBadge,
  WechatLinkCard,
  WechatQuoteBubble,
  WechatContactCard,
  WechatFinderCard,
  WechatEmojiBubble,
  WechatChatRecordCard,
  WechatMusicCard,
  WechatFileCard,
  WechatNoteCard,
  WechatMiniProgramCard,
  WechatImageBubble,
  WechatLocationCard,
  WechatLocationConfigCard,
  buildLocationPreviewContent,
  WechatPayCards,
  WechatVideoBubble,
  parseWechatVideoContent,
  detectRichKind,
  isRichCardShell,
  summarizeWechatMessage,
  renderWechatBubbleHtml,
  WECHAT_EXPORT_RICH_CSS,
  playVoice,
  playVoiceWithResolver,
  stopVoice,
  formatAudioUrl,
  setAudioBaseUrl,
  activeVoiceKey,
  isVoicePlaying,
  isVoiceLoading,
  type ParsedWechatVideo,
  type WechatExportBubbleResult,
  type WechatChatMessageItem,
  type WechatChatMessageListProps,
  type WechatChatAuditMeta,
  type WechatChatMessageType,
  type WechatCitationSummary,
  type WechatBubbleIndicatorsProps,
  type WechatVoiceBubbleProps,
  type WechatVoiceBadgeProps,
} from '../../components/WechatChatMessageList';

export {
  WechatSessionList,
  WechatSessionRow,
  type WechatSessionItem,
  type WechatSessionListProps,
  type WechatSessionRowProps,
} from '../../components/WechatSessionList';

export { WechatChatSplit, type WechatChatSplitProps } from '../../components/WechatChatSplit';

// CacheManager 依赖 @xm/cache 与 @xm/shell（内部私有包），已移入 @xmcore/ui/ecosystem

// ═══ 全局通用 Hub 矩阵工作台容器与卡片 ═══
export { XmHubCard, defaultRenderVipBadge, type XmHubBadgeSize } from '../../components/XmHubCard';
export {
  HUB_CARD_DETACH_KIND,
  registerHubCardDetachDriver,
  hubCardDetachDriver,
  detachPayloadFromHubItem,
  hubItemFromDetachPayload,
  type HubCardDetachPayload,
  type HubCardDetachState,
  type HubCardDetachBinding,
  type HubCardDetachHandle,
  type HubCardDetachDriver,
} from '../../components/hubCardDetach';
export { XmHubCompactCard } from '../../components/XmHubCompactCard';
export { XmHubListItem } from '../../components/XmHubListItem';
export { HubCardCover, type HubCardCoverProps } from '../../components/HubCardCover';
export { XmProHubPage } from '../../components/XmProHubPage';
export { XmHubHeader, type XmHubHeaderProps } from '../../components/XmHubHeader';
export { XmHubDirectDropdown } from '../../components/XmHubDirectDropdown';
export { XmHubViewSwitcher, VIEW_MODE_OPTIONS, type ViewModeOption } from '../../components/XmHubViewSwitcher';
export { useHubScrollRestoration, clearHubMemoryCache, type UseHubScrollRestorationOptions, type HubSavedState } from '../../hooks/useHubScrollRestoration';
export {
  loadBrowseGlobal,
  saveBrowseGlobal,
  loadBrowsePathState,
  saveBrowsePathState,
  type BrowseViewGlobalState,
  type BrowsePathViewState,
} from '../../utils/browseViewPersist';
export type { XmHubItem, XmHubCategory, XmHubVipTier, XmHubCardProps, XmProHubPageProps, XmHubDirectDropdownProps, XmHubViewMode, XmHubViewSwitcherProps } from '../../components/xmHubTypes';

// ═══ 极速文本编辑与数据透视通用零件 ═══
export { EditorStatusBar, type EditorStatusBarProps } from '../../components/EditorStatusBar';
export { QuickCommandPalette, type QuickCommandPaletteProps, type CommandItem } from '../../components/QuickCommandPalette';
export { TextDiffViewer, type TextDiffViewerProps, type DiffRow } from '../../components/TextDiffViewer';
export { DataGridQuickViewer, type DataGridQuickViewerProps } from '../../components/DataGridQuickViewer';
export { CodeMinimap, type CodeMinimapProps } from '../../components/CodeMinimap';
export { AttachmentCard, type AttachmentCardProps } from '../../components/AttachmentCard';
export { InlineWysiwygEditor, type InlineWysiwygEditorProps, type ImageSizePreset, type BlockItem } from '../../components/InlineWysiwygEditor';
export { EditorFindBar, type EditorFindBarProps } from '../../components/EditorFindBar';
export { createCrashSafeSnapshotStore, type CrashSafeSnapshotOptions, type CrashSafeSnapshotPayload, type CrashSafeSnapshotStore } from '../../hooks/useCrashSafeSnapshot';

// ═══ 充值福利阶梯交互式图表与弹窗 ═══
export { RechargeTierChart, type RechargeTierChartProps, type RechargeTierItem } from '../../components/RechargeTierChart';
export { TierEditModal, type TierEditModalProps } from '../../components/TierEditModal';
export { TierDeleteConfirmModal, type TierDeleteConfirmModalProps } from '../../components/TierDeleteConfirmModal';

// ═══ 排期任务流水与错峰列表行 ═══
export { ScheduleTaskRow, type ScheduleTaskRowProps, type ScheduleTaskTag, type ScheduleTaskMetaItem } from '../../components/ScheduleTaskRow';

// ═══ 应用生成、服务赋能与流式日志终端套件 ═══
export { TerminalLogViewer, ServiceCapabilityCard, ForgeCanvasEditor, type TerminalLogLevel, type TerminalLogEntry, type TerminalLogViewerProps, type ServiceCapabilityCardProps, type ForgeCanvasNode, type ForgeCanvasEditorProps } from '../../components/ForgeSuite';

// ═══ 社交裂变高糊解锁与整蛊互动舞台套件 ═══
export { BlurUnlockCard, type BlurUnlockCardProps } from '../../components/BlurUnlockCard';
