import { Component, For, createMemo, Show, createSignal, type Accessor, type JSX } from '../utils/solidCompat';
import { ScrollContainer, scrollItemIntoContainerCenter } from './ScrollContainer';
import { AccountCapsule } from './AccountCapsule';

export interface AccountCapsuleItem {
  /** 账号唯一标识（如 wxid / id / key） */
  id: string;
  /** 账号显示名称 / 昵称 */
  name: string;
  /** 头像图片 URL */
  avatar?: string;
  /** 是否在线 */
  online?: boolean;
  /** 账号平台 Logo 角标 */
  platform?: string;
  /** 徽标数量（未读/任务数等） */
  count?: number;
  /** 自定义悬浮气泡提示 */
  title?: string;
  /** 携带的原始业务数据对象 */
  raw?: any;
}

export interface AccountCapsuleBarProps {
  /** 账号列表（支持纯数组或 Accessor） */
  accounts: AccountCapsuleItem[] | Accessor<AccountCapsuleItem[]>;
  /** 当前选中的账号 ID（支持字符串或 Accessor，默认 'all' 表示全部） */
  selectedId: string | Accessor<string>;
  /** 选中切换回调函数 */
  onSelect: (id: string, item?: AccountCapsuleItem) => void;
  /** 全部账号的角标数量（若不传则自动统计 accounts 中所有 count 之和） */
  allCount?: number | Accessor<number>;
  /** “全部账号”胶囊显示的名称，默认为“全部账号” */
  allLabel?: string;
  /** “全部账号”胶囊的前置图标，默认为 'i-carbon-grid' */
  allIcon?: string;
  /** 是否渲染“全部账号”胶囊，默认为 true */
  showAll?: boolean;
  /** 是否支持单行滚动 ⇄ 多行网格展开，默认为 true */
  expandable?: boolean;
  /** 单个胶囊最大宽度，默认为 140 */
  maxCapsuleWidth?: number | string;
  /** 胶囊高度，默认为 26 */
  height?: number;
  /** 外层容器自定义 class */
  class?: string;
}

/**
 * AccountCapsuleBar — 全局通用生态级多账号筛选胶囊栏 (数据驱动纯组件)
 *
 * 1. 纯数据驱动：彻底解耦业务 Store，可在聊天、朋友圈、历史记录等多场景即插即用；
 * 2. 状态平滑切换：单行弹性横向滚动与多行网格展开智能无缝平替；
 * 3. 人体工学对齐：点击自动调用 scrollItemIntoContainerCenter 平滑居中；
 * 4. 严苛质量门禁：单文件 ≤ 300 行，无 CSS 斜杠不透明度语法。
 */
export const AccountCapsuleBar: Component<AccountCapsuleBarProps> = (props) => {
  const [isWrapExpanded, setIsWrapExpanded] = createSignal(false);

  const getAccounts = createMemo<AccountCapsuleItem[]>(() => {
    if (typeof props.accounts === 'function') {
      return (props.accounts as Accessor<AccountCapsuleItem[]>)() || [];
    }
    return props.accounts || [];
  });

  const getSelectedId = createMemo<string>(() => {
    if (typeof props.selectedId === 'function') {
      return (props.selectedId as Accessor<string>)();
    }
    return props.selectedId ?? 'all';
  });

  const getTotalCount = createMemo<number>(() => {
    if (props.allCount !== undefined) {
      if (typeof props.allCount === 'function') {
        return (props.allCount as Accessor<number>)();
      }
      return props.allCount;
    }
    return getAccounts().reduce((sum, acc) => sum + (acc.count || 0), 0);
  });

  const isExpandable = () => props.expandable !== false;
  const isShowAll = () => props.showAll !== false;

  const handleSelectAll = (e: MouseEvent) => {
    e.stopPropagation();
    props.onSelect('all');
    if (isExpandable()) {
      setIsWrapExpanded(!isWrapExpanded());
    }
    scrollItemIntoContainerCenter(e.currentTarget as HTMLElement);
  };

  const handleSelectAccount = (acc: AccountCapsuleItem, e: MouseEvent) => {
    e.stopPropagation();
    scrollItemIntoContainerCenter(e.currentTarget as HTMLElement);
    props.onSelect(acc.id, acc);
  };

  const renderAllCapsule = () => {
    if (!isShowAll()) return null;
    const isAllSelected = getSelectedId() === 'all';
    const allTitle = isExpandable()
      ? isWrapExpanded()
        ? '点击折叠为单行横向排布'
        : '点击展开全部账号为多行网格'
      : (props.allLabel || '全部账号');

    return (
      <AccountCapsule
        name={props.allLabel || '全部账号'}
        icon={props.allIcon || 'i-carbon-grid'}
        active={isAllSelected}
        count={getTotalCount()}
        height={props.height}
        trailingIcon={
          isExpandable()
            ? isWrapExpanded()
              ? 'i-carbon-chevron-up'
              : 'i-carbon-chevron-down'
            : undefined
        }
        title={allTitle}
        onClick={handleSelectAll}
      />
    );
  };

  const renderSingleCapsule = (acc: AccountCapsuleItem) => {
    const isSelected = getSelectedId() === acc.id;
    const defaultTitle = acc.title || `${acc.name} (${acc.id})${acc.online ? ' - 在线' : ' - 离线'}`;

    return (
      <AccountCapsule
        name={acc.name}
        avatar={acc.avatar}
        platform={acc.platform}
        online={acc.online}
        active={isSelected}
        count={acc.count || 0}
        height={props.height}
        maxWidth={props.maxCapsuleWidth ?? 140}
        title={defaultTitle}
        onClick={(e) => handleSelectAccount(acc, e)}
      />
    );
  };

  return (
    <div class={['w-full shrink-0 select-none text-xs', props.class || ''].filter(Boolean).join(' ')}>
      <Show
        when={!isWrapExpanded()}
        fallback={
          <div class="flex flex-wrap items-center gap-1.5 py-1 max-h-[140px] overflow-y-auto pr-1">
            {renderAllCapsule()}
            <For keyed={false} each={getAccounts()}>
              {(acc) => renderSingleCapsule(acc())}
            </For>
          </div>
        }
      >
        <ScrollContainer
          class="w-full py-0.5"
          contentClass="gap-1.5"
          hideScrollbar={true}
        >
          {renderAllCapsule()}
          <For keyed={false} each={getAccounts()}>
            {(acc) => renderSingleCapsule(acc())}
          </For>
        </ScrollContainer>
      </Show>
    </div>
  );
};

export default AccountCapsuleBar;
