import { onCleanup, createSignal, Show, createEffect, createTrackedEffect } from 'solid-js';

export interface FloatingSearchProps {
  value?: string;
  onInput?: (val: string) => void;
  onSearch?: (val: string) => void;
  onClear?: () => void;
  placeholder?: string;
  icon?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  shape?: 'square' | 'circle';
  variant?: 'ghost' | 'soft' | 'outline' | 'solid';
  direction?: 'auto' | 'left' | 'right';
  expandWidth?: string;
  title?: string;
  class?: string;
  buttonClass?: string;
  disabled?: boolean;
  preventSearchOnComposing?: boolean;
  defaultOpen?: boolean;
  collapsible?: boolean;
}

/**
 * FloatingSearch — 无缝一体化自适应伸缩搜索栏
 * 
 * 1. 纯净扁平无分离阴影：消除浮层与遮罩重阴影，与工具栏完全融为一体；
 * 2. 锚定常驻不遮挡图标：点击图标后从原位沿空间充裕方向（默认向左）平滑自适应伸缩展开；
 * 3. 丝滑宽度过渡动画：基于贝塞尔曲线自适应伸缩，支持即时回车/点击搜索、清空与失焦收起。
 */
export function FloatingSearch(props: FloatingSearchProps) {
  const isCollapsible = () => props.collapsible !== false;
  const isDefaultOpen = () => Boolean(props.defaultOpen || !isCollapsible());
  const [open, setOpen] = createSignal(isDefaultOpen());
  const [activeDirection, setActiveDirection] = createSignal<'left' | 'right'>(
    props.direction === 'right' ? 'right' : 'left'
  );
  const [isComposing, setIsComposing] = createSignal(false);

  let containerRef: HTMLDivElement | undefined;
  let inputRef: HTMLInputElement | undefined;

  const hasValue = () => Boolean(props.value && props.value.trim().length > 0);

  const sizeConfig = () => {
    switch (props.size) {
      case 'xs': return { height: 'h-[26px]', iconSize: 'text-xs', minW: 'w-[26px]', minWPx: '26px' };
      case 'sm': return { height: 'h-[30px]', iconSize: 'text-xs', minW: 'w-[30px]', minWPx: '30px' };
      case 'lg': return { height: 'h-[40px]', iconSize: 'text-lg', minW: 'w-[40px]', minWPx: '40px' };
      case 'md':
      default: return { height: 'h-[34px]', iconSize: 'text-sm', minW: 'w-[34px]', minWPx: '34px' };
    }
  };

  const shapeClass = () => (props.shape === 'circle' ? 'rounded-full' : 'rounded-lg');

  const inputPaddingClass = () => {
    const isCircle = props.shape === 'circle';
    if (activeDirection() === 'left') {
      return isCircle ? 'pl-4 pr-1.5' : 'pl-3.5 pr-1.5';
    }
    return isCircle ? 'pl-1.5 pr-4' : 'pl-1.5 pr-3.5';
  };

  const resolveDirection = () => {
    if (props.direction && props.direction !== 'auto') {
      return props.direction;
    }
    if (!containerRef || typeof window === 'undefined') {
      return 'left';
    }
    const rect = containerRef.getBoundingClientRect();
    const leftSpace = rect.left;
    const rightSpace = window.innerWidth - rect.right;
    return leftSpace > rightSpace ? 'left' : 'right';
  };

  const handleOpen = () => {
    if (props.disabled) return;
    setActiveDirection(resolveDirection());
    setOpen(true);
  };

  const handleClose = () => {
    if (!isCollapsible()) return;
    setOpen(false);
  };

  const handleIconClick = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.disabled) return;
    if (!open()) {
      handleOpen();
    } else {
      if (hasValue()) {
        props.onSearch?.(props.value || '');
      } else if (isCollapsible()) {
        handleClose();
      } else {
        inputRef?.focus();
      }
    }
  };

  const handleClickOutside = (e: Event) => {
    if (!isCollapsible()) return;
    if (props.defaultOpen) return;
    if (open() && containerRef && !containerRef.contains(e.target as Node)) {
      handleClose();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isCollapsible()) return;
    if (open() && e.key === 'Escape') {
      handleClose();
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', handleClickOutside, true);
    document.addEventListener('keydown', handleKeyDown, true);
    onCleanup(() => {
      document.removeEventListener('pointerdown', handleClickOutside, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    });
  }

  let isInitialMount = true;
  createTrackedEffect(() => {
    if (open()) {
      if (props.defaultOpen && isInitialMount) {
        isInitialMount = false;
        return;
      }
      setTimeout(() => {
        inputRef?.focus();
        inputRef?.select();
      }, 50);
    }
  });

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    props.onClear?.();
    props.onInput?.('');
    props.onSearch?.('');
    inputRef?.focus();
  };

  const handleInputChange = (val: string) => {
    props.onInput?.(val);
  };

  const handleInputKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isComposing() && props.preventSearchOnComposing !== false) return;
      props.onSearch?.(props.value || '');
    } else if (e.key === 'Escape') {
      handleClose();
    }
  };

  return (
    <div
      ref={containerRef}
      class={`relative inline-flex items-center shrink-0 overflow-hidden transition-all duration-300 ease-out select-none ${shapeClass()} ${
        sizeConfig().height
      } ${
        open()
          ? `${props.expandWidth || 'w-56 sm:w-72 md:w-80'} max-w-[calc(100vw-32px)] bg-[var(--bg-card,#fff)] border border-[var(--border)] focus-within:border-[var(--brand)] px-0.5`
          : `${sizeConfig().minW} bg-transparent border border-transparent`
      } ${props.class || ''}`}
      style={{ 'box-shadow': 'none' }}
    >
      {/* 展开态输入框及操作区（随方向 order 智能自适应） */}
      <div
        class={`flex-1 flex items-center min-w-0 h-full overflow-hidden transition-opacity duration-200 ${
          activeDirection() === 'left' ? 'order-1' : 'order-2'
        } ${open() ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <input
          ref={(el) => { inputRef = el; }}
          type="text"
          class={`flex-1 min-w-0 bg-transparent border-none outline-none text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] h-full ${inputPaddingClass()}`}
          placeholder={props.placeholder || '输入关键词搜索...'}
          value={props.value || ''}
          onInput={(e) => handleInputChange(e.currentTarget.value)}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={(e) => {
            setIsComposing(false);
            handleInputChange(e.currentTarget.value);
          }}
          onKeyDown={handleInputKeyDown}
        />

        {/* 快捷清空按钮（有输入时出现） */}
        <Show when={hasValue()}>
          <button
            type="button"
            onClick={handleClear}
            class="p-1 text-[var(--text-muted)] hover:text-[var(--danger,#f43f5e)] transition-colors rounded cursor-pointer shrink-0"
            title="清空搜索"
          >
            <span class="i-carbon-close-filled text-xs block" />
          </button>
        </Show>

        {/* 显式关闭按钮 (仅在允许折叠收起模式下展示) */}
        <Show when={isCollapsible()}>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); handleClose(); }}
            class="p-1 mr-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded cursor-pointer shrink-0"
            title="收起 (Esc)"
          >
            <span class="i-carbon-close text-xs block" />
          </button>
        </Show>
      </div>

      {/* 核心搜索图标按钮：一体化常驻，绝不被遮挡覆盖！ */}
      <button
        type="button"
        disabled={props.disabled}
        onClick={handleIconClick}
        class={`flex items-center justify-center shrink-0 transition-colors cursor-pointer select-none ${shapeClass()} ${
          sizeConfig().minW
        } ${sizeConfig().height} ${
          activeDirection() === 'left' ? 'order-2' : 'order-1'
        } ${
          open()
            ? 'text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[color-mix(in_srgb,var(--brand),transparent_92%)]'
            : hasValue()
              ? 'bg-[color-mix(in_srgb,var(--brand,#01B84C),transparent_90%)] text-[var(--brand,#01B84C)]'
              : 'text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[color-mix(in_srgb,var(--brand),transparent_92%)]'
        } ${props.buttonClass || ''}`}
        title={
          open()
            ? (hasValue() ? `搜索: "${props.value}" (Enter)` : '点击收起')
            : (hasValue() ? `当前已过滤: "${props.value}" (点击展开/修改)` : (props.title || props.placeholder || '搜索'))
        }
      >
        <span class={`${props.icon || 'i-carbon-search'} ${sizeConfig().iconSize}`} />
      </button>

      {/* 存在活动搜索但处于收起态时的指示微标 */}
      <Show when={hasValue() && !open()}>
        <span
          class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--brand,#01B84C)] ring-2 ring-[var(--bg-card,#fff)] pointer-events-none animate-pulse"
          title={`当前搜索: ${props.value}`}
        />
      </Show>
    </div>
  );
}

export default FloatingSearch;
