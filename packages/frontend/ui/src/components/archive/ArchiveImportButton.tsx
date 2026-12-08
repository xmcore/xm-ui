import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface ArchiveImportButtonProps {
  /** 按钮文案，默认 '导入离线包' */
  label?: string;
  /** 自定义图标类名，默认 'i-carbon-upload' */
  icon?: string;
  /** 接收的文件扩展名，默认 '.zip' */
  accept?: string;
  /** 视觉变体：'compact' 适用于紧凑卡片/栏目头部，'default' 为标准按钮 */
  variant?: 'compact' | 'default';
  /** 是否处于加载中（支持外部受控） */
  loading?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 悬浮提示文案 */
  title?: string;
  /** 自定义 class */
  class?: string;
  /** 文件选中并导入执行回调（支持异步 Promise 自动托管 loading） */
  onImportFile: (file: File) => Promise<void> | void;
  /** 额外的子元素或自定义内容 */
  children?: JSX.Element;
}

/**
 * ⚡ ArchiveImportButton — 全生态通用离线数据与多媒体归档导入按钮
 * 
 * 内置隐藏文件选择器，自动重置 input 状态防止重复文件选择不触发。
 * 遵循 SolidJS 无斜杠 CSS 类名规范与 WebView2 严苛兼容标准。
 */
export function ArchiveImportButton(props: ArchiveImportButtonProps) {
  let fileInputRef: HTMLInputElement | undefined;
  const [internalLoading, setInternalLoading] = createSignal(false);

  const isLoading = () => props.loading ?? internalLoading();
  const isDisabled = () => (props.disabled || isLoading());

  const handleFileChange = async (e: Event) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file || isDisabled()) return;

    try {
      const res = props.onImportFile(file);
      if (res instanceof Promise) {
        setInternalLoading(true);
        await res;
      }
    } finally {
      setInternalLoading(false);
      if (target) {
        target.value = '';
      }
    }
  };

  const handleLabelClick = (e: MouseEvent) => {
    if (isDisabled()) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const baseClass = () => {
    const isCompact = (props.variant ?? 'compact') === 'compact';
    const padding = isCompact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs';
    return `${padding} rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-brand flex items-center gap-1.5 transition-all select-none`;
  };

  return (
    <label
      onClick={handleLabelClick}
      title={props.title || '从离线 ZIP 归档包中导入数据与关联素材'}
      class={`${baseClass()} ${props.class || ''} ${isDisabled() ? 'opacity-50 pointer-events-none cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <Show
        when={isLoading()}
        fallback={<span class={`${props.icon || 'i-carbon-upload'} text-xs shrink-0`} />}
      >
        <span class="i-lucide-loader-2 animate-spin text-xs shrink-0" />
      </Show>
      <span>{props.label || '导入离线包'}</span>
      {props.children}
      <input
        ref={fileInputRef}
        type="file"
        accept={props.accept || '.zip'}
        class="hidden"
        disabled={isDisabled()}
        onChange={handleFileChange}
      />
    </label>
  );
}
