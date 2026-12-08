import { JSX, Show } from '../utils/solidCompat';
import { IconButton } from './IconButton';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface FileActionGroupProps {
  /** 目标文件物理路径 */
  filePath: string;
  /** 文件名（可选，用于二次确认文案清晰展示） */
  fileName?: string;
  /** 播放/预览回调 (若不传且处于 Tauri 桌面端环境，默认自动调起生态播放器) */
  onPreview?: (filePath: string) => void | Promise<void>;
  /** 打开文件所在目录回调 (若不传且处于 Tauri 桌面端环境，默认通过 explorer /select 高亮定位) */
  onOpenFolder?: (filePath: string) => void | Promise<void>;
  /** 复制文件路径回调 (若不传则自动写入系统剪贴板并 Toast 提示) */
  onCopyPath?: (filePath: string) => void | Promise<void>;
  /** 删除文件回调 (若不传且处于 Tauri 桌面端环境，默认调用 delete_file 物理抹除) */
  onDelete?: (filePath: string) => void | Promise<void>;
  /** 删除成功后的通知回调（例如刷新外层素材列表） */
  onDeleteSuccess?: (filePath: string) => void;
  /** 是否展示播放预览图标 (默认: true) */
  showPreview?: boolean;
  /** 是否展示定位目录图标 (默认: true) */
  showFolder?: boolean;
  /** 是否展示复制路径图标 (默认: true) */
  showCopy?: boolean;
  /** 是否展示删除图标 (默认: true) */
  showDelete?: boolean;
  /** 图标按钮尺寸 (默认: 'sm') */
  size?: 'sm' | 'md';
  /** 二次确认气泡标题 (默认: '确定彻底删除该文件吗？') */
  confirmTitle?: string;
  /** 二次确认详细描述 */
  confirmDescription?: string;
  /** 自定义容器 class */
  class?: string;
  /** 自定义容器 style */
  style?: JSX.CSSProperties;
  /** 是否禁用所有操作 */
  disabled?: boolean;
}

export function FileActionGroup(props: FileActionGroupProps) {
  const isPreviewVisible = () => props.showPreview !== false;
  const isFolderVisible = () => props.showFolder !== false;
  const isCopyVisible = () => props.showCopy !== false;
  const isDeleteVisible = () => props.showDelete !== false;

  const handlePreview = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!props.filePath) {
      toast.warning('文件路径为空，无法播放预览');
      return;
    }
    try {
      if (props.onPreview) {
        await props.onPreview(props.filePath);
      } else if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('preview_video', { videoPath: props.filePath });
        toast.success('已打开媒体预览');
      } else {
        toast.info('当前非桌面客户端，无法调起本地播放器');
      }
    } catch (err: any) {
      toast.error(`打开播放器失败: ${err?.message || err}`);
    }
  };

  const handleOpenFolder = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!props.filePath) {
      toast.warning('文件路径为空，无法打开所在目录');
      return;
    }
    try {
      if (props.onOpenFolder) {
        await props.onOpenFolder(props.filePath);
      } else if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
        const { invoke } = await import('@tauri-apps/api/core');
        try {
          await invoke('show_in_folder', { filePath: props.filePath });
        } catch {
          await invoke('show_in_explorer', { path: props.filePath });
        }
        toast.success('已在系统文件管理器中定位');
      } else {
        toast.info('当前非桌面客户端，无法定位所在目录');
      }
    } catch (err: any) {
      toast.error(`打开目录失败: ${err?.message || err}`);
    }
  };

  const handleCopyPath = async (e: MouseEvent) => {
    e.stopPropagation();
    if (!props.filePath) {
      toast.warning('文件路径为空，无法复制');
      return;
    }
    try {
      if (props.onCopyPath) {
        await props.onCopyPath(props.filePath);
      } else {
      await writeSystemClipboardText(props.filePath).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
        toast.success('文件路径已复制到剪贴板');
      }
    } catch (err: any) {
      toast.error(`复制路径失败: ${err?.message || err}`);
    }
  };

  const handleDelete = async () => {
    if (!props.filePath) return;
    try {
      if (props.onDelete) {
        await props.onDelete(props.filePath);
      } else if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__) {
        const { invoke } = await import('@tauri-apps/api/core');

        await invoke('delete_file', { filePath: props.filePath });
        toast.success('文件已从本地磁盘彻底删除');
      } else {
        toast.info('当前非桌面客户端，无法删除本地物理文件');
        return;
      }
      props.onDeleteSuccess?.(props.filePath);
    } catch (err: any) {
      toast.error(`删除文件失败: ${err?.message || err}`);
    }
  };

  const resolvedName = () => {
    if (props.fileName) return props.fileName;
    return props.filePath ? props.filePath.split(/[\\/]/).pop() || '' : '';
  };

  return (
    <div
      class={`inline-flex items-center gap-1 ${props.class || ''}`}
      style={props.style}
      onClick={(e) => e.stopPropagation()}
    >
      {/* 1. 播放预览图标 */}
      <Show when={isPreviewVisible()}>
        <IconButton
          size={props.size || 'sm'}
          icon="i-carbon-play-filled-alt"
          title="播放预览视频/媒体"
          class="text-[#4F46E5] hover:bg-[#EEF2FF]"
          disabled={props.disabled}
          onClick={handlePreview}
        />
      </Show>

      {/* 2. 定位所在目录图标 */}
      <Show when={isFolderVisible()}>
        <IconButton
          size={props.size || 'sm'}
          icon="i-carbon-folder"
          title="在系统文件资源管理器中定位并打开目录"
          class="text-[#4B5563] hover:text-[#111827] hover:bg-[#F3F4F6]"
          disabled={props.disabled}
          onClick={handleOpenFolder}
        />
      </Show>

      {/* 3. 复制文件路径图标 */}
      <Show when={isCopyVisible()}>
        <IconButton
          size={props.size || 'sm'}
          icon="i-carbon-copy"
          title="复制文件路径到剪贴板"
          class="text-[#0284C7] hover:text-[#0369A1] hover:bg-[#E0F2FE]"
          disabled={props.disabled}
          onClick={handleCopyPath}
        />
      </Show>

      {/* 4. 二次确认防误删图标 */}
      <Show when={isDeleteVisible()}>
        <IconButton
          size={props.size || 'sm'}
          icon="i-carbon-trash-can"
          hoverStyle="danger"
          title="删除本地文件 (需二次确认)"
          class="text-[#EF4444] hover:bg-[#FEE2E2]"
          disabled={props.disabled}
          confirmTitle={props.confirmTitle || '确定彻底删除该文件吗？'}
          confirmDescription={
            props.confirmDescription ||
            `文件「${resolvedName()}」将从本地磁盘永久删除，无法撤销恢复，请谨慎操作。`
          }
          confirmOkText="确定删除"
          confirmCancelText="取消"
          confirmOkVariant="danger"
          confirmPlacement="top"
          onConfirm={handleDelete}
        />
      </Show>
    </div>
  );
}
