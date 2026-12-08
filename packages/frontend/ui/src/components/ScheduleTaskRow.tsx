import { type Component, Show, For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Checkbox } from './Checkbox';

export interface ScheduleTaskTag {
  label: string;
  variant?: 'brand' | 'gray' | 'info' | 'warning' | 'danger';
  icon?: string;
}

export interface ScheduleTaskMetaItem {
  label?: string;
  value: string | JSX.Element;
  icon?: string;
  color?: string;
  /** 点击该元数据项的回调（如点击「下次执行时间」直接进入编辑） */
  onClick?: () => void;
  /** 悬停提示 */
  title?: string;
}

export interface ScheduleTaskRowProps {
  /** 任务主键或唯一标识 */
  id?: string;
  /** 序号（如 1, 2, 3...，显示为精致圆形徽章） */
  index?: number;
  /** 是否支持复选框选择 */
  selectable?: boolean;
  /** 是否处于选中态 */
  selected?: boolean;
  /** 切换选中状态的回调 */
  onToggleSelect?: (selected: boolean) => void;
  /** 图标或 Logo（支持图片 URL 或 UnoCSS 图标类名如 'i-carbon-alarm'） */
  icon?: string;
  /** 图标类型：'image'（渲染为缩略图）或 'icon'（渲染为圆角图标徽章），默认 'icon' */
  iconType?: 'image' | 'icon';
  /** 主标题（必填） */
  title: string;
  /** 主标题附加样式（如启用态品牌色 / 暂停态灰色） */
  titleClass?: string;
  /** 副标题或附言说明（可选，展示在第二行；compact 时与元数据同行） */
  subtitle?: string;
  /** 标题旁的标签组（如业务类型、周期等） */
  tags?: ScheduleTaskTag[];
  /** 第二行元数据明细（如：下次执行、错峰打散、目标数量、累计触发等） */
  metaItems?: ScheduleTaskMetaItem[];
  /** 右侧主要操作控制区插槽 */
  actions?: JSX.Element;
  /** 媒体缩略图插槽（图/视频预览，紧贴操作区左侧） */
  media?: JSX.Element;
  /** 自定义主体内容插槽（覆盖默认中间排版） */
  children?: JSX.Element;
  /** 点击整行项的回调 */
  onClick?: () => void;
  /** 行密度：default 双行卡片；compact 单行密排（调度中枢看板） */
  density?: 'default' | 'compact';
  /** 自定义样式类 */
  class?: string;
}

const TAG_CLASS: Record<string, string> = {
  gray: 'bg-gray-100 text-gray-600 border border-gray-200',
  info: 'bg-blue-50 text-blue-600 border border-blue-200',
  warning: 'bg-amber-50 text-amber-600 border border-amber-200',
  danger: 'bg-red-50 text-red-600 border border-red-200',
  brand:
    'bg-[var(--brand-10,#f0fdf4)] text-[var(--brand,#07c160)] border border-[rgba(var(--brand-rgb,7,193,96),0.2)]',
};

/**
 * ScheduleTaskRow — 全局生态统一的排期任务与流水明细项行组件
 * 深度兼顾批量配置排期微调与排期中枢管理看板双重业务场景。
 */
