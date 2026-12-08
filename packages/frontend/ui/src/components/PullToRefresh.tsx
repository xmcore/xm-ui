import type { JSX } from 'solid-js';
import { Show, createMemo, createSignal, onCleanup } from '../utils/solidCompat';
import { useOverscrollPull } from '../hooks/useOverscrollPull';

export type PullToRefreshStatus = 'idle' | 'pulling' | 'ready' | 'refreshing' | 'done';

export interface PullToRefreshState {
  status: PullToRefreshStatus;
  /** 当前下拉可视高度（px） */
  distance: number;
  /** 归一化进度（0 ~ 1） */
  progress: number;
}

export interface PullToRefreshProps {
  /** 触发刷新回调；不传则为纯下拉回弹彩蛋模式 */
  onRefresh?: () => Promise<void> | void;
  /** 外部受控刷新中状态 */
  refreshing?: boolean;
  /** 是否禁用下拉 */
  disabled?: boolean;
  /** 触发阈值（px），默认 72 */
  threshold?: number;
  /** 最大阻尼下拉距离（px），默认 140 */
  maxPull?: number;
  /** 刷新中停留高度（px），默认 64 */
  headHeight?: number;
  /** 刷新完成后“刷新完成”态停留时长（ms），默认 360 */
  doneDuration?: number;
  /** 是否允许桌面端鼠标左键拖拽，默认 false */
  enableMouseDrag?: boolean;
  /** 是否在收起态保持头部挂载；默认 false（收起时卸载以节省视频/宠物动画性能） */
  keepHeaderMounted?: boolean;
  /** 自定义头部渲染插槽（支持图片、视频、文字、组件、宠物等任意形态） */
  renderHeader?: (state: PullToRefreshState) => JSX.Element;
  pullingText?: string;
  readyText?: string;
  refreshingText?: string;
  doneText?: string;
  class?: string;
  headerClass?: string;
  contentClass?: string;
  children?: JSX.Element;
}

/**
 * PullToRefresh — 顶部下拉刷新与过冲彩蛋容器
 *
 * 支持“异步数据刷新”与“纯回弹品牌彩蛋（不传 onRefresh）”双模式，
 * 通过 renderHeader 透出实时下拉进度，适配图片、视频、文字、宠物等自定义展示。
 */
export function PullToRefresh(props: PullToRefreshProps) {
  let scrollEl: HTMLDivElement | undefined;
  let doneTimer: number | undefined;

  const [innerRefreshing, setInnerRefreshing] = createSignal(false);
  const [isDone, setIsDone] = createSignal(false);

  onCleanup(() => {
    if (doneTimer !== undefined) {
      window.clearTimeout(doneTimer);
      doneTimer = undefined;
    }
  });

  const threshold = () => props.threshold ?? 72;
  const maxPull = () => props.maxPull ?? 140;
  const headHeight = () => props.headHeight ?? 64;
  const isRefreshing = () => Boolean(props.refreshing ?? innerRefreshing());

  const runRefresh = async () => {
    if (!props.onRefresh || isRefreshing()) return;
    if (doneTimer !== undefined) {
      window.clearTimeout(doneTimer);
      doneTimer = undefined;
    }
    setIsDone(false);
    setInnerRefreshing(true);
    try {
      await props.onRefresh();
    } finally {
      setInnerRefreshing(false);
      const dur = props.doneDuration ?? 360;
      if (dur > 0) {
        setIsDone(true);
        doneTimer = window.setTimeout(() => {
          setIsDone(false);
          doneTimer = undefined;
        }, dur);
      }
    }
  };

  const pull = useOverscrollPull({
    direction: 'down',
    enabled: () => !props.disabled && !isRefreshing() && !isDone(),
    container: () => scrollEl,
    threshold: threshold(),
    maxPull: maxPull(),
    enableMouseDrag: props.enableMouseDrag,
    onTrigger: () => {
      if (props.onRefresh) {
        void runRefresh();
      }
    },
  });

  const currentDistance = createMemo(() => {
    if (isRefreshing() || isDone()) return headHeight();
    return pull.pullDistance();
  });

  const currentStatus = createMemo<PullToRefreshStatus>(() => {
    if (isRefreshing()) return 'refreshing';
    if (isDone()) return 'done';
    const d = pull.pullDistance();
    if (d <= 0) return 'idle';
    return d >= threshold() ? 'ready' : 'pulling';
  });

  const currentProgress = createMemo(() => {
    if (isRefreshing() || isDone()) return 1;
    return Math.min(1, currentDistance() / Math.max(1, threshold()));
  });

  const headerState = createMemo<PullToRefreshState>(() => ({
    status: currentStatus(),
    distance: currentDistance(),
    progress: currentProgress(),
  }));

  const defaultHeader = (st: PullToRefreshState) => {
    const label = () => {
      if (st.status === 'refreshing') return props.refreshingText || '正在刷新…';
      if (st.status === 'done') return props.doneText || '刷新完成';
      if (st.status === 'ready') return props.readyText || '释放立即刷新';
      return props.pullingText || '下拉刷新';
    };

    return (
      <div class="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)] select-none">
        <Show
          when={st.status === 'refreshing'}
          fallback={
            <Show
              when={st.status === 'done'}
              fallback={
                <span
                  class="i-carbon-arrow-down text-sm text-[var(--brand)] transition-transform duration-150"
                  style={{ transform: `rotate(${st.status === 'ready' ? 180 : 0}deg)` }}
                />
              }
            >
              <span class="i-carbon-checkmark text-sm text-[var(--brand)]" />
            </Show>
          }
        >
          <span class="i-carbon-circle-dash animate-spin text-sm text-[var(--brand)]" />
        </Show>
        <span>{label()}</span>
      </div>
    );
  };

  return (
    <div
      ref={(el) => {
        scrollEl = el;
      }}
      class={[
        'relative w-full h-full overflow-y-auto overflow-x-hidden overscroll-y-contain xm-scrollbar',
        props.class,
      ]}
    >
      {/* 顶部下拉露出层（收起态默认卸载，防止视频/宠物动画后台空转） */}
      <div
        class={[
          'w-full overflow-hidden flex items-center justify-center shrink-0',
          !pull.pulling() ? 'transition-[height] duration-200 ease-out' : '',
          props.headerClass,
        ]}
        style={{ height: `${currentDistance()}px` }}
      >
        <Show when={props.keepHeaderMounted || currentDistance() > 0}>
          {props.renderHeader ? props.renderHeader(headerState()) : defaultHeader(headerState())}
        </Show>
      </div>

      <div class={['w-full', props.contentClass]}>{props.children}</div>
    </div>
  );
}
