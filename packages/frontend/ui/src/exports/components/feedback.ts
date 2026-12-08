// ═══ 弹窗反馈、导航布局与容器架构零件 ═══
export { Dialog, Dialog as Modal, type DialogProps, type DialogProps as ModalProps, type DialogHeaderAction } from '../../components/Dialog'
export { DialogForm, type DialogFormProps } from '../../components/DialogForm'
export { ConfirmModal, type ConfirmModalProps } from '../../components/ConfirmModal'
export { Drawer, type DrawerProps } from '../../components/Drawer'
export { DrawerForm, type DrawerFormProps } from '../../components/DrawerForm'
export { default as XmProDoodleDialog } from '../../components/XmProDoodleDialog'
export {
  ExportResultModal,
  exportDialogState,
  setExportDialogState,
  showExportDialog,
  closeExportDialog,
  openPathInFolder,
  openFileWithApp,
  saveBlobToSystemDownload,
  triggerBrowserDownload,
  type ExportResultModalProps,
  type ExportDialogState,
  type ExportStatus,
  type ExportFileType,
} from '../../components/ExportResultModal'

export { toast, ToastContainer, type ToastType, type ToastPosition, type ToastOptions, type ToastContainerProps } from '../../components/Toast'
export { Alert, type AlertProps, type AlertType } from '../../components/Alert'
export { Popconfirm, type PopconfirmProps, type PopconfirmConfirmInputConfig } from '../../components/Popconfirm'
export { Tooltip, type TooltipProps } from '../../components/Tooltip'
export { Popover, type PopoverProps } from '../../components/Popover'
export {
  InstructionGuide,
  InstructionPopover,
  type InstructionGuideProps,
  type InstructionPopoverProps,
  type InstructionRuleItem,
} from '../../components/InstructionPopover'
export { Popup, type PopupProps } from '../../components/Popup'
export {
  SwipeDismissSheet,
  SheetHandleBar,
  type SwipeDismissSheetProps,
  type SheetHandleBarProps,
} from '../../components/SwipeDismissSheet'
export {
  useSheetSwipeDismiss,
  type UseSheetSwipeDismissOptions,
} from '../../hooks/useSheetSwipeDismiss'
export {
  applySheetDamping,
  computeSheetMaskOpacity,
  createVelocityTracker,
  evaluateSwipeRelease,
  findBlockingScrollableAncestor,
  rubberBand,
  stepSpring,
  type SheetDampingOptions,
  type SwipeReleaseOptions,
  type SwipeReleaseDecision,
  type VelocityTracker,
  type SpringState,
  type SpringConfig,
} from '../../utils/sheetSwipePhysics'
export { Dropdown, type DropdownProps, type DropdownItem } from '../../components/Dropdown'
export { XmDropdownPanel, type XmDropdownPanelProps, type XmDropdownPanelContext } from '../../components/XmDropdownPanel'
export {
  WechatAccountDropdown,
  WechatAccountSelect,
  PlatformAccountDropdown,
  PlatformAccountSelect,
  type WechatAccountDropdownProps,
  type WechatAccountSelectProps,
  type WechatAccountOption,
  type PlatformAccountDropdownProps,
  type PlatformAccountSelectProps,
  type PlatformAccountOption,
} from '../../components/WechatAccountDropdown'
export { AccountPlatformMark, type AccountPlatformMarkProps } from '../../components/AccountPlatformMark'
export {
  IndustryKnowledgePanel,
  type IndustryKnowledgePanelProps,
  type IndustryKnowledgeProfile,
  type IndustryFaqItem,
} from '../../components/IndustryKnowledgePanel'

export { useTabKeepAliveState, type UseTabKeepAliveStateOptions, type UseTabKeepAliveStateResult, type TabCacheRecord } from '../../hooks/useTabKeepAliveState'
export { Tabs, type TabsProps, type TabItem, KeepAlive, type KeepAliveProps, type KeepAliveItem } from '../../components/Tabs'
export { ScrollRail, type ScrollRailProps } from '../../components/ScrollRail'
export { SegmentTabs, type SegmentTabsProps, type SegmentTabsOption } from '../../components/SegmentTabs'
export { SegmentedControl, type SegmentedControlProps, type SegmentedControlOption } from '../../components/SegmentedControl'
export { Collapse, CollapsePanel, type CollapseProps, type CollapsePanelProps } from '../../components/Collapse'
export { Accordion, AccordionItem, AccordionPanel, type AccordionProps, type AccordionItemProps, type AccordionPanelProps } from '../../components/Accordion'
export { Steps, type StepsProps, type StepItem } from '../../components/Steps'
export { ProcessSteps, type ProcessStepsProps, type ProcessStepItem } from '../../components/ProcessSteps'
export { Pagination, type PaginationProps } from '../../components/Pagination'
export { Anchor, type AnchorProps, type AnchorLinkItem } from '../../components/Anchor'
export { Tour, type TourProps, type TourStep } from '../../components/Tour'

