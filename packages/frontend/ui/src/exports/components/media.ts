// ═══ 音视频播放、黑胶控制、评论声印与表情中枢零件 ═══
export { AudioWave, type AudioWaveProps } from '../../components/AudioWave'
export { DutyAnnounceSettings, type DutyAnnounceSettingsProps } from '../../components/DutyAnnounce/DutyAnnounceSettings'
export {
  speakDuty,
  listLocalVoices,
  dutyWindowOpen,
  DUTY_LEAD_OPTIONS,
  type DutyAnnounceValue,
} from '../../components/DutyAnnounce/dutyAnnounce'
export { SystemVoicePicker, type SystemVoicePickerProps, type NeuralPackState } from '../../components/SystemVoicePicker'
export { listSystemVoiceOptions, resolveSystemVoiceMeta, type SystemVoiceOption, type SystemVoiceMeta } from '../../components/SystemVoicePicker/systemVoices'
export { KOKORO_ZH_VOICES, NEURAL_VOICE_PREFIX, isNeuralVoiceValue, neuralVoiceId, type NeuralVoiceMeta } from '../../components/SystemVoicePicker/neuralVoices'
export { VideoCard, type VideoCardProps, type VideoCardItem } from '../../components/VideoCard'
export { VideoCardDetachSlot, type VideoCardDetachSlotProps } from '../../components/VideoCard/VideoCardDetachSlot'
export {
  MediaCoverView,
  UniversalThumbnailView,
  detectTaskFileType,
  renderTaskThumbnailPreview,
  resolveTaskThumbnailUrl,
  type MediaCoverViewProps,
  type MediaCoverItem,
  type TaskFileType,
  type TaskFileTypeMeta,
  type UniversalThumbnailViewProps,
} from '../../components/MediaCoverView'
export { Image, type ImageProps } from '../../components/Image'
export { MediaCoverGrid, type MediaCoverGridProps } from '../../components/MediaCoverView/MediaCoverGrid'
export { LayoutSwitcher, type LayoutSwitcherProps, type LayoutMode } from '../../components/MediaCoverView/LayoutSwitcher'
// MediaCube3D 系列依赖 three.js（可选 peer），已移入子路径入口 '@xmcore/ui/fx'
export { VinylDisc, DEFAULT_VINYL_PARTICLE_EFFECT, type VinylDiscProps } from '../../components/NowPlaying/VinylDisc'
export { VinylDetachGhost } from '../../components/NowPlaying/VinylDetachGhost'
export { DETACH_LIFT_SCALE } from '../../components/NowPlaying/detachLift'
export * from '../../components/NowPlaying/vinylDetach'
export {
  PHOTO_DETACH_KIND,
  PHOTO_PREVIEW_HOLD_MS,
  registerPhotoDetachDriver,
  photoDetachDriver,
  isOverlayImageUrl,
  captureImagePoster,
  type PhotoDetachBinding,
  type PhotoDetachHandle,
  type PhotoDetachDriver,
  type PhotoDetachPayload,
  type PhotoDetachImage,
  type PhotoDetachState,
} from '../../components/FilePreview/photoDetach'
export { useGallery3dGesture } from '../../components/FilePreview/useGallery3dGesture'
export { VinylController, type VinylControllerProps } from '../../components/NowPlaying/VinylController'
export { resolveCoverUrl, getAestheticFallbackBackground } from '../../components/NowPlaying/vinylDiscHelpers'
export { SpectrumVisualizer, type SpectrumVisualizerProps } from '../../components/NowPlaying/SpectrumVisualizer'
export { LyricWave, type LyricWaveProps } from '../../components/NowPlaying/LyricWave'
export { NowPlayingView, type NowPlayingViewProps } from '../../components/NowPlaying/NowPlayingView'
export { NowPlayingModal, type NowPlayingModalProps } from '../../components/NowPlaying/NowPlayingModal'
export { PlayerControlBar, type PlayerControlBarProps } from '../../components/PlayerControlBar'
export { usePlayerKeyboardShortcuts } from '../../components/PlayerControlBar/usePlayerKeyboardShortcuts'
export { stopAllClusterAudio, registerClusterAudio, getActiveClusterAudioCount } from '../../utils/clusterAudioGuardian'
export { ProgressBar, type ProgressBarProps } from '../../components/PlayerControlBar/ProgressBar'
export {
  VideoPlaybackProgress,
  type VideoPlaybackProgressProps,
} from '../../components/VideoPlaybackProgress'
export { WaveLyricTrack, type WaveLyricTrackProps } from '../../components/PlayerControlBar/WaveLyricTrack'
export { PlayModeSettings, type PlayModeSettingsProps } from '../../components/PlayModeSettings'
export { CurveButton, type CurveButtonProps } from '../../components/CurveButton'
export { ArcText, type ArcTextProps } from '../../components/ArcText'
export { ArcActionTrigger, type ArcActionTriggerProps, type ArcActionTheme } from '../../components/ArcActionTrigger'
export { CurveOptionPopover, type CurveOptionPopoverProps, type CurveOptionItem } from '../../components/CurveOptionPopover'
export { BackgroundBlurSettings, type BackgroundBlurSettingsProps } from '../../components/BackgroundBlurSettings'
export { MobileTabBar, type MobileTabBarProps, type MobileTabBarItem } from '../../layout/MobileTabBar'
export { ArtistStatsChart, type ArtistStatsChartProps } from '../../components/ArtistStatsChart'
export { RecentPlayStatsChart, type RecentPlayStatsChartProps } from '../../components/RecentPlayStatsChart'

