import { JSX, Show, For, createMemo } from '../utils/solidCompat';
import { Empty, type EmptyProps } from './Empty';
import { InlineLoading } from './InlineLoading';

export type ProCardGridLayout = 'grid' | 'list';

export interface ProCardGridProps<T = any> {
  /** 数据源 (支持静态数组或响应式 Accessor) */
  dataSource?: readonly T[] | (() => readonly T[]) | undefined;
  /** 数据源别名兼容 (部分业务直接传入 data) */
  data?: readonly T[] | (() => readonly T[]) | undefined;
  /** 布局模式：'grid'（响应式自适应网格）或 'list'（垂直流式卡片），默认 'grid' */
  layout?: ProCardGridLayout;
  /**
   * 网格列数（仅在 layout="grid" 时生效）：
   * - 传数字 1 ~ 6：自动映射对应的响应式断点类名
   * - 传自定义类名：如 "grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
   * 默认：3 列响应式（"grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"）
   */
  cols?: number | string;
  /** 栅格/纵向间距 class，默认 'gap-4'（网格）或 'space-y-3'（列表） */
  gap?: string;
  /** 键控模式：默认 false（按索引复用）；支持 true（按引用）或自定义键提取函数 (item: T) => any */
  keyed?: boolean | ((item: T) => any);
  /** 自定义网格类名 (覆盖或替代 cols/gap 拼接) */
  gridClass?: string;
  /** 是否处于加载中状态：为 true 时自动渲染居中加载态 */
  loading?: boolean | (() => boolean);
  /** 加载文案，默认 '数据加载中…' */
  loadingText?: string;
  /** 自定义加载组件（若不传则使用内置标准 InlineLoading） */
  loadingFallback?: JSX.Element;
  /** 空状态属性：透传给生态标准 Empty 组件 */
  emptyProps?: EmptyProps;
  /** 自定义空状态插槽（若不传则根据 emptyProps 渲染标准 Empty） */
  empty?: JSX.Element;
  /** 快捷空状态操作按钮插槽（合并至 emptyProps.children） */
  emptyAction?: JSX.Element;
  /** 单个卡片/条目的渲染函数 (index 同时支持 index() 响应式调用与数字直接读取) */
  renderItem?: (item: T, index: any) => JSX.Element;
  /** children 插槽（支持直接作为 renderItem 渲染函数传入） */
  children?: ((item: T, index: any) => JSX.Element) | JSX.Element;
  /** 外层容器自定义 class */
  class?: string;
  /** 内部网格/列表容器自定义 class */
  containerClass?: string;
  /** 头部插槽（位于加载/空态/数据容器上方） */
  header?: JSX.Element;
  /** 底部插槽（例如底部分页栏，默认仅在有数据且未加载时渲染） */
  footer?: JSX.Element;
}

function resolveCols(cols?: number | string): string {
  if (!cols) {
    return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
  }
  if (typeof cols === 'number' || /^\d+$/.test(String(cols))) {
    const num = Number(cols);
    switch (num) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-1 sm:grid-cols-2';
      case 3:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 4:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
      case 5:
        return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5';
      case 6:
        return 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6';
      default:
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
    }
  }
  return String(cols);
}

/**
 * ProCardGrid — 全生态统一的高阶卡片网格与条目流数据容器
 *
 * 核心设计：
 * 1. 纯数据驱动：自动处理 loading 骨架与 Empty 空状态，彻底终结业务端手写私有 div 占位；
 * 2. 双模布局：支持 'grid'（响应式自适应网格）与 'list'（垂直流式卡片）；
 * 3. 灵活渲染：支持 renderItem 属性或直接作为 children 渲染函数；
 * 4. 零侵入插槽：支持 header 置顶与 footer 翻页插槽。
 */
