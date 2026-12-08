import { createSignal, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface ArchiveExportButtonProps {
  /** 按钮文案，默认 '导出备份包' */
  label?: string;
  /** 自定义图标类名，默认 'i-carbon-download' */
  icon?: string;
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
  /** 导出执行回调（支持异步 Promise 自动托管 loading） */
  onExport: () => Promise<void> | void;
  /** 按钮类型 */
  type?: 'button' | 'submit' | 'reset';
  /** 额外的子元素或自定义内容 */
  children?: JSX.Element;
}

/**
 * ⚡ ArchiveExportButton — 全生态通用离线数据与多媒体归档导出按钮
 * 
 * 适用于将知识库、用户资产、媒体缓存等数据打包为 .zip 离线包时触发。
 * 遵循 SolidJS 无斜杠 CSS 类名规范与 WebView2 严苛兼容标准。
 */
export function ArchiveExportButton(props: ArchiveExportButtonProps) {
  const [internalLoading, setInternalLoading] = createSignal(false);

  const isLoading = () => props.loading ?? internalLoading();
  const isDisabled = () => (props.disabled || isLoading());

  const handleClick = async (e: MouseEvent) => {
    e.preventDefault();
    if (isDisabled()) return;

    try {
      const res = props.onExport();
      if (res instanceof Promise) {
        setInternalLoading(true);
        await res;
      }
    } finally {
      setInternalLoading(false);
    }
  };

  const baseClass = () => {
    const isCompact = (props.variant ?? 'compact') === 'compact';
    const padding = isCompact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1.5 text-xs';
    return `${padding} rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-brand flex items-center gap-1.5 transition-all select-none`;
  };

  return (
    <button
      type={props.type || 'button'}
      onClick={handleClick}
      disabled={isDisabled()}
      title={props.title || '将完整数据、清单与本地媒体素材打包导出为离线 ZIP 归档包'}
      class={`${baseClass()} ${props.class || ''} ${isDisabled() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <Show
        when={isLoading()}
        fallback={<span class={`${props.icon || 'i-carbon-download'} text-xs shrink-0`} />}
      >
        <span class="i-lucide-loader-2 animate-spin text-xs shrink-0" />
      </Show>
      <span>{props.label || '导出备份包'}</span>
      {props.children}
    </button>
  );
}
