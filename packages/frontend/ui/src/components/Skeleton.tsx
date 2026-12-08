import { createMemo, For, JSX, onSettled, omit, Show } from '../utils/solidCompat';

export type SkeletonType =
  | 'text'
  | 'title'
  | 'avatar'
  | 'card'
  | 'paragraph'
  | 'list'
  | 'detail'
  | 'page';

export interface SkeletonProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 骨架形态：基础块 (text/title/avatar/card/paragraph) 或复合预设 (list/detail/page) */
  type?: SkeletonType;
  /** 段落或列表条目数，默认 3 */
  rows?: number;
  /** 是否开启动效，默认 true */
  active?: boolean;
  /** 是否使用平滑扫光 Shimmer 动效（false 时回退脉冲呼吸），默认 true */
  shimmer?: boolean;
  /** 兼容常见 paragraph 对象传参 */
  paragraph?: boolean | { rows?: number };
}

/**
 * Skeleton — 全生态统一骨架屏组件
 * 支持平滑扫光 Shimmer 动效与基础/列表/详情/整页四类复合预设。
 */
export function Skeleton(props: SkeletonProps) {
  const others = omit(props, 'type', 'rows', 'active', 'shimmer', 'paragraph', 'class');

  onSettled(() => {
    if (typeof document === 'undefined') return;
    const id = 'xm-skeleton-shimmer-style';
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
@keyframes xm-skeleton-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
.xm-skeleton-shimmer {
  background-color: rgba(15, 23, 42, 0.06);
  background-image: linear-gradient(90deg, rgba(15, 23, 42, 0.06) 25%, rgba(15, 23, 42, 0.12) 50%, rgba(15, 23, 42, 0.06) 75%);
  background-size: 200% 100%;
  animation: xm-skeleton-shimmer 1.6s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .xm-skeleton-shimmer { animation: none; }
}
`;
    document.head.appendChild(style);
    return () => style.remove();
  });

  const resolvedType = createMemo<SkeletonType>(() => {
    if (props.type) return props.type;
    if (props.paragraph) return 'paragraph';
    return 'text';
  });

  const resolvedRows = createMemo(() => {
    if (typeof props.rows === 'number' && props.rows > 0) return Math.min(props.rows, 20);
    if (typeof props.paragraph === 'object' && typeof props.paragraph?.rows === 'number' && props.paragraph.rows > 0) {
      return Math.min(props.paragraph.rows, 20);
    }
    return 3;
  });

  const isActive = () => props.active !== false;
  const useShimmer = () => isActive() && props.shimmer !== false;

  const barClass = () =>
    [
      'rounded-lg',
      useShimmer()
        ? 'xm-skeleton-shimmer'
        : isActive()
          ? 'bg-[rgba(15,23,42,0.09)] animate-pulse'
          : 'bg-[rgba(15,23,42,0.08)]',
    ].join(' ');

  const rowIndices = createMemo(() => Array.from({ length: resolvedRows() }, (_, idx) => idx));

  return (
    <div class={['flex flex-col gap-3 w-full', props.class || ''].join(' ')} {...others}>
      <Show when={resolvedType() === 'avatar'}>
        <div class={`w-12 h-12 rounded-full shrink-0 ${barClass()}`} />
      </Show>

      <Show when={resolvedType() === 'title'}>
        <div class={`h-6 w-1/3 ${barClass()}`} />
      </Show>

      <Show when={resolvedType() === 'text'}>
        <div class={`h-4 w-1/2 ${barClass()}`} />
      </Show>

      <Show when={resolvedType() === 'paragraph'}>
        <div class="flex flex-col gap-2">
          <For each={rowIndices()} keyed={false}>
            {(idx) => (
              <div class={`h-4 ${idx() === resolvedRows() - 1 ? 'w-2/3' : 'w-full'} ${barClass()}`} />
            )}
          </For>
        </div>
      </Show>

      <Show when={resolvedType() === 'card'}>
        <div class={`w-full h-36 rounded-xl ${barClass()}`} />
      </Show>

      <Show when={resolvedType() === 'list'}>
        <div class="flex flex-col gap-3">
          <For each={rowIndices()} keyed={false}>
            {() => (
              <div class="flex items-center gap-3 p-2.5 rounded-xl border border-[rgba(15,23,42,0.06)] bg-white">
                <div class={`w-9 h-9 rounded-full shrink-0 ${barClass()}`} />
                <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                  <div class={`h-3.5 w-2/5 ${barClass()}`} />
                  <div class={`h-2.5 w-4/5 ${barClass()}`} />
                </div>
                <div class={`w-12 h-6 rounded-md shrink-0 ${barClass()}`} />
              </div>
            )}
          </For>
        </div>
      </Show>

      <Show when={resolvedType() === 'detail'}>
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between gap-3">
            <div class={`h-6 w-2/5 ${barClass()}`} />
            <div class={`h-7 w-20 rounded-lg ${barClass()}`} />
          </div>
          <div class={`w-full h-28 rounded-xl ${barClass()}`} />
          <div class="flex flex-col gap-2">
            <div class={`h-3.5 w-full ${barClass()}`} />
            <div class={`h-3.5 w-5/6 ${barClass()}`} />
            <div class={`h-3.5 w-3/5 ${barClass()}`} />
          </div>
        </div>
      </Show>

      <Show when={resolvedType() === 'page'}>
        <div class="flex flex-col gap-4">
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-col gap-1.5 flex-1">
              <div class={`h-5 w-36 ${barClass()}`} />
              <div class={`h-3 w-56 ${barClass()}`} />
            </div>
            <div class={`h-8 w-24 rounded-lg shrink-0 ${barClass()}`} />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <For each={[0, 1, 2, 3]} keyed={false}>
              {() => (
                <div class="p-3 rounded-xl border border-[rgba(15,23,42,0.06)] bg-white flex flex-col gap-2">
                  <div class={`h-2.5 w-1/2 ${barClass()}`} />
                  <div class={`h-5 w-3/4 ${barClass()}`} />
                </div>
              )}
            </For>
          </div>
          <div class={`w-full h-36 rounded-xl ${barClass()}`} />
        </div>
      </Show>
    </div>
  );
}
