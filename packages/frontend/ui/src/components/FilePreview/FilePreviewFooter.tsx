import { Show, For, createMemo } from '../../utils/solidCompat';
import type { FilePreviewOptions } from './types';
import { fpTheme } from './fpTheme';
import { setPreviewImageAsWallpaper } from './setPreviewWallpaper';
import { PreviewToolButton } from './PreviewToolButton';

export interface FilePreviewFooterProps {
  options: FilePreviewOptions;
  activeFileType: string;
  activeFilename: string;
  activeUrl: string;
  zoom: number;
  textContent: string;
  onZoomChange: (delta: number) => void;
  onRotate: () => void;
  onCopyLink: () => void;
  onCopyText: () => void;
  onDownload: () => void;
  onClose: () => void;
  onOpenNative?: () => void;
  onLocate?: () => void;
  ocrActive?: boolean;
  ocrLoading?: boolean;
  ocrCount?: number;
  onToggleOcr?: () => void;
  onCopyAllOcrText?: () => void;
}

export function FilePreviewFooter(props: FilePreviewFooterProps) {
  return (
    <div
      class={fpTheme.toolbar}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* 1. 图片格式工具：缩小 / 缩放% / 放大 / 旋转 / 适应 / 复制 / OCR */}
      <Show when={props.activeFileType === 'image'}>
        <PreviewToolButton icon="i-carbon-zoom-out" title="缩小 (快捷键: -)" disabled={props.zoom <= 25} onClick={() => props.onZoomChange(-25)} />

        <button
          type="button"
          onClick={() => props.onZoomChange(100 - props.zoom)}
          class={fpTheme.toolbarTextBtn}
          title="点击复位至 100% (快捷键: 0)"
        >
          {props.zoom}%
        </button>

        <PreviewToolButton icon="i-carbon-zoom-in" title="放大 (快捷键: +)" disabled={props.zoom >= 500} onClick={() => props.onZoomChange(25)} />

        <div class={fpTheme.toolbarDivider} />

        <PreviewToolButton icon="i-carbon-rotate-clockwise" title="顺时针旋转 90° (快捷键: R)" onClick={props.onRotate} />
        <PreviewToolButton icon="i-carbon-center-to-fit" title="一键适应重置" onClick={() => props.onZoomChange(100 - props.zoom)} />
        <PreviewToolButton icon="i-carbon-copy" title="复制图片链接" onClick={props.onCopyLink} />
        <PreviewToolButton icon="i-carbon-screen" title="设为桌面背景" onClick={() => setPreviewImageAsWallpaper(props.activeUrl)} />

        <div class={fpTheme.toolbarDivider} />

        {/* 微信同款划词识图开关胶囊（窄屏智能自适应只显示图标） */}
        <PreviewToolButton
          icon="i-carbon-text-selection"
          title={props.ocrActive ? '关闭划词识图' : '开启划词识图 (可在图片上直接划词复制)'}
          label={props.ocrLoading ? '识图中' : props.ocrActive && (props.ocrCount || 0) > 0 ? `划词 (${props.ocrCount})` : '划词识图'}
          badge={props.ocrActive && (props.ocrCount || 0) > 0 ? props.ocrCount : undefined}
          active={props.ocrActive}
          loading={props.ocrLoading}
          onClick={() => props.onToggleOcr?.()}
        />

        <Show when={props.ocrActive && (props.ocrCount || 0) > 0}>
          <PreviewToolButton icon="i-carbon-copy-file" title="一键复制图片中的全部文字" label="复制全图" onClick={props.onCopyAllOcrText} />
        </Show>
      </Show>

      {/* 2. 视频格式 */}
      <Show when={props.activeFileType === 'video'}>
        <span class="hidden sm:inline text-[10px] text-[var(--text-muted)] px-1 select-none whitespace-nowrap">
          支持进度条拖动与全屏控制
        </span>
        <PreviewToolButton icon="i-carbon-copy" title="复制视频直链" label="复制直链" onClick={props.onCopyLink} />
      </Show>

      {/* 3. 文本与文档格式复制 */}
      <Show when={(props.activeFileType === 'text' || props.activeFileType === 'office') && props.textContent}>
        <PreviewToolButton icon="i-carbon-copy" title="复制文档提取全文" label="复制全文" onClick={props.onCopyText} />
      </Show>

      {/* 4. 桌面端原生程序直开 (WPS / Office / 阅读器) */}
      <Show when={props.onOpenNative || props.options?.onOpenNative || props.options?.enableNativeOpen}>
        <PreviewToolButton
          icon="i-carbon-application"
          title="调用本地系统默认关联程序直接打开"
          label="系统程序打开"
          onClick={() => (props.onOpenNative ? props.onOpenNative() : props.options?.onOpenNative?.(props.activeFilename, props.activeUrl))}
        />
      </Show>

      {/* 5. 网页预览：复制链接 + 系统浏览器打开（不提供文件下载） */}
      <Show when={props.activeFileType === 'webpage'}>
        <PreviewToolButton icon="i-carbon-copy" title="复制网页链接" label="复制链接" onClick={props.onCopyLink} />
        <PreviewToolButton
          icon="i-carbon-launch"
          title="在系统浏览器中打开"
          label="浏览器打开"
          onClick={() => {
            if (props.activeUrl) window.open(props.activeUrl, '_blank', 'noopener,noreferrer');
          }}
        />
      </Show>

      {/* 6. 通用下载（网页预览不适用） */}
      <Show when={props.activeFileType !== 'webpage'}>
        <PreviewToolButton icon="i-carbon-download" title="下载文件" onClick={props.onDownload} />
      </Show>

      {/* 6. 扩展目录定位与云端同步 */}
      <Show when={props.onLocate || props.options?.onLocate}>
        <PreviewToolButton
          icon="i-carbon-folder"
          title="在本地资源管理器中定位"
          label="定位"
          onClick={() => (props.onLocate ? props.onLocate() : props.options?.onLocate?.(props.activeFilename))}
        />
      </Show>

      <Show when={props.options?.enableBackup}>
        <PreviewToolButton
          icon={props.options?.isCloudBackedUp ? 'i-carbon-cloud-upload' : 'i-carbon-cloud'}
          title="云端备份同步"
          label={props.options?.isCloudBackedUp ? '已同步' : '同步'}
          onClick={() => props.options?.onBackup?.(props.activeFilename)}
        />
      </Show>

      {/* 7. 自定义动作 actions */}
      <For keyed={false} each={props.options?.actions}>
        {(action) => {
          const actionLabel = createMemo(() => (typeof action().label === 'function' ? action().label() : (action().label || '')));
          const actionIcon = createMemo(() => (typeof action().icon === 'function' ? action().icon() : (action().icon || '')));
          const customClass = createMemo(() => (typeof action().class === 'function' ? action().class() : (action().class || '')));
          const confirmTitle = createMemo(() => {
            const raw = action().confirmTitle;
            return typeof raw === 'function' ? raw() : raw;
          });
          const confirmDescription = createMemo(() => {
            const raw = action().confirmDescription;
            return typeof raw === 'function' ? raw() : raw;
          });

          return (
            <PreviewToolButton
              icon={actionIcon()}
              title={actionLabel() || '操作'}
              label={actionLabel() || undefined}
              class={customClass()}
              confirmTitle={confirmTitle()}
              confirmDescription={confirmDescription()}
              confirmOkVariant={action().confirmOkVariant ?? (confirmTitle() ? 'danger' : undefined)}
              onClick={() => action().onClick(props.activeFilename, props.activeUrl)}
            />
          );
        }}
      </For>

      {/* 8. 自定义底部扩展插槽 footerSlot */}
      <Show when={props.options?.footerSlot}>
        <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {typeof props.options?.footerSlot === 'function' ? props.options?.footerSlot() : props.options?.footerSlot}
        </div>
      </Show>
    </div>
  );
}
