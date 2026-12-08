import { For, Show, type JSX } from '../../utils/solidCompat';
import { IconButton } from '../IconButton';
export interface CalendarProps {
  /** 当前显示的基准日期（决定显示的年月） */
  currentDate: Date;
  /** 月份切换回调 */
  onMonthChange: (newDate: Date) => void;
  /** 自定义渲染每一天的内容 */
  renderCell: (dayInfo: {
    date: Date;
    day: number;
    isToday: boolean;
    isCurrentMonth: boolean;
  }) => JSX.Element;
  /** 右上角自定义渲染（如图例、操作按钮） */
  renderHeaderRight?: () => JSX.Element;
  /** 容器自定义 CSS 类 */
  class?: string;
  /** 是否显示头部导航区 */
  showHeader?: boolean;
  /** 是否显示星期表头 */
  showWeekDays?: boolean;
  /** 语言区域设置 (zh / en) */
  locale?: 'zh' | 'en';
}

export function Calendar(props: CalendarProps) {
  const currDate = () => props.currentDate || new Date();

  const getWeekDays = () => {
    if (props.locale === 'en') {
      return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    }
    return ['一', '二', '三', '四', '五', '六', '日'];
  };
  // 计算当前显示月份的首日是星期几 (1: 星期一, ..., 7: 星期日)
  const startDayOfWeek = () => {
    const d = currDate();
    const day = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1; // JS 默认周日为 0
  };

  // 计算当前月份的总天数
  const daysInMonth = () => {
    const d = currDate();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  };

  // 动态计算该月日历需要展示的总行数 (5 行还是 6 行)
  const totalRows = () => {
    return startDayOfWeek() + daysInMonth() <= 35 ? 5 : 6;
  };

  const prevMonth = () => {
    const curr = currDate();
    props.onMonthChange(new Date(curr.getFullYear(), curr.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    const curr = currDate();
    props.onMonthChange(new Date(curr.getFullYear(), curr.getMonth() + 1, 1));
  };

  const getDayInfo = (day: number) => {
    const curr = currDate();
    const d = new Date(curr.getFullYear(), curr.getMonth(), day);
    const now = new Date();
    const isToday =
      now.getDate() === d.getDate() &&
      now.getMonth() === d.getMonth() &&
      now.getFullYear() === d.getFullYear();
      
    return {
      date: d,
      day,
      isToday,
      isCurrentMonth: true
    };
  };

  const isCurrentViewMonth = () => {
    const now = new Date();
    const curr = currDate();
    return (
      curr.getFullYear() === now.getFullYear() &&
      curr.getMonth() === now.getMonth()
    );
  };

  const returnToday = () => {
    props.onMonthChange(new Date());
  };

  return (
    <div 
      class={`bg-[var(--bg-card)] rounded-3xl shadow-sm border border-[var(--border-subtle)] flex flex-col min-h-0 overflow-hidden ${props.class || 'flex-1'}`}
      style={{ transform: 'translateZ(0)' }}
    >
      {/* 头部导航区 */}
      <Show when={props.showHeader !== false}>
        <div class="px-8 py-4 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]">
          <div class="flex items-center gap-4">
            <IconButton
              icon="i-carbon-chevron-left"
              onClick={prevMonth}
              class="!w-10 !h-10 !rounded-full hover:!bg-[var(--bg-elevated)] hover:!shadow !text-[var(--text-muted)] hover:!text-[var(--brand)]"
            />
            <span class={`text-xl font-black tracking-wider ${isCurrentViewMonth() ? 'text-[var(--brand)]' : 'text-[var(--text-primary)]'}`}>
              {currDate().getFullYear()} 年 {currDate().getMonth() + 1} 月
            </span>
            <IconButton
              icon="i-carbon-chevron-right"
              onClick={nextMonth}
              class="!w-10 !h-10 !rounded-full hover:!bg-[var(--bg-elevated)] hover:!shadow !text-[var(--text-muted)] hover:!text-[var(--brand)]"
            />
            <Show when={!isCurrentViewMonth()}>
              <IconButton
                icon="i-carbon-event"
                onClick={returnToday}
                title="回到当月"
                class="!w-10 !h-10 !rounded-full hover:!bg-[var(--bg-elevated)] hover:!shadow !text-[var(--text-muted)] hover:!text-[var(--brand)] ml-2"
              />
            </Show>
          </div>

          {/* 附加头部内容 */}
          <Show when={props.renderHeaderRight}>
            <div class="flex items-center gap-4">
              {props.renderHeaderRight?.()}
            </div>
          </Show>
        </div>
      </Show>

      {/* 星期表头 */}
      <Show when={props.showWeekDays !== false}>
        <div class="grid grid-cols-7 border-b border-[var(--border-subtle)] text-center text-xs font-black text-[var(--text-muted)] uppercase tracking-widest bg-[var(--bg-card)] z-10 shrink-0">
          <For keyed={false} each={getWeekDays()}>
            {(day) => <div class="py-4">{day()}</div>}
          </For>
        </div>
      </Show>

      {/* 日历拉伸网格体 */}
      {/* 使用动态 grid-template-rows 样式，自适应适配 5 行或 6 行布局，完美贴合容器 */}
      <div 
        class="flex-1 grid grid-cols-7 bg-[var(--bg-panel)] min-h-0"
        style={{
          'grid-template-rows': `repeat(${totalRows()}, minmax(0, 1fr))`
        }}
      >
        {/* 前置留白 */}
        <For each={Array.from({ length: startDayOfWeek() })} keyed={false}>
          {() => <div class="border-b border-r border-[var(--border-subtle)] bg-[var(--bg-panel)]" />}
        </For>

        {/* 本月实际日期格子 */}
        <For keyed={false} each={Array.from({ length: daysInMonth() }, (_, i) => getDayInfo(i + 1))}>
          {(dayInfo) => props.renderCell(dayInfo())}
        </For>

        {/* 尾部留白填充（补足到总共需要的单元格数，5行对应35个，6行对应42个） */}
        <For each={Array.from({ length: totalRows() * 7 - (startDayOfWeek() + daysInMonth()) })} keyed={false}>
          {() => <div class="border-b border-r border-[var(--border-subtle)] bg-[var(--bg-panel)]" />}
        </For>
      </div>
    </div>
  );
}