export function ProCardGrid<T = any>(props: ProCardGridProps<T>) {
  const getItems = createMemo(() => {
    const ds = props.dataSource ?? props.data;
    if (typeof ds === 'function') {
      return (ds as () => readonly T[])() || [];
    }
    return ds || [];
  });

  const isLoading = createMemo(() => {
    const ld = props.loading;
    if (typeof ld === 'function') {
      return (ld as () => boolean)();
    }
    return !!ld;
  });

  const isList = () => props.layout === 'list';
  const isEmpty = createMemo(() => getItems().length === 0);

  const resolveItem = (it: any): T => {
    if (typeof it !== 'function') return it;
    const current = it();
    if (current == null || typeof current !== 'object') {
      return current;
    }
    const fnTarget = Object.assign(() => it(), {
      toJSON: () => it(),
    });
    return new Proxy(fnTarget as any, {
      get(_target, prop, receiver) {
        if (prop === 'toJSON') return () => it();
        const latest = it();
        if (latest != null && (typeof latest === 'object' || typeof latest === 'function')) {
          const val = Reflect.get(latest, prop, latest);
          if (typeof val === 'function') {
            return val.bind(latest);
          }
          return val;
        }
        return Reflect.get(latest ?? {}, prop, receiver);
      },
      has(_target, prop) {
        const latest = it();
        return latest != null && typeof latest === 'object' ? prop in latest : false;
      },
      ownKeys(_target) {
        const latest = it();
        return latest != null && typeof latest === 'object' ? Reflect.ownKeys(latest) : [];
      },
      apply() {
        return it();
      },
    }) as T;
  };

  const renderContent = (rawItem: any, idx: any) => {
    const getIndex = typeof idx === 'function' ? idx : () => Number(idx);
    const indexProxy = Object.assign(
      () => getIndex(),
      {
        valueOf: () => getIndex(),
        toString: () => String(getIndex()),
        [Symbol.toPrimitive]: (hint: string) => (hint === 'string' ? String(getIndex()) : getIndex()),
      }
    );
    const item = resolveItem(rawItem);
    if (typeof props.renderItem === 'function') {
      return props.renderItem(item, indexProxy as any);
    }
    if (typeof props.children === 'function') {
      return (props.children as (it: T, i: any) => JSX.Element)(item, indexProxy as any);
    }
    return null;
  };

  const resolvedEmptyProps = createMemo((): EmptyProps => {
    const ep = props.emptyProps || {};
    return {
      ...ep,
      children: ep.children ?? props.emptyAction,
    };
  });

  const resolveKeyed = () => {
    if (props.keyed !== undefined) {
      return props.keyed as any;
    }
    // 智能主键兜底：当未显式配置 keyed 时，若列表项为包含业务主键的对象，自动按主键键控，杜绝 Solid 2.0 索引非键控复用导致的 DOM 状态冻结
    return (item: any) => {
      const real = typeof item === 'function' ? item() : item;
      if (real != null && typeof real === 'object') {
        return real.id ?? real.key ?? real.uuid ?? real.wxid ?? real.token ?? real.invite_token ?? real;
      }
      return real ?? false;
    };
  };

  return (
    <div class={props.class}>
      {props.header}

      <Show
        when={!isLoading()}
        fallback={
          props.loadingFallback ?? (
            <div class="py-16 flex items-center justify-center w-full">
              <InlineLoading
                appearance="plain"
                layout="stacked"
                variant="brand"
                message={props.loadingText || '数据加载中…'}
              />
            </div>
          )
        }
      >
        <Show
          when={!isEmpty()}
          fallback={
            props.empty ?? (
              <Empty
                class="py-12"
                {...resolvedEmptyProps()}
              />
            )
          }
        >
          <Show
            when={isList()}
            fallback={
              <div
                class={props.gridClass || `grid ${resolveCols(props.cols)} ${props.gap ?? 'gap-4'} ${
                  props.containerClass || ''
                }`}
              >
                <For keyed={resolveKeyed()} each={getItems() as T[]}>
                  {(item, idx) => renderContent(item, idx)}
                </For>
              </div>
            }
          >
            <div
              class={`flex flex-col ${props.gap ?? 'gap-3'} ${
                props.containerClass || ''
              }`}
            >
              <For keyed={resolveKeyed()} each={getItems() as T[]}>
                {(item, idx) => renderContent(item, idx)}
              </For>
            </div>
          </Show>

          <Show when={props.footer}>
            {props.footer}
          </Show>
        </Show>
      </Show>
    </div>
  );
}
