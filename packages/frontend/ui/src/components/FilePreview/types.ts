export interface FilePreviewAction {
  label: string | (() => string);
  icon: string | (() => string);
  onClick: (filename: string, url?: string) => void | Promise<void>;
  confirmTitle?: string | (() => string);
  confirmDescription?: string | (() => string);
  confirmOkVariant?: 'primary' | 'danger' | 'warning';
  class?: string | (() => string);
}

/** 微信/业务位置预览元数据（归口全局 FilePreview） */
export interface FilePreviewLocationMeta {
  name: string;
  addr?: string;
  lat?: string;
  lng?: string;
}

export interface FilePreviewItem {
  filename: string;
  url?: string;
  coverUrl?: string;
  fileType?: 'image' | 'video' | 'audio' | 'text' | 'pdf' | 'office' | 'archive' | 'location' | 'webpage' | 'other';
  contentType?: string;
  size?: string;
  textContent?: string;
  location?: FilePreviewLocationMeta;
  /** 在线编辑/排版保存回调 */
  onSave?: (newContent: string) => void | Promise<void>;
  /** 溯源高亮：需要高亮定位的段落或片段 */
  highlightText?: string;
  /** 溯源高亮：需要高亮的关键词列表 */
  highlightKeywords?: string[];
  /** 打开时自动滚动定位到首个高亮标记 */
  scrollToHighlight?: boolean;
}

export interface FilePreviewOptions {
  filename?: string;
  url?: string;
  coverUrl?: string;
  fileType?: 'image' | 'video' | 'audio' | 'text' | 'pdf' | 'office' | 'archive' | 'location' | 'webpage' | 'other';
  contentType?: string;
  size?: string;
  textContent?: string;
  location?: FilePreviewLocationMeta;
  downloadDir?: string;
  localIp?: string;
  actions?: FilePreviewAction[];
  /** 胶囊悬浮工具栏自定义扩展插槽 (Slot / Custom Toolbar Element) */
  footerSlot?: any | (() => any);
  enableBackup?: boolean;
  isCloudBackedUp?: boolean;
  onBackup?: (filename: string) => void | Promise<void>;
  onLocate?: (filename: string) => void | Promise<void>;
  /** 桌面端调用系统默认程序打开原件（如 WPS / Office / Acrobat） */
  onOpenNative?: (filename: string, url?: string) => void | Promise<void>;
  /** 在线编辑/排版保存回调 */
  onSave?: (newContent: string) => void | Promise<void>;
  /** 是否开启系统原生程序直接打开按钮 */
  enableNativeOpen?: boolean;
  items?: (FilePreviewItem | string)[];
  initialIndex?: number;
  loop?: boolean;
  onIndexChange?: (index: number, item: FilePreviewItem) => void;
  enableOcr?: boolean;
  /** 是否以全屏弹窗模式呈现，默认为 true */
  fullScreen?: boolean;
  /** 关闭预览时的生命周期回调 */
  onClose?: () => void;
  /** 外壳预览时在顶栏展示的产品名与 Logo，应用内预览不传 */
  brand?: { name: string; logoUrl?: string };
  /** 稳定身份。同一条视频再次打开时，桌面唱片点击改为暂停/继续，而不是重开进度。 */
  playbackKey?: string;
  /** 溯源高亮：需要高亮定位的段落或片段 */
  highlightText?: string;
  /** 溯源高亮：需要高亮的关键词列表 */
  highlightKeywords?: string[];
  /** 打开时自动滚动定位到首个高亮标记 */
  scrollToHighlight?: boolean;
}

export interface OcrOverlayBox {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
