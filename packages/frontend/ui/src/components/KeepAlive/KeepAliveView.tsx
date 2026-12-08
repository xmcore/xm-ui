import {
  createSignal,
  createMemo,
  createEffect,
  createContext,
  useContext,
  For,
  Show,
  untrack,
  onCleanup,
  type JSX,
} from '../../utils/solidCompat';
import type { KeepAliveViewProps, KeepAliveContextValue } from './types';

export const KeepAliveContext = createContext<KeepAliveContextValue>({
  isActive: () => true,
});

/**
 * 获取当前组件在 KeepAlive 容器中的前台激活状态
 * - 处于激活前台时返回 true；
 * - 被切换到后台隐藏时返回 false；
 * - 若组件未处于 KeepAliveView 中，默认返回 true，保持 100% 兼容性。
 */
export function useKeepAliveActive(): () => boolean {
  const ctx = useContext(KeepAliveContext);
  return ctx ? ctx.isActive : () => true;
}

/**
 * KeepAliveView — SolidJS 全生态统一页面保活容器
 * 
 * 核心特性：
 * 1. 按需懒挂载：未激活的视图绝不预先实例化，保障首屏 0 冗余挂载消耗；
 * 2. 0ms 秒开保活：首次激活后 DOM 树常驻内存，后续切换仅切换 CSS display，保留全部状态与滚动条；
 * 3. 上下文感知：向子视图提供 useKeepAliveActive() 钩子，方便后台自动暂停高频 rAF 与音频监控。
 */
function KeepAliveItem<K extends string = string>(itemProps: {
  itemKey: K;
  isActive: () => boolean;
  viewClass: string;
  viewFactory?: () => JSX.Element;
}) {
  let containerRef: HTMLDivElement | undefined;
  let savedScrollTop = 0;
  let savedChildScrollTop = 0;

  const captureScroll = () => {
    if (!containerRef) return;
    if (containerRef.scrollTop > 0) {
      savedScrollTop = containerRef.scrollTop;
    }
    // 探测内层产生滚动的子元素（如通用全景骨架壳 .hero-shell-body 或自定义滚动条）
    const inner = containerRef.querySelector('.hero-shell-body, .custom-scrollbar, .overflow-y-auto') as HTMLElement | null;
    if (inner && inner.scrollTop > 0) {
      savedChildScrollTop = inner.scrollTop;
    }
  };

  // Solid 2.0 标准两阶段：compute 阶段读响应式信号，apply 阶段执行 DOM 副作用
  createEffect(
    () => itemProps.isActive(),
    (isActive) => {
      if (containerRef) {
        containerRef.style.display = isActive ? '' : 'none';
      }
      if (isActive) {
        const top = savedScrollTop;
        const cTop = savedChildScrollTop;
        const restore = () => {
          if (containerRef && top > 0) {
            containerRef.scrollTop = top;
          }
          if (cTop > 0 && containerRef) {
            const inner = containerRef.querySelector('.hero-shell-body, .custom-scrollbar, .overflow-y-auto') as HTMLElement | null;
            if (inner) inner.scrollTop = cTop;
          }
        };
        // 多重调度还原，抗击浏览器 display: none 切换后的异步重排冲顶
        queueMicrotask(restore);
        requestAnimationFrame(restore);
        setTimeout(restore, 50);
      } else {
        captureScroll();
      }
    }
  );

  let scrollThrottleId: number | null = null;
  const throttledScrollHandler = () => {
    if (scrollThrottleId !== null) return;
    scrollThrottleId = requestAnimationFrame(() => {
      scrollThrottleId = null;
      captureScroll();
    });
  };

  onCleanup(() => {
    if (scrollThrottleId !== null) {
      cancelAnimationFrame(scrollThrottleId);
      scrollThrottleId = null;
    }
    if (containerRef) {
      containerRef.removeEventListener('scroll', throttledScrollHandler, { capture: true });
    }
  });

  // 禁止用 UnoCSS `!hidden`（display:none !important）：会压过 effect 里的
  // style.display 恢复，导致「侧栏高亮正确、主区永久白屏」。显隐只走 display。
  return (
    <div
      ref={(el) => {
        containerRef = el;
        el.addEventListener('scroll', throttledScrollHandler, { passive: true, capture: true });
        el.style.display = itemProps.isActive() ? '' : 'none';
      }}
      data-keep-alive-key={itemProps.itemKey}
      class={`xm-keep-alive-view ${itemProps.viewClass}`}
      style={{ display: itemProps.isActive() ? undefined : 'none' }}
    >
      <KeepAliveContext value={{ isActive: itemProps.isActive }}>
        {itemProps.viewFactory ? itemProps.viewFactory() : null}
      </KeepAliveContext>
    </div>
  );
}

export function KeepAliveView<K extends string = string>(props: KeepAliveViewProps<K>): JSX.Element {
  // 追踪已被激活过的 Key 集合，实现增量懒挂载（纯响应式累计派生，消除 EFFECT_RELAY_TEAR）
  const mountedKeys = createMemo<K[]>((prev = []) => {
    const list = Array.isArray(prev) ? prev : [];
    const currentKey = props.activeKey;
    if (!currentKey || !props.views || !props.views[currentKey]) return list;
    if (!list.includes(currentKey)) {
      return [...list, currentKey];
    }
    return list;
  }, props.activeKey && props.views && props.views[props.activeKey] ? [props.activeKey] : []);

  // 监听当前 activeKey 变更通知外部回调
  createEffect(
    () => props.activeKey,
    (currentKey) => {
      if (!currentKey) return;
      props.onActiveChange?.(currentKey);
    }
  );

  const isCurrentKeyMatched = createMemo(() => {
    return Boolean(props.activeKey && props.views && props.views[props.activeKey]);
  });

  return (
    <div
      class={`xm-keep-alive-root h-full w-full min-h-0 relative ${props.class || ''}`}
      style={props.style}
    >
      <Show when={isCurrentKeyMatched()} fallback={props.fallback}>
        <For keyed={false} each={mountedKeys()}>
          {(keyAcc) => {
            // Solid 2.0：keyed={false} 时 item 为 Accessor，必须解包；禁止 typeof keyAcc()（会把字符串当非函数退回 Accessor 本体导致 views 查空）
            const resolvedKey =
              typeof keyAcc === 'function' ? (keyAcc as () => K)() : (keyAcc as K);
            // 固化本项 key，避免 isActive 闭包反复读 For accessor 与 activeKey 短暂失步
            const itemKey = resolvedKey;
            const viewFactory = props.views ? props.views[itemKey] : undefined;
            const itemClass =
              typeof props.viewClass === 'function'
                ? props.viewClass(itemKey, props.activeKey === itemKey)
                : (props.viewClass || 'h-full w-full min-h-0');

            return (
              <KeepAliveItem
                itemKey={itemKey}
                isActive={() => props.activeKey === itemKey}
                viewClass={itemClass}
                viewFactory={viewFactory}
              />
            );
          }}
        </For>
      </Show>
    </div>
  );
}

export default KeepAliveView;