export { FileActionGroup, type FileActionGroupProps } from '../../components/FileActionGroup'
export {
  filePreview, filePreviewPlayback, FilePreviewProvider, FilePreviewProvider as FilePreview, FilePreviewModal, FilePreviewPdfViewer,
  FilePreviewOfficeViewer, FilePreviewArchiveViewer, FilePreviewWebpageView,
  WordDocViewer, SheetTableViewer,
  OfficeDocumentWorkbench, loadOfficeDocumentContent, resolveFileType,
  openWebpagePreview, normalizeHttpUrl, webpagePreviewTitle,
  type FilePreviewProps,
  type FilePreviewModalProps, type FilePreviewModalItem, type FilePreviewPdfViewerProps,
  type FilePreviewOfficeViewerProps, type FilePreviewArchiveViewerProps,
  type FilePreviewWebpageViewProps,
  type WordDocViewerProps, type SheetTableViewerProps, type OfficeDocumentWorkbenchProps,
} from '../../components/FilePreview'
export { ImageTextOverlay, type ImageTextOverlayProps } from '../../components/FilePreview/ImageTextOverlay'
export { InteractiveImageTextLayer, type InteractiveImageTextLayerProps } from '../../components/InteractiveImageTextLayer'
export type { FilePreviewOptions, FilePreviewAction, FilePreviewItem, FilePreviewLocationMeta, OcrOverlayBox } from '../../components/FilePreview/types'
export { ImageAnnotationEditor, AnnotationToolbar, type ImageAnnotationEditorProps, type AnnotationToolbarProps, type AnnotationToolType, type AnnotationItem } from '../../components/ImageAnnotationEditor'
export { OfficeFormatDropzone, resolveOfficeFileMeta, type OfficeFormatDropzoneProps, type OfficeFileCategory, type OfficeFileResolvedMeta } from '../../components/OfficeFormatDropzone'

// ═══ 文件与目录系统浏览器通用零件 ═══
export {
  FileBrowser,
  BreadcrumbBar,
  FolderSection,
  FileToolbar,
  FileRow,
  FileGridCard,
  EmptyFileView,
  useFileList,
  type DriveInfo,
  type FileEntry,
  type SortKey,
  type SortDir,
  type ViewMode,
  type BreadcrumbItem,
  type FileBrowserProps,
  type BreadcrumbBarProps,
  type FolderSectionProps,
  type FileToolbarProps,
  type FileRowProps,
  type FileGridCardProps,
  type EmptyFileViewProps,
  type UseFileListOptions,
  resolveFileMediaUrl,
  isImageFile,
  isVideoFile,
  isAudioFile,
  buildFileBrowserEntryContextItems,
  type FileBrowserEntryKind,
} from '../../components/FileBrowser'

// CommentSection 依赖 @xm/auth 与 @xm/request（内部私有包），已移入 @xmcore/ui/ecosystem
// commentCacheStore 为纯内存 SWR 缓存，零私有依赖，保留在公开入口供 @xmcore/ui 直接导入
export {
  getCommentCache,
  setCommentCache,
  updateCommentCache,
  invalidateCommentCache,
  clearAllCommentCache,
  type CommentTargetCache,
} from '../../components/CommentSection/commentCacheStore'


