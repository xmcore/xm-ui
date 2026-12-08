import { createSignal, Show, type JSX } from '../../utils/solidCompat';
import { IconButton } from '../IconButton';
import { Popconfirm } from '../Popconfirm';
import { armAsyncLoading } from '../asyncClickLoading';
import { fpTheme } from './fpTheme';

export interface PreviewToolButtonProps {
  icon: string;
  title: string;
  label?: string;
  badge?: string | number;
  disabled?: boolean;
  loading?: boolean;
  active?: boolean;
  class?: string;
  onClick?: () => void | Promise<unknown>;
  confirmTitle?: string | JSX.Element;
  confirmDescription?: string | JSX.Element;
  confirmOkText?: string;
  confirmCancelText?: string;
  confirmOkVariant?: 'primary' | 'danger' | 'warning';
}

function pillLooksActive(active?: boolean, extraClass?: string): boolean {
  if (active) return true;
  return Boolean(extraClass && /bg-\[var\(--brand/.test(extraClass));
}

/** 预览底栏：纯图标走 IconButton；带文案胶囊走 fpTheme，避免 ghost 样式把品牌胶囊洗成不可见。 */
export function PreviewToolButton(props: PreviewToolButtonProps) {
  const [pending, setPending] = createSignal(false);
  const busy = () => Boolean(props.loading || pending());
  const isPill = () => Boolean(props.label || props.badge);

  const runAction = () => {
    if (props.disabled || busy()) return;
    armAsyncLoading(props.onClick?.(), setPending);
  };

  const handleClick = () => {
    if (props.confirmTitle) return;
    runAction();
  };

  const pillBody = (
    <button
      type="button"
      title={props.title}
      disabled={props.disabled || busy()}
      class={
        pillLooksActive(props.active, props.class)
          ? fpTheme.toolbarPillActive
          : [fpTheme.toolbarPill, props.class].filter(Boolean).join(' ')
      }
      onClick={handleClick}
      onMouseDown={(e) => {
        if (e.button === 0 && !props.confirmTitle) e.preventDefault();
      }}
    >
      <Show when={busy()} fallback={<span class={`${props.icon} text-xs shrink-0`} />}>
        <span class="i-carbon-circle-dash animate-spin text-xs shrink-0" />
      </Show>
      <Show when={props.badge}>
        <span class="sm:hidden text-[9px] font-mono leading-none bg-white text-[var(--brand)] px-1 py-0.5 rounded-full font-bold">
          {props.badge}
        </span>
      </Show>
      <Show when={props.label}>
        <span class="hidden sm:inline text-[11px] leading-none">{props.label}</span>
      </Show>
    </button>
  );

  const pillNode = () => (
    <Show
      when={props.confirmTitle && !busy()}
      fallback={pillBody}
    >
      <Popconfirm
        title={props.confirmTitle!}
        description={props.confirmDescription}
        okText={props.confirmOkText}
        cancelText={props.confirmCancelText}
        okVariant={props.confirmOkVariant ?? 'danger'}
        disabled={props.disabled || busy()}
        onConfirm={runAction}
      >
        {pillBody}
      </Popconfirm>
    </Show>
  );

  return (
    <Show
      when={isPill()}
      fallback={
        <IconButton
          icon={props.icon}
          title={props.title}
          size="sm"
          variant="ghost"
          loading={props.loading || pending()}
          disabled={props.disabled}
          class={fpTheme.toolbarIconBtn}
          confirmTitle={props.confirmTitle}
          confirmDescription={props.confirmDescription}
          confirmOkText={props.confirmOkText}
          confirmCancelText={props.confirmCancelText}
          confirmOkVariant={props.confirmOkVariant}
          onClick={() => props.onClick?.()}
        />
      }
    >
      {pillNode()}
    </Show>
  );
}