import { For, Show, createMemo, type JSX } from '../../utils/solidCompat';
import { IconButton } from '../IconButton';
import type { VideoOverflowAction } from '../VideoPlayer/VideoControlsOverflow';
import type { FilePreviewAction } from './types';

export interface PreviewPlayerToolsProps {
  side: 'left' | 'right';
  tone: 'dark' | 'light';
  filename: string;
  url: string;
  onCopyLink?: () => void;
  onOpenNative?: () => void;
  onDownload?: () => void;
  onLocate?: () => void;
  actions?: FilePreviewAction[];
}

/** 窄控制条已有三个点时，这些操作并进菜单，避免再在点旁边排一排白图标。 */
export function previewPlayerOverflowActions(props: PreviewPlayerToolsProps): VideoOverflowAction[] {
  const right = props.side === 'right';
  const items: VideoOverflowAction[] = [];
  if (!right && props.onCopyLink) items.push({ id: 'copy', icon: 'i-carbon-copy', label: '复制直链', onClick: () => props.onCopyLink?.() });
  if (!right && props.onLocate) items.push({ id: 'locate', icon: 'i-carbon-folder', label: '定位', onClick: () => props.onLocate?.() });
  if (right && props.onOpenNative) items.push({ id: 'native', icon: 'i-carbon-application', label: '系统程序打开', onClick: () => props.onOpenNative?.() });
  if (right && props.onDownload) items.push({ id: 'download', icon: 'i-carbon-download', label: '下载', onClick: () => props.onDownload?.() });
  if (right) {
    for (const action of props.actions || []) {
      const label = typeof action.label === 'function' ? action.label() : action.label || '操作';
      const icon = typeof action.icon === 'function' ? action.icon() : action.icon || 'i-carbon-overflow-menu-horizontal';
      const rawTitle = action.confirmTitle;
      const confirmTitle = typeof rawTitle === 'function' ? rawTitle() : rawTitle;
      const rawDesc = action.confirmDescription;
      const confirmDescription = typeof rawDesc === 'function' ? rawDesc() : rawDesc;
      items.push({
        id: `act-${label}`,
        icon,
        label,
        confirmTitle,
        confirmDescription,
        confirmOkVariant: action.confirmOkVariant ?? (confirmTitle ? 'danger' : undefined),
        onClick: () => action.onClick(props.filename, props.url),
      });
    }
  }
  return items;
}

/** 铺开时的单个按钮。左右对半由播放条按「已有图标 + 这些按钮」计算。 */
export function previewPlayerToolButtons(props: Omit<PreviewPlayerToolsProps, 'side'>): JSX.Element[] {
  const dark = props.tone === 'dark';
  const btnClass = dark
    ? '!w-7 !h-7 !text-[rgba(255,255,255,0.9)] hover:!bg-[rgba(255,255,255,0.18)] hover:!text-white'
    : '!w-7 !h-7';
  const iconBtn = (icon: string, title: string, onClick?: () => void) => (
    <IconButton icon={icon} title={title} size="sm" variant="ghost" class={btnClass} onClick={() => onClick?.()} />
  );
  const items: JSX.Element[] = [
    iconBtn('i-carbon-copy', '复制直链', props.onCopyLink),
    iconBtn('i-carbon-folder', '在本地资源管理器中定位', props.onLocate),
    iconBtn('i-carbon-application', '调用本地系统默认关联程序直接打开', props.onOpenNative),
    iconBtn('i-carbon-download', '下载文件', props.onDownload),
  ];
  for (const action of props.actions || []) {
    const label = typeof action.label === 'function' ? action.label() : action.label || '操作';
    const icon = typeof action.icon === 'function' ? action.icon() : action.icon || 'i-carbon-overflow-menu-horizontal';
    const confirmTitle = typeof action.confirmTitle === 'function' ? action.confirmTitle() : action.confirmTitle;
    const confirmDescription = typeof action.confirmDescription === 'function' ? action.confirmDescription() : action.confirmDescription;
    items.push(
      <IconButton
        icon={icon}
        title={label}
        size="sm"
        variant="ghost"
        class={btnClass}
        confirmTitle={confirmTitle}
        confirmDescription={confirmDescription}
        confirmOkVariant={action.confirmOkVariant ?? (confirmTitle ? 'danger' : undefined)}
        onClick={() => action.onClick(props.filename, props.url)}
      />,
    );
  }
  return items;
}

/** 预览底栏里和播放相关的操作，铺开时收进播放控制栏左右两侧。 */
export function PreviewPlayerTools(props: PreviewPlayerToolsProps) {
  const dark = () => props.tone === 'dark';
  const btnClass = () =>
    dark()
      ? '!w-7 !h-7 !text-[rgba(255,255,255,0.9)] hover:!bg-[rgba(255,255,255,0.18)] hover:!text-white'
      : '!w-7 !h-7';

  const iconBtn = (icon: string, title: string, onClick?: () => void) => (
    <IconButton icon={icon} title={title} size="sm" variant="ghost" class={btnClass()} onClick={() => onClick?.()} />
  );

  return (
    <div class="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
      <Show when={props.side === 'left'}>
        {iconBtn('i-carbon-copy', '复制直链', props.onCopyLink)}
        {iconBtn('i-carbon-folder', '在本地资源管理器中定位', props.onLocate)}
      </Show>
      <Show when={props.side === 'right'}>
        {iconBtn('i-carbon-application', '调用本地系统默认关联程序直接打开', props.onOpenNative)}
        {iconBtn('i-carbon-download', '下载文件', props.onDownload)}
        <For keyed={false} each={props.actions || []}>
          {(action) => {
            const label = createMemo(() => (typeof action().label === 'function' ? action().label() : action().label || '操作'));
            const icon = createMemo(() => (typeof action().icon === 'function' ? action().icon() : action().icon || 'i-carbon-overflow-menu-horizontal'));
            const confirmTitle = createMemo(() => {
              const raw = action().confirmTitle;
              return typeof raw === 'function' ? raw() : raw;
            });
            const confirmDescription = createMemo(() => {
              const raw = action().confirmDescription;
              return typeof raw === 'function' ? raw() : raw;
            });
            return (
              <IconButton
                icon={icon()}
                title={label()}
                size="sm"
                variant="ghost"
                class={btnClass()}
                confirmTitle={confirmTitle()}
                confirmDescription={confirmDescription()}
                confirmOkVariant={action().confirmOkVariant ?? (confirmTitle() ? 'danger' : undefined)}
                onClick={() => action().onClick(props.filename, props.url)}
              />
            );
          }}
        </For>
      </Show>
    </div>
  );
}