export {
  VideoPlayer,
  VideoPauseLogo,
  VideoPlayerModal,
  VideoControls,
  VideoEpisodeDrawer,
  VideoEpisodeList,
  formatTime,
  coerceVideoSrc,
  loadPlaybackMemory,
  savePlaybackMemory,
  type VideoPlayerProps,
  type VideoPlayerModalProps,
  type VideoControlsProps,
  type VideoEpisodeDrawerProps,
  type VideoEpisodeDrawerExtraTab,
  type VideoEpisodeListProps,
  type VideoEpisodeItem,
  type VideoEpisodeListData,
  VideoPlayerSkipLayer,
  type VideoPlayerSkipLayerProps,
  VideoSkipNotice,
  type VideoSkipNoticeProps,
  type VideoSkipPoints,
} from '../../components/VideoPlayer'
export { VerticalSwipeFeed, useFeedStep, type VerticalSwipeFeedProps } from '../../components/VerticalSwipeFeed'
export { usePreviewPhotoDetach, type UsePreviewPhotoDetachOptions } from '../../components/FilePreview/usePreviewPhotoDetach'
export { VolumeWidget, type VolumeWidgetProps } from '../../components/VolumeWidget'
export {
  useStoredVolume,
  createStoredVolume,
  getSavedVolume,
  saveVolume,
  getSavedMuted,
  saveMuted,
  resolveStorageKeys,
  DEFAULT_ECOSYSTEM_VOLUME,
  DEFAULT_VOLUME_STORAGE_KEY,
  DEFAULT_MUTED_STORAGE_KEY,
  type StoredVolumeOptions,
  type StoredVolumeResult,
} from '../../hooks/useStoredVolume'
export {
  useAudioPlayer,
  type AudioPlayMode,
  type UseAudioPlayerOptions,
  type AudioPlayerController,
} from '../../hooks/useAudioPlayer'
export { SettingCard, SettingRow, SettingTile, ActionTile, type SettingCardProps, type SettingRowProps, type SettingTileProps, type ActionTileProps } from '../../components/SettingCard'

// ═══ 可视化音频切片与高潮截取工坊零件 ═══
export {
  MediaRangeCutter,
  WaveTrack,
  TimeRuler,
  formatDuration,
  formatTimestamp,
  generateWaveBars,
  type MediaRangeCutterProps,
  type DragMode,
} from '../../components/MediaRangeCutter'

// ═══ 微信级全景截屏与图像标注零件 ═══
export {
  ScreenCaptureOverlay,
  CaptureToolbar,
  CaptureSubToolbar,
  CaptureMagnifier,
  ScrollCaptureSidebar,
  useScreenCapture,
  exportSelectionDataUrl,
  playShutterSound,
  drawArrow,
  applyMosaic,
  renderDrawItems,
  copyImageToClipboard,
  downloadImage,
  CaptureEditor,
  useCaptureDraw,
  OcrModal,
  recognizeTextFromImage,
  translateText,
  quickTranslate,
  type ScreenCaptureOverlayProps,
  type CaptureEditorProps,
  type OcrModalProps,
  type OcrResult,
  type OcrBlock,
  type CaptureToolbarProps,
  type CaptureSubToolbarProps,
  type CaptureMagnifierProps,
  type ScrollCaptureSidebarProps,
  type ScreenCaptureResult,
  type ScreenCapturePinItem,
  type ScreenCaptureRect,
  type ScreenCapturePoint,
  type ScreenCaptureDrawItem,
  type ScreenCaptureToolType,
  type ScreenCaptureHandleType,
} from '../../components/ScreenCapture'

// ═══ 音视频智转与媒体探针矩阵零件 ═══
export {
  MediaInfoCard,
  type MediaInfoCardProps,
  type MediaMetadataProps,
} from '../../components/MediaInfoCard'

export {
  FormatPresetMatrix,
  type FormatPresetMatrixProps,
  type PresetItem,
} from '../../components/FormatPresetMatrix'

// ═══ 桌面端透明扫码取景器零件 ═══
export {
  ScreenQrScannerViewfinder,
  ScreenQrScannerLensWindow,
  useScreenQrScanner,
  type ScreenQrScannerProps,
  type ViewfinderBounds,
} from '../../components/ScreenQrScanner'

// ═══ 全景沉浸式全局背景渲染中枢 ═══
export {
  ImmersiveBackdrop,
  type ImmersiveBackdropProps,
  type ImmersiveBackdropConfig,
} from '../../components/ImmersiveBackdrop/ImmersiveBackdrop'
export { useImmersiveBackdrop, setImmersiveBackdrop, clearImmersiveBackdrop, currentBackdrop, backdropHeight, backdropBlur, backdropBrightness, backdropSaturate, backdropMode, backdropOverlay } from '../../components/ImmersiveBackdrop/backdropStore'

export {
  useMediaValidity,
  defaultNormalizeMediaPath,
  InvalidMediaBanner,
  type UseMediaValidityOptions,
  type MediaValidityResult,
  type InvalidMediaBannerProps,
} from '../../components/MediaValidity'

export * from './media-bundles'

export { PianoKeys, type PianoKeysProps } from '../../components/PianoKeys'
export { PianoScoreBar, type PianoScoreBarProps, type PianoPlayMode } from '../../components/PianoScoreBar'
export { registerKeyboardMusicLoader, getKeyboardMusicLoader, type KeyboardSquareTrack, type KeyboardSquareTrackLoader } from '../../components/KeyboardMusicRegistry'

// 仅保留媒体与桌面控制原语导出；产品业务套件已拆分至 ./ecosystemSuites
