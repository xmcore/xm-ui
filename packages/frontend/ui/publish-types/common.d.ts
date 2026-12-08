/**
 * common.d.ts —— @xmcore/ui 通用类型与核心组件声明（由 index.d.ts 拆分而来）
 */

import type { JSX } from 'solid-js'

export type ComponentSize = 'xs' | 'sm' | 'md' | 'lg'
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
export type TagType = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'primary'
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

export interface TableColumn<T = any> {
  key: string
  title: JSX.Element
  dataIndex?: keyof T
  render?: (record: T, index: number) => JSX.Element
  width?: string | number
  align?: 'left' | 'center' | 'right'
}

// ── 片头片尾智能跳过（全生态播放器通用契约） ──
export interface VideoSkipPoints {
  /** 起播后直接跳到该秒（片头跳过） */
  introEnd?: number
  /** 播放到该秒时立即切下一集（片尾跳过） */
  outroStart?: number
  /** 片尾提前量（秒），默认 2 */
  outroLeadSeconds?: number
  /** 片尾到点回调，通常接"切下一集" */
  onOutroReached?: () => void
  /** 用户点"撤销跳过"时回调 */
  onUndo?: (kind: 'intro' | 'outro') => void
}

export interface SkipNotice {
  kind: 'intro' | 'outro'
  seconds: number
}

export declare const VideoSkipNotice: (props: {
  notice: SkipNotice | null
  onUndo: () => void
  onDismiss: () => void
}) => JSX.Element

export declare const VideoPlayerSkipLayer: (props: {
  skipPoints: () => VideoSkipPoints | undefined
  currentTime: () => number
  duration: () => number
  playing: () => boolean
  getVideo: () => HTMLVideoElement | undefined
  seekTo: (seconds: number) => void
}) => JSX.Element

export * from './tree-and-flow'

export declare const Button: (props: {
  variant?: ButtonVariant
  size?: ComponentSize
  disabled?: boolean
  loading?: boolean
  onClick?: (e: MouseEvent) => void
  class?: string
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const IconButton: (props: {
  icon?: string
  size?: ComponentSize
  variant?: string
  disabled?: boolean
  onClick?: (e: MouseEvent) => void
  [key: string]: any
}) => JSX.Element

export declare const Input: (props: {
  value?: string
  onInput?: (e: InputEvent & { currentTarget: HTMLInputElement }) => void
  placeholder?: string
  prefixIcon?: string
  suffixIcon?: string
  clearable?: boolean
  copyable?: boolean
  pathPicker?: boolean
  disabled?: boolean
  readOnly?: boolean
  size?: ComponentSize
  [key: string]: any
}) => JSX.Element

export declare const Select: <T extends string | number = string>(props: {
  value?: T
  onChange?: (v: T) => void
  options: SelectOption[]
  placeholder?: string
  size?: ComponentSize
  [key: string]: any
}) => JSX.Element

export declare const Checkbox: (props: {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  [key: string]: any
}) => JSX.Element

export declare const Switch: (props: {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
  description?: string
  [key: string]: any
}) => JSX.Element

export declare const MetricTile: (props: {
  label: string | JSX.Element
  value: string | JSX.Element
  class?: string
}) => JSX.Element

export declare const XmChart: (props: {
  data: any[]
  xField: string
  yField?: string
  yFieldRight?: string
  yFields?: string[]
  width?: number
  height?: number
  class?: string
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const XmXAxis: (props: { type?: string; [key: string]: any }) => JSX.Element
export declare const XmYAxis: (props: { position?: 'left' | 'right'; [key: string]: any }) => JSX.Element
export declare const XmLine: (props: { field?: string; color?: string; fillArea?: boolean; smooth?: boolean; [key: string]: any }) => JSX.Element
export declare const XmTooltip: (props: { [key: string]: any }) => JSX.Element

export declare const Dialog: (props: {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  okText?: string
  cancelText?: string
  onOk?: () => void
  okLoading?: boolean
  width?: string
  fullScreen?: boolean
  hideHeader?: boolean
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Drawer: (props: {
  open: boolean
  onClose: () => void
  title?: string
  placement?: 'left' | 'right' | 'top' | 'bottom'
  width?: string
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Card: (props: {
  title?: string
  headerIcon?: string
  hoverable?: boolean
  class?: string
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Table: <T extends Record<string, any> = any>(props: {
  columns?: TableColumn<T>[]
  dataSource?: T[]
  size?: ComponentSize
  loading?: boolean
  [key: string]: any
}) => JSX.Element

export declare const Tabs: (props: {
  items: Array<{ key: string; label: string; content?: JSX.Element }>
  activeKey?: string
  onChange?: (key: string) => void
  [key: string]: any
}) => JSX.Element

export declare const SegmentedControl: (props: {
  value: string
  onChange: (v: string) => void
  options: Array<{ label: string; value: string }>
  size?: ComponentSize
  [key: string]: any
}) => JSX.Element

export declare const Tag: (props: {
  type?: TagType
  size?: ComponentSize
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Badge: (props: {
  variant?: string
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Tooltip: (props: {
  content: string | JSX.Element
  placement?: string
  children: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Popover: (props: {
  content: JSX.Element | string
  title?: string | JSX.Element
  trigger?: 'hover' | 'click'
  placement?: string
  children: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const Upload: (props: {
  accept?: string
  multiple?: boolean
  onChange?: (files: FileList) => void
  [key: string]: any
}) => JSX.Element

export declare const Empty: (props: { text?: string; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const Skeleton: (props: { rows?: number; [key: string]: any }) => JSX.Element
export declare const Alert: (props: { type?: 'success' | 'error' | 'warning' | 'info'; message?: string; description?: string; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const Avatar: (props: { src?: string; name?: string; size?: number; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const Divider: (props: { type?: 'horizontal' | 'vertical'; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const Progress: (props: { percent: number; status?: string; showText?: boolean; [key: string]: any }) => JSX.Element
export declare const Spin: (props: { size?: ComponentSize; [key: string]: any }) => JSX.Element
export declare const Result: (props: { status?: string; title?: string; subTitle?: string; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const BackTop: (props: { [key: string]: any }) => JSX.Element
export declare const KeepAliveView: (props: { activeKey: any; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const For: (props: any) => JSX.Element
export declare const Show: (props: any) => JSX.Element

export declare const PageContainer: (props: {
  maxWidth?: string
  fullHeight?: boolean
  withCard?: boolean
  children?: JSX.Element
  [key: string]: any
}) => JSX.Element

export declare const InlineLoading: (props: { message?: string; [key: string]: any }) => JSX.Element
export declare const Collapse: (props: { defaultActiveKey?: string[]; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const CollapsePanel: (props: { key?: string; header?: JSX.Element; children?: JSX.Element; [key: string]: any }) => JSX.Element
export declare const HighlightedText: (props: { text?: string; keywords?: string[]; [key: string]: any }) => JSX.Element
export declare const Descriptions: (props: { items?: Array<Record<string, any>>; column?: number; bordered?: boolean; [key: string]: any }) => JSX.Element
export declare const FullscreenMediaPreview: (props: { open?: boolean; url?: string; onClose?: () => void; [key: string]: any }) => JSX.Element
