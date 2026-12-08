import { Show, type JSX } from '../utils/solidCompat';

/**
 * 公共树节点行原子零件（供 TreeView 与 FolderTree 共享，零原生 button）
 */
export interface TreeCaretProps {
  expanded: boolean;
  visible: boolean;
  loading?: boolean;
  selected?: boolean;
  onClick?: (e: MouseEvent) => void;
}

export function TreeCaret(props: TreeCaretProps) {
  return (
    <span
      role={props.visible ? 'button' : undefined}
      tabindex={props.visible ? -1 : undefined}
      class={[
        'xm-tree-caret flex items-center justify-center w-4 h-4 shrink-0 transition-transform duration-150 select-none',
        props.visible ? 'cursor-pointer opacity-100' : 'opacity-0 pointer-events-none',
        props.selected
          ? 'text-[var(--brand)]'
          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
      ]}
      onClick={(e) => {
        if (!props.visible) return;
        e.stopPropagation();
        props.onClick?.(e);
      }}
    >
      <Show
        when={!props.loading}
        fallback={<span class="text-[8px] text-[var(--brand)] animate-pulse">●</span>}
      >
        <span
          class={[
            'i-carbon-caret-right text-xs transition-transform duration-150',
            { 'rotate-90': props.expanded },
          ]}
        />
      </Show>
    </span>
  );
}

export interface TreeRowProps {
  nodeKey: string;
  label: string;
  depth: number;
  indent?: number;
  hasChildren: boolean;
  expanded: boolean;
  loading?: boolean;
  selected: boolean;
  disabled?: boolean;
  centered?: boolean;
  icon?: string | JSX.Element;
  iconColor?: string;
  badge?: number | string | JSX.Element;
  actionSlot?: JSX.Element;
  hasActionSlot?: boolean;
  onClick?: (e: MouseEvent) => void;
  onDblClick?: (e: MouseEvent) => void;
  onToggleExpand?: (e: MouseEvent) => void;
  onDragOver?: (e: DragEvent) => void;
  onDragLeave?: (e: DragEvent) => void;
  onDrop?: (e: DragEvent) => void;
}

export function TreeRow(props: TreeRowProps) {
  const indentPx = () => props.indent ?? 14;
  const paddingLeft = () =>
    props.centered ? '12px' : `${8 + props.depth * indentPx()}px`;

  return (
    <div
      role="button"
      tabindex={props.disabled ? -1 : 0}
      data-tree-key={props.nodeKey}
      aria-expanded={props.hasChildren ? props.expanded : undefined}
      aria-selected={props.selected}
      class={[
        'xm-tree-node-row group relative w-full text-left py-1.5 px-2.5 rounded-lg flex items-center gap-2 transition-all duration-150 select-none text-xs outline-none',
        props.centered ? 'justify-center' : '',
        props.disabled
          ? 'opacity-60 cursor-not-allowed text-[var(--text-muted)]'
          : 'cursor-pointer',
        props.selected
          ? 'bg-[var(--brand-10,rgba(16,185,129,0.1))] text-[var(--brand)] font-semibold ring-1 ring-inset ring-[rgba(var(--brand-rgb,16,185,129),0.28)]'
          : 'hover:bg-[var(--bg-hover,#f3f4f6)] text-[var(--text-primary)] font-normal',
      ]}
      style={{ 'padding-left': paddingLeft() }}
      onClick={(e) => {
        if (props.disabled) return;
        props.onClick?.(e);
      }}
      onDblClick={(e) => {
        if (props.disabled) return;
        props.onDblClick?.(e);
      }}
      onKeyDown={(e) => {
        if (props.disabled) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          props.onClick?.(e as unknown as MouseEvent);
        }
      }}
      onDragOver={props.onDragOver}
      onDragLeave={props.onDragLeave}
      onDrop={props.onDrop}
    >
      <TreeCaret
        expanded={props.expanded}
        visible={props.hasChildren}
        loading={props.loading}
        selected={props.selected}
        onClick={props.onToggleExpand}
      />

      <Show when={props.icon}>
        {typeof props.icon === 'string' ? (
          <span
            class={`${props.icon} text-base flex-shrink-0`}
            style={props.iconColor && !props.selected ? { color: props.iconColor } : undefined}
          />
        ) : (
          <span class="flex-shrink-0 flex items-center justify-center">
            {props.icon}
          </span>
        )}
      </Show>

      <span
        class={`${props.centered ? '' : 'flex-1'} min-w-0 truncate leading-tight`}
        title={props.label}
      >
        {props.label}
      </span>

      <div class="ml-auto shrink-0 flex items-center justify-end gap-1 pl-1">
        <Show when={props.badge !== undefined}>
          <span
            class={[
              'text-[10px] font-mono px-1.5 py-0.5 rounded-full whitespace-nowrap transition-all',
              props.hasActionSlot ? 'group-hover:hidden' : '',
              props.selected
                ? 'text-[var(--brand)] bg-[rgba(var(--brand-rgb,16,185,129),0.14)]'
                : 'text-[var(--text-muted)] bg-[var(--bg-elevated,#f3f4f6)]',
            ]}
          >
            {props.badge}
          </span>
        </Show>

        <Show when={props.hasActionSlot}>
          <div class="hidden group-hover:flex items-center shrink-0">
            {props.actionSlot}
          </div>
        </Show>
      </div>
    </div>
  );
}