export const ScheduleTaskRow: Component<ScheduleTaskRowProps> = (props) => {
  const isCompact = () => props.density === 'compact';

  return (
    <div
      class={[
        'bg-white border rounded-xl transition-all flex text-xs',
        isCompact()
          ? 'px-2.5 py-1.5 flex-row items-center gap-2'
          : 'p-2.5 sm:p-3 flex-col sm:flex-row sm:items-center justify-between gap-3',
        // 【防啃边】选中只用 border，禁止外扩 ring。父级 overflow-y-auto 会强制横向裁切，
        // 贴齐左缘的 ring/box-shadow 必缺一截（docs/standards/frontend.md §11）
        props.selected
          ? 'border-[var(--brand,#07c160)] bg-[var(--brand-5,rgba(7,193,96,0.02))]'
          : 'border-gray-200 hover:border-[var(--brand-30,#86efac)]',
        props.onClick ? 'cursor-pointer' : '',
        props.class || '',
      ]}
      onClick={() => props.onClick?.()}
    >
      <div class={['flex items-center min-w-0 flex-1', isCompact() ? 'gap-2' : 'gap-2.5']}>
        <Show when={props.selectable}>
          <div class="shrink-0" onClick={(e) => e.stopPropagation()}>
            <Checkbox
              size="sm"
              checked={Boolean(props.selected)}
              onChange={(val) => props.onToggleSelect?.(val)}
            />
          </div>
        </Show>

        <Show when={typeof props.index === 'number'}>
          <span class="w-5 h-5 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-[10px] font-mono shrink-0">
            {props.index}
          </span>
        </Show>

        <Show when={props.icon}>
          <Show
            when={props.iconType === 'image'}
            fallback={
              <div
                class={[
                  'rounded-lg bg-[var(--brand-10,#f0fdf4)] text-[var(--brand,#07c160)] flex items-center justify-center shrink-0',
                  isCompact() ? 'w-6 h-6 text-sm' : 'w-7 h-7',
                ]}
              >
                <span class={props.icon} />
              </div>
            }
          >
            <img
              src={props.icon}
              alt="icon"
              referrerpolicy="no-referrer"
              class={[
                'rounded-lg object-contain shrink-0 bg-gray-50 border border-gray-100',
                isCompact() ? 'w-6 h-6' : 'w-7 h-7',
              ]}
            />
          </Show>
        </Show>

        <div
          class={[
            'min-w-0 flex-1',
            isCompact() ? 'flex items-center gap-2 flex-wrap' : 'flex flex-col justify-center',
          ]}
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <span
              class={[
                'font-semibold truncate min-w-0 transition-colors',
                props.titleClass || 'text-gray-800',
                isCompact() ? 'text-sm font-mono tabular-nums' : 'text-xs sm:text-sm',
                props.onClick
                  ? 'cursor-pointer rounded-md px-1 -mx-1 py-0.5 hover:bg-[var(--brand-10)] hover:text-[var(--brand)]'
                  : '',
              ]}
              title={props.onClick ? '配置发送时刻（点击编辑，与弹窗一致）' : props.title}
            >
              {props.title}
            </span>
            <For keyed={false} each={props.tags}>
              {(tag) => (
                <span
                  class={[
                    'text-[10px] px-1.5 py-0.5 rounded font-medium flex items-center gap-1 shrink-0 whitespace-nowrap',
                    TAG_CLASS[tag().variant || 'brand'] || TAG_CLASS.brand,
                  ]}
                >
                  <Show when={tag().icon}>
                    <span class={tag().icon} />
                  </Show>
                  <span>{tag().label}</span>
                </span>
              )}
            </For>
          </div>

          <Show when={props.subtitle || (props.metaItems && props.metaItems.length > 0)}>
            <div
              class={[
                'flex items-center text-[11px] text-gray-500 flex-wrap',
                isCompact() ? 'gap-2' : 'gap-2.5 sm:gap-3.5 mt-1',
              ]}
            >
              <Show when={props.subtitle}>
                <span
                  class={['text-gray-400 truncate', isCompact() ? 'max-w-[14rem]' : 'max-w-md']}
                  title={props.subtitle}
                >
                  {props.subtitle}
                </span>
              </Show>
              <For keyed={false} each={props.metaItems}>
                {(meta) => (
                  <span
                    class={[
                      'inline-flex items-center gap-1 shrink-0 rounded-md transition-colors',
                      meta().color || '',
                      meta().onClick
                        ? 'cursor-pointer hover:bg-[var(--brand-10)] hover:text-[var(--brand)] px-1 -mx-1 py-0.5'
                        : '',
                    ]}
                    title={meta().title}
                    onClick={(e) => {
                      e.stopPropagation();
                      meta().onClick?.();
                    }}
                  >
                    <Show when={meta().icon}>
                      <span class={meta().icon} />
                    </Show>
                    <Show when={meta().label}>
                      <span class="text-gray-400">{meta().label}:</span>
                    </Show>
                    <span class="font-mono inline-flex items-center">{meta().value}</span>
                  </span>
                )}
              </For>
            </div>
          </Show>
        </div>
      </div>

      <Show when={props.media}>
        <div
          class={['shrink-0', isCompact() ? '' : 'self-end sm:self-center']}
          onClick={(e) => e.stopPropagation()}
        >
          {props.media}
        </div>
      </Show>

      <Show when={props.actions}>
        <div
          class={['flex items-center shrink-0', isCompact() ? 'gap-1' : 'gap-2 self-end sm:self-center']}
          onClick={(e) => e.stopPropagation()}
        >
          {props.actions}
        </div>
      </Show>

      <Show when={props.children}>{props.children}</Show>
    </div>
  );
};

export default ScheduleTaskRow;
