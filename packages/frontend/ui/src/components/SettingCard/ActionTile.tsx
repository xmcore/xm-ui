import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Button } from '../Button';

export interface ActionTileProps {
  /** UnoCSS 图标类名，如 i-carbon-renew */
  icon?: string;
  /** 自定义图标节点（Logo SVG / 图片）。与 icon 二选一，优先 iconNode */
  iconNode?: JSX.Element;
  title: string | JSX.Element;
  description?: string | JSX.Element;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void | Promise<void>;
  /** 标题行右侧插槽（开关、箭头等）。点击该区域不会触发卡片 onClick */
  trailing?: JSX.Element;
  confirmTitle?: string | JSX.Element;
  confirmDescription?: string | JSX.Element;
  confirmOkText?: string;
  confirmOkVariant?: 'primary' | 'danger' | 'warning';
  confirmPlacement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
  class?: string;
}

/**
 * ActionTile — 白底宫格动作卡：图标 + 标题 + 两行说明。
 * 关于页、设置入口等多列并排场景复用，禁止再手写同样的圆角白卡片。
 */
export function ActionTile(props: ActionTileProps) {
  const needsConfirm = () => !!props.confirmTitle;

  return (
    <Button
      variant="ghost"
      size="sm"
      minimal
      fullWidth
      disabled={props.disabled}
      confirmTitle={props.confirmTitle}
      confirmDescription={props.confirmDescription}
      confirmOkText={props.confirmOkText}
      confirmOkVariant={props.confirmOkVariant}
      confirmPlacement={props.confirmPlacement}
      onClick={() => {
        if (needsConfirm() || props.disabled) return;
        void props.onClick?.();
      }}
      onConfirm={() => props.onClick?.()}
      class={`!min-h-[100px] !h-auto !w-full !items-stretch !justify-between !whitespace-normal !rounded-xl !bg-white !border !border-[var(--border-subtle)] hover:!border-[var(--brand)] hover:!bg-[var(--bg-hover)] !font-normal !text-left !shadow-none ${props.class || ''}`}
      style={{
        display: 'flex',
        'flex-direction': 'column',
        'align-items': 'stretch',
        'justify-content': 'space-between',
        padding: '14px',
        'text-align': 'left',
        'min-height': '100px',
      }}
    >
      <div class="flex items-center justify-between w-full gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <Show when={props.iconNode} fallback={
            <Show when={props.icon}>
              <span class={`${props.icon} text-base shrink-0 text-[var(--brand)]`} />
            </Show>
          }>
            <span class="w-4 h-4 shrink-0 flex items-center justify-center text-[var(--brand)]">{props.iconNode}</span>
          </Show>
          <span class="text-sm font-bold text-[var(--text-primary)] truncate">{props.title}</span>
        </div>
        <Show when={props.loading}>
          <span class="i-carbon-progress-bar-round animate-spin text-xs shrink-0 text-[var(--brand)]" />
        </Show>
        <Show when={props.trailing}>
          <div
            class="shrink-0 flex items-center"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          >
            {props.trailing}
          </div>
        </Show>
      </div>
      <Show when={props.description}>
        <span class="text-sm text-[var(--text-secondary)] mt-1.5 line-clamp-2 leading-snug text-left font-normal">
          {props.description}
        </span>
      </Show>
    </Button>
  );
}
