import { Component, For, Show } from '../utils/solidCompat';
export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  /** 无 href 时，非末级项可点击回调（手册内返回上级等） */
  onClick?: () => void;
  icon?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  separator?: string | Component;
  class?: string;
}

export const XmBreadcrumb: Component<BreadcrumbProps> = (props) => {
  return (
    <nav class={`flex items-center space-x-2 text-sm text-muted ${props.class || ''}`} aria-label="Breadcrumb">
      <For keyed={false} each={props.items}>
        {(item, index) => (
          <div class="flex items-center space-x-2 select-none">
            <Show
              when={item().href}
              fallback={
                <Show
                  when={item().onClick && index < props.items.length - 1}
                  fallback={
                    <span class="flex items-center space-x-1 font-medium text-foreground">
                      <Show when={item().icon}>
                        <i class={`${item().icon} text-lg`}></i>
                      </Show>
                      <span>{item().label}</span>
                    </span>
                  }
                >
                  <button
                    type="button"
                    class="flex items-center space-x-1 font-medium text-[var(--text-secondary)] hover:text-[var(--brand)] transition-colors cursor-pointer bg-transparent border-0 p-0"
                    onClick={(e) => {
                      e.preventDefault();
                      item().onClick?.();
                    }}
                  >
                    <Show when={item().icon}>
                      <i class={`${item().icon} text-lg`}></i>
                    </Show>
                    <span>{item().label}</span>
                  </button>
                </Show>
              }
            >
              <a
                href={item().href}
                class="flex items-center space-x-1 hover:text-[var(--brand)] transition-colors cursor-pointer"
              >
                <Show when={item().icon}>
                  <i class={`${item().icon} text-lg`}></i>
                </Show>
                <span>{item().label}</span>
              </a>
            </Show>
            <Show when={index < props.items.length - 1}>
              <Show
                when={typeof props.separator === 'string'}
                fallback={
                  <span class="opacity-50">
                    <Show when={props.separator} fallback={<i class="i-carbon-chevron-right" />}>
                      {props.separator}
                    </Show>
                  </span>
                }
              >
                <span class="opacity-50 px-1">{props.separator as string}</span>
              </Show>
            </Show>
          </div>
        )}
      </For>
    </nav>
  );
};
