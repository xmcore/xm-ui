import { For, Show, type JSX } from '../utils/solidCompat';

export type ScheduleTimelineColor = 'brand' | 'success' | 'warning' | 'danger' | 'gray';

export type ScheduleTimelineItem =
  | {
      key: string;
      variant: 'milestone';
      icon: string;
      title: string | JSX.Element;
      suffix?: JSX.Element;
    }
  | {
      key: string;
      variant: 'event';
      time: string;
      title?: string | JSX.Element;
      color?: ScheduleTimelineColor;
      children?: JSX.Element;
    }
  | {
      key: string;
      variant: 'placeholder';
      message: string;
    };

export interface ScheduleTimelineProps {
  items: ScheduleTimelineItem[];
  class?: string;
}

const RAIL = 'w-[2px] shrink-0 rounded-full bg-[rgba(var(--brand-rgb),0.28)]';

const timeFontClass = (time: string) =>
  time.length > 5 ? 'text-[10px] leading-tight' : 'text-xs';

/** 左侧轨列：竖线只在节点上下衔接，不穿过圆点/图标 */
const RailColumn = (props: { isFirst: boolean; isLast: boolean; children: JSX.Element }) => (
  <div class="w-10 flex flex-col items-center shrink-0 self-stretch">
    <Show when={!props.isFirst}>
      <div class={`${RAIL} h-2.5`} aria-hidden="true" />
    </Show>
    <div class="relative z-10 flex justify-center bg-white px-0.5 py-0.5 rounded-full">{props.children}</div>
    <Show when={!props.isLast}>
      <div class={`${RAIL} flex-1 min-h-[0.625rem] w-[2px]`} aria-hidden="true" />
    </Show>
  </div>
);

const MilestoneRow = (props: {
  item: () => Extract<ScheduleTimelineItem, { variant: 'milestone' }>;
  isFirst: boolean;
  isLast: boolean;
}) => (
  <div class="flex gap-3 items-stretch pb-1" role="listitem">
    <RailColumn isFirst={props.isFirst} isLast={props.isLast}>
      <div class="w-9 h-9 rounded-full border-2 border-[var(--brand)] bg-[var(--brand-10)] flex items-center justify-center shadow-sm">
        <span class={`${props.item().icon} text-base text-[var(--brand)]`} />
      </div>
    </RailColumn>
    <div class="flex flex-wrap items-center gap-2 min-w-0 pt-1.5 pb-3 flex-1">
      <span class="text-sm font-bold text-[var(--text-primary)]">{props.item().title}</span>
      <Show when={props.item().suffix}>{props.item().suffix}</Show>
    </div>
  </div>
);

const EventRow = (props: {
  item: () => Extract<ScheduleTimelineItem, { variant: 'event' }>;
  isFirst: boolean;
  isLast: boolean;
}) => (
  <div class="flex gap-3 items-stretch pb-1" role="listitem">
    <RailColumn isFirst={props.isFirst} isLast={props.isLast}>
      <span
        class={`font-mono font-bold tabular-nums text-[var(--brand)] ${timeFontClass(props.item().time)}`}
      >
        {props.item().time}
      </span>
    </RailColumn>
    <div class="flex-1 min-w-0 pb-4 flex flex-col items-start">
      <Show when={props.item().title}>
        <div class="text-sm font-semibold text-[var(--text-primary)] mb-1.5">{props.item().title}</div>
      </Show>
      <Show when={props.item().children}>{props.item().children}</Show>
    </div>
  </div>
);

const PlaceholderRow = (props: {
  item: () => Extract<ScheduleTimelineItem, { variant: 'placeholder' }>;
  isFirst: boolean;
  isLast: boolean;
}) => (
  <div class="flex gap-3 items-stretch pb-1" role="listitem">
    <RailColumn isFirst={props.isFirst} isLast={props.isLast}>
      <div class="w-2.5 h-2.5 rounded-full border-2 border-[rgba(var(--brand-rgb),0.35)] bg-white" />
    </RailColumn>
    <p class="text-xs text-[var(--text-muted)] pt-1 pb-4 flex-1">{props.item().message}</p>
  </div>
);

/**
 * 日程时间轴：节点间分段竖轨（点–点衔接），不贯穿圆环/时刻文字。
 */
export function ScheduleTimeline(props: ScheduleTimelineProps) {
  const lastIndex = () => props.items.length - 1;

  return (
    <Show when={props.items.length > 0}>
      <div class={`flex flex-col ${props.class || ''}`} role="list" aria-label="时间轴">
        <For keyed={false} each={props.items}>
          {(item, index) => {
            const isFirst = index === 0;
            const isLast = index === lastIndex();
            return (
              <Show
                when={item().variant === 'milestone'}
                fallback={
                  <Show
                    when={item().variant === 'event'}
                    fallback={
                      <Show when={item().variant === 'placeholder'}>
                        <PlaceholderRow
                          item={item as () => Extract<ScheduleTimelineItem, { variant: 'placeholder' }>}
                          isFirst={isFirst}
                          isLast={isLast}
                        />
                      </Show>
                    }
                  >
                    <EventRow
                      item={item as () => Extract<ScheduleTimelineItem, { variant: 'event' }>}
                      isFirst={isFirst}
                      isLast={isLast}
                    />
                  </Show>
                }
              >
                <MilestoneRow
                  item={item as () => Extract<ScheduleTimelineItem, { variant: 'milestone' }>}
                  isFirst={isFirst}
                  isLast={isLast}
                />
              </Show>
            );
          }}
        </For>
      </div>
    </Show>
  );
}