export { PageHeader, type PageHeaderProps, type PageHeaderTabItem } from '../../components/PageHeader'
export { SubPageHeader, type SubPageHeaderProps } from '../../components/SubPageHeader'
export { PageContainer, type PageContainerProps } from '../../components/PageContainer'
export { XmRouter, Route, A, Navigate, useSafeNavigate, useSafeParams, resolveAppHref, type XmRouterProps } from '../../components/XmRouter'
export { XmBreadcrumb, type BreadcrumbProps, type BreadcrumbItem } from '../../components/Breadcrumb'
export { ScrollNavDots, type ScrollNavDotsProps, type ScrollNavSection } from '../../components/ScrollNavDots'
export { IndexBar, type IndexBarProps } from '../../components/IndexBar'
export { FloatingActionGroup, type FloatingActionGroupProps, type FloatingActionItem } from '../../components/FloatingActionGroup'
export { KeepAliveView, useKeepAliveActive, KeepAliveContext, type KeepAliveViewProps, type KeepAliveContextValue } from '../../components/KeepAlive'

export { Row, Col, GridLayout, GridItem, type RowProps, type ColProps, type GridLayoutProps, type GridItemProps } from '../../components/Grid'
export {
  Layout,
  LayoutHeader,
  LayoutAside,
  LayoutContent,
  LayoutFooter,
  type LayoutProps,
  type LayoutHeaderProps,
  type LayoutAsideProps,
  type LayoutContentProps,
  type LayoutFooterProps,
} from '../../components/Layout'
export { Affix, type AffixProps } from '../../components/Affix'
export { SplitPane, type SplitPaneProps } from '../../components/SplitPane'
export { VirtualList, type VirtualListProps } from '../../components/VirtualList'
export { Divider, type DividerProps } from '../../components/Divider'
export { Watermark, type WatermarkProps } from '../../components/Watermark'
export {
  Sticky,
  StickyTop,
  type StickyProps,
  type StickyTopProps,
  type StickyEdge,
  type StickyEffect,
} from '../../components/StickyTop'
export { ScrollContainer, scrollItemIntoContainerCenter, type ScrollContainerProps } from '../../components/ScrollContainer'
export { Scrollbar, type ScrollbarProps } from '../../components/Scrollbar'
export { BackTop, ScrollToTop, type BackTopProps } from '../../components/BackTop'

export { WebNavbar, type WebNavbarProps } from '../../layout/WebNavbar'
export { MobileNavBar, type MobileNavBarProps } from '../../layout/MobileNavBar'
export { MobilePushPage, type MobilePushPageProps, type MobilePushPageContext } from '../../layout/MobilePushPage'
export { MobileHeader, type MobileHeaderProps } from '../../layout/MobileHeader'
export { Sidebar, SidebarBrand, SidebarNav, SidebarMenu, SidebarItem, SidebarFooter, SidebarContext, type SidebarMenuItemConfig, type SidebarMenuProps, saveSidebarActiveState, getSidebarSavedState, isEligibleRootPathForRestore, openSidebarAutoRestoreWindow, getSidebarStorageScope, type SidebarSavedState } from '../../layout/Sidebar'
export { XmSidebarBrand, type XmSidebarBrandProps } from '../../layout/XmSidebarBrand'
export { LangSwitcher, type LangSwitcherProps, type LangEntry } from '../../layout/LangSwitcher'

export { UpgradeGuide, type UpgradeGuideProps } from '../../components/UpgradeGuide'
export { ContactPreview, type ContactPreviewProps, type ContactPreviewItem } from '../../components/ContactPreview'
// ContactMask 依赖 @xm/auth（内部私有包），已移入 @xmcore/ui/ecosystem
export { AccountEditModal, type AccountEditModalProps, type AccountEditSlotInfo } from '../../components/AccountEditModal'
export { DeviceCompanionCard, type DeviceCompanionCardProps } from '../../components/DeviceCompanionCard'
export { SurpriseUpgradeDialog, type SurpriseUpgradeData } from '../../components/SurpriseUpgradeDialog'
export { ActionListItem, type ActionListItemProps } from '../../components/ActionListItem'

export { clickOutside } from '../../directives/clickOutside'
export { useUiaProbe, type UiaProbeOptions } from '../../components/UiaProbe'
export { createDragSelect, type DragSelectResult, createDragBoxSelect, type DragBoxSelectOptions, type SelectionRect } from '../../hooks/useDragSelect'
export { DragSelectArea, type DragSelectAreaProps } from '../../components/DragSelectArea'
export { ShareModal, type ShareModalProps } from '../../components/ShareModal'
export { QrArtStyler, type QrArtStylerProps, type QrStylePreset } from '../../components/QrArtStyler'
export { MicroPageRenderer, type MicroPageRendererProps, type MicroPagePayload, type MicroContentType } from '../../components/MicroPageRenderer'
export { FileDropZone, type FileDropZoneProps } from '../../components/FileDropZone'
export {
  UniversalFileDropOverlay,
  type UniversalFileDropOverlayProps,
  type FileDropTheme,
} from '../../components/UniversalFileDropOverlay'
export { useFileDragDrop, type UseFileDragDropOptions } from '../../hooks/useFileDragDrop'
export { useTabsScroll, type UseTabsScrollOptions } from '../../hooks/useTabsScroll'
export { useTauriWindowDrag } from '../../hooks/useTauriWindowDrag'
export { isTrueMobile } from '@xmcore/utils'

// ═══ 生态统一消息通知中枢零件 ═══
export {
  NotificationBell,
  NotificationCenter,
  type NotificationItem,
  type NotificationCategory,
  type NotificationSeverity,
  type NotificationBellProps,
  type NotificationCenterProps,
} from '../../components/Notification'

// ═══ 傲晨云机与住宅代理生态公共弹窗 ═══
