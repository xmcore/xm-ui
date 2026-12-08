import { createSignal, createMemo, createEffect, For, Show } from '../utils/solidCompat';
import { InfiniteScroll } from './InfiniteScroll';
import { OptionItem, type SelectOption } from './SelectOptionItem';

const ROW_PX = 36;
const VIEW_PX = 200;
const OVERSCAN = 4;

export interface SelectOptionsListProps {
  options: SelectOption[];
  resetKey?: string;
  selectedValue?: string;
  onChange?: (value: string) => void;
  activeHoverVal: string | null;
  setActiveHoverVal: (val: string | null) => void;
  setOpen: (open: boolean) => void;
  onLoadMore?: () => void;
  loadingMore?: boolean;
  hasMore?: boolean;
}

export function SelectOptionsList(props: SelectOptionsListProps) {
  const [scrollTop, setScrollTop] = createSignal(0);
  const [scrollEl, setScrollEl] = createSignal<HTMLDivElement | null>(null);

  const start = createMemo(() => Math.max(0, Math.floor(scrollTop() / ROW_PX) - OVERSCAN));
  const end = createMemo(() => {
    const count = props.options.length;
    return Math.min(count, start() + Math.ceil(VIEW_PX / ROW_PX) + OVERSCAN * 2);
  });
  const slice = createMemo(() => props.options.slice(start(), end()));
  const listHeight = createMemo(() => props.options.length * ROW_PX);

  createEffect(
    () => props.resetKey,
    () => {
      setScrollTop(0);
      const el = scrollEl();
      if (el) el.scrollTop = 0;
    },
  );

  return (
    <div
      ref={setScrollEl}
      class="xm-select-options-scroll max-h-[200px] overflow-y-auto [overflow-anchor:none]"
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      <Show when={props.options.length > 0} fallback={<div class="xm-select-empty px-3 py-3 text-center text-xs">无匹配项</div>}>
        <div class="relative w-full" style={{ height: `${listHeight()}px` }}>
          <For each={slice()} keyed={false}>
            {(item, index) => (
              <div
                class="xm-select-virtual-row absolute left-0 right-0"
                style={{ top: `${(start() + index) * ROW_PX}px`, height: `${ROW_PX}px` }}
              >
                <OptionItem
                  opt={item()}
                  selectedValue={props.selectedValue}
                  onChange={props.onChange}
                  activeHoverVal={props.activeHoverVal}
                  setActiveHoverVal={props.setActiveHoverVal}
                  setOpen={props.setOpen}
                />
              </div>
            )}
          </For>
        </div>
        <Show when={props.onLoadMore}>
          <InfiniteScroll
            loading={Boolean(props.loadingMore)}
            hasMore={props.hasMore !== false}
            onLoadMore={() => props.onLoadMore?.()}
            offset={40}
            throttleMs={200}
            scrollRoot={scrollEl}
            idleText="下滑加载更多…"
            noMoreText="已加载全部"
          />
        </Show>
      </Show>
    </div>
  );
}
