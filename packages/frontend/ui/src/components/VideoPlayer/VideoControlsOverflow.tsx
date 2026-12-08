import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useMobile } from '@xmcore/utils';
import { Popover } from '../Popover';
import { IconButton } from '../IconButton';
import { Button } from '../Button';
import { PLAYER_POPOVER_PANEL_CLASS } from '../PlayerControlBar/playbackSpeed';

export interface VideoOverflowAction {
  id: string;
  icon: string;
  label: string;
  onClick: () => void;
  active?: boolean;
  hidden?: boolean;
  children?: JSX.Element;
  confirmTitle?: string;
  confirmDescription?: string;
  confirmOkVariant?: 'primary' | 'danger' | 'warning';
}

export function VideoControlsOverflowMenu(props: {
  actions: VideoOverflowAction[];
  ariaLabel?: string;
  class?: string;
}) {
  const isMobile = useMobile();
  const visible = () => props.actions.filter((a) => !a.hidden);
  const trigger = () => (isMobile() ? 'click' : 'hover') as 'click' | 'hover';
  return (
    <Show when={visible().length > 0}>
      <Popover
        trigger={trigger()}
        placement="top"
        showArrow={true}
        noPadding={true}
        popupClass={PLAYER_POPOVER_PANEL_CLASS}
        content={
          <div class="flex flex-col gap-0.5 min-w-[148px] py-1">
            <For keyed={false} each={visible()}>
              {(a) => (
                <Show
                  when={a().children}
                  fallback={
                    <Button
                      size="sm"
                      variant="ghost"
                      class={[
                        'w-full !justify-start !gap-2 !h-9 !px-3 border-0',
                        a().active
                          ? 'bg-[var(--brand-10)] !text-[var(--brand)] font-semibold'
                          : 'hover:bg-[var(--bg-hover,#f3f4f6)] !text-[var(--text-primary,#111827)]',
                      ]}
                      confirmTitle={a().confirmTitle}
                      confirmDescription={a().confirmDescription}
                      confirmOkVariant={a().confirmOkVariant}
                      onConfirm={() => a().onClick()}
                      onClick={() => a().onClick()}
                    >
                      <span class={`${a().icon} text-base shrink-0`} />
                      <span class="text-xs truncate">{a().label}</span>
                    </Button>
                  }
                >
                  <div class="px-2 py-1">{a().children}</div>
                </Show>
              )}
            </For>
          </div>
        }
      >
        <IconButton
          size="sm"
          variant="ghost"
          icon="i-carbon-overflow-menu-horizontal text-base"
          aria-label={props.ariaLabel || '更多播放操作'}
          class={
            props.class ||
            'w-8 h-8 shrink-0 text-[rgba(255,255,255,0.88)] hover:text-white hover:bg-[rgba(255,255,255,0.12)]'
          }
        />
      </Popover>
    </Show>
  );
}