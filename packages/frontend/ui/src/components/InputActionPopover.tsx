import { For, type JSX } from '../utils/solidCompat';
import { Popover } from './Popover';
import type { InputPopoverActionItem, InputPopoverActionKey } from './inputPopoverActions';

export interface InputActionPopoverProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: InputPopoverActionItem[];
  onAction: (key: InputPopoverActionKey, e: MouseEvent) => void;
  children: JSX.Element;
}

/**
 * 输入框激活后的带小三角悬浮功能列表弹窗（复用生态 Popover）。
 * 通过 onMouseDown preventDefault 保持输入框焦点与光标位置不丢失。
 */
export function InputActionPopover(props: InputActionPopoverProps) {
  const isOpen = () => props.open && props.actions.length > 0;

  const menuContent = () => (
    <div
      class="flex flex-wrap items-center gap-0.5 p-1"
      style={{ '-webkit-app-region': 'no-drag' } as JSX.CSSProperties}
      onMouseDown={(e) => e.preventDefault()}
    >
      <For each={props.actions} keyed={false}>
        {(itemAcc) => {
          const item = itemAcc();
          return (
            <button
              type="button"
              disabled={item.disabled}
              class={[
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors border-0 bg-transparent outline-none select-none whitespace-nowrap',
                item.disabled
                  ? 'opacity-40 cursor-not-allowed text-[var(--text-muted,#94a3b8)]'
                  : 'cursor-pointer text-[var(--text-secondary,#4b5563)] hover:bg-[var(--brand-10,rgba(37,99,235,0.1))] hover:text-[var(--brand,var(--product-brand,#2563eb))]',
              ]}
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (item.disabled) return;
                props.onAction(item.key, e);
              }}
            >
              <span class={[item.icon, 'text-xs shrink-0 pointer-events-none']} />
              <span>{item.label}</span>
            </button>
          );
        }}
      </For>
    </div>
  );

  return (
    <Popover
      trigger="manual"
      placement="top"
      showArrow={true}
      noPadding={true}
      open={isOpen()}
      onOpenChange={props.onOpenChange}
      class="w-full min-w-0 flex"
      popupClass="!rounded-lg !shadow-lg"
      content={menuContent()}
    >
      {props.children}
    </Popover>
  );
}
