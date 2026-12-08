import { type Component, type JSX, Show, splitProps } from '../utils/solidCompat';

export interface ScheduleEventCardProps {
  /** 主标题，如资源名或提醒类型 */
  title: string;
  /** 标题行右侧徽标区（`Tag` 等） */
  headerTags?: JSX.Element;
  /** 底栏操作区插槽；不传则不渲染底栏 */
  footer?: JSX.Element;
  /** 整卡点击（待跟进提醒等场景跳转看板） */
  onClick?: () => void;
  class?: string;
  /** 埋点 / 滚动定位用 */
  'data-reservation-id'?: string;
  children?: JSX.Element;
}

/**
 * 预约时间轴、待跟进提醒等共用的紧凑型事件卡片壳
 * 主体内容（联系人条等）走 `children`，操作按钮走 `footer` 插槽
 */
export const ScheduleEventCard: Component<ScheduleEventCardProps> = (props) => {
  const [local, rest] = splitProps(props, [
    'title',
    'headerTags',
    'footer',
    'onClick',
    'class',
    'children',
  ]);
  const interactive = () => typeof local.onClick === 'function';

  return (
    <div
      {...rest}
      role={interactive() ? 'button' : undefined}
      tabIndex={interactive() ? 0 : undefined}
      onKeyDown={(e) => {
        if (!interactive()) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          local.onClick?.();
        }
      }}
      onClick={() => local.onClick?.()}
      class={[
        'w-full max-w-[20rem] sm:max-w-[22.5rem] rounded-xl border border-[var(--border-subtle)] bg-[#f9fafb] p-3 flex flex-col gap-2 min-w-0',
        interactive() ? 'cursor-pointer hover:border-[var(--brand)] hover:shadow-2xs transition-all' : '',
        local.class,
      ]}
    >
      <div class="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] min-w-0">
        <span class="text-sm font-semibold text-[var(--text-primary)] truncate">{local.title}</span>
        <Show when={local.headerTags}>{local.headerTags}</Show>
      </div>
      <Show when={local.children}>
        <div class="min-w-0 w-full">{local.children}</div>
      </Show>
      <Show when={local.footer}>
        <div
          class="pt-1 border-t border-[var(--border-subtle)] min-w-0"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {local.footer}
        </div>
      </Show>
    </div>
  );
};