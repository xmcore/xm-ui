import { Show, type JSX } from 'solid-js';
import { useFeedStep } from './useFeedStep';

export interface VerticalSwipeFeedProps<T> {
  /** 数据列表 */
  items: T[];
  /** 当前索引 */
  index: number;
  /** 切换索引回调 */
  onIndexChange: (index: number) => void;
  /** 渲染单页内容，active 表示当前居中的激活页 */
  renderItem: (item: T, index: number, active: boolean) => JSX.Element;
  /** 列表为空时的占位内容 */
  empty?: JSX.Element;
  /** 外层容器自定义类名 */
  class?: string;
}

/**
 * 竖向全屏滑动切换容器：
 * 支持鼠标滚轮、方向键（Up/Down）以及触屏/鼠标跟手上下拖拽切换，
 * 内置三帧（上一条 / 当前条 / 下一条）虚拟挂载与 280ms 惯性滑屏过渡。
 */
export function VerticalSwipeFeed<T>(props: VerticalSwipeFeedProps<T>) {
  const cursor = () => {
    const total = props.items.length;
    if (total === 0) return 0;
    return Math.min(Math.max(0, props.index), total - 1);
  };
  const current = () => props.items[cursor()];
  const prevItem = () => props.items[cursor() - 1];
  const nextItem = () => props.items[cursor() + 1];
  const feed = useFeedStep(() => props.items.length, cursor, props.onIndexChange);

  return (
    <div
      ref={feed.setRoot}
      class={`relative h-full w-full min-h-0 bg-[#f9fafb] overflow-hidden ${props.class || ''}`}
    >
      <Show when={current()} fallback={props.empty}>
        <div
          class="relative h-full w-full"
          style={{
            transform: `translate3d(0, ${feed.dragY()}px, 0)`,
            transition: feed.glide() ? 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
        >
          <div class="absolute inset-x-0 h-full" style={{ top: '-100%' }}>
            <Show when={prevItem()}>
              {props.renderItem(prevItem()!, cursor() - 1, false)}
            </Show>
          </div>
          <div class="absolute inset-x-0 top-0 h-full">
            {props.renderItem(current()!, cursor(), true)}
          </div>
          <div class="absolute inset-x-0 h-full" style={{ top: '100%' }}>
            <Show when={nextItem()}>
              {props.renderItem(nextItem()!, cursor() + 1, false)}
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}

export { useFeedStep };
