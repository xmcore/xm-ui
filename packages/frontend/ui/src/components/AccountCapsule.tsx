import { createMemo, Show, omit, type Component, type JSX } from '../utils/solidCompat';
import { Avatar } from './Avatar';
import { AccountPlatformMark } from './AccountPlatformMark';

export interface AccountCapsuleProps extends JSX.HTMLAttributes<HTMLButtonElement> {
  /** 账号显示名称 / 昵称 */
  name?: string;
  /** 头像图片 URL */
  avatar?: string;
  /** 左侧前置图标（当无需头像或为功能性胶囊如“全部账号”时使用，如 'i-carbon-grid'） */
  icon?: string | JSX.Element;
  /** 右侧后置图标（如展开/折叠指示器等，如 'i-carbon-chevron-down'） */
  trailingIcon?: string | JSX.Element;
  /** 账号平台，头像右上角展示对应 Logo */
  platform?: string;
  /** 是否在线 */
  online?: boolean;
  /** 是否显示在线状态指示点，默认在 online 为布尔值时自动显示 */
  showStatus?: boolean;
  /** 是否处于激活/选中状态 */
  active?: boolean;
  /** 任务数/消息数数字徽标（> 0 时展示） */
  count?: number;
  /** 控件高度，默认 26px */
  height?: number;
  /** 最大宽度（如 140 或 '140px'），文本超长时自动截断 */
  maxWidth?: number | string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 提示文案 */
  title?: string;
  /** 自定义 class */
  class?: string;
  /** 点击事件回调 */
  onClick?: (e: MouseEvent) => void;
  /** 子元素（自定义内容插槽） */
  children?: JSX.Element;
}

/**
 * AccountCapsule — 全局通用账号胶囊零件 (生态级基准零件)
 *
 * 专为 HUD / 工作台 / 切换栏打造的大厂级账号状态胶囊：
 * 1. 同心圆贴合：头像外弧度与胶囊左侧半圆 100% 同心齐平贴合；
 * 2. 多态支持：支持真实头像+在线状态小绿点，亦支持纯图标胶囊（如“全部账号”）；
 * 3. 统计徽标：内置任务数/计数角标，选态与未选态智能反色自适应；
 * 4. 严苛质量门禁：单文件行数 ≤ 300 行，零 CSS 斜杠不透明度语法，SolidJS 2.0 纯响应式。
 */
export const AccountCapsule: Component<AccountCapsuleProps> = (props) => {
  const others = omit(
    props,
    'name',
    'avatar',
    'icon',
    'trailingIcon',
    'online',
    'platform',
    'showStatus',
    'active',
    'count',
    'height',
    'maxWidth',
    'disabled',
    'title',
    'class',
    'onClick',
    'children'
  );

  const targetHeight = createMemo(() => {
    if (typeof props.height === 'number' && props.height > 0) {
      return props.height;
    }
    return 26;
  });

  const avatarSize = createMemo(() => {
    return Math.max(16, targetHeight() - 2);
  });

  const statusDotSize = createMemo(() => {
    return Math.min(12, Math.max(7, Math.round(avatarSize() * 0.25)));
  });

  const isIconMode = () => Boolean(props.icon && !props.avatar);

  const shouldShowStatus = () => {
    if (typeof props.showStatus === 'boolean') return props.showStatus;
    return typeof props.online === 'boolean';
  };

  const styleObj = createMemo(() => {
    const s: Record<string, string> = {
      height: `${targetHeight()}px`,
      'box-sizing': 'border-box',
    };
    if (props.maxWidth !== undefined) {
      s['max-width'] = typeof props.maxWidth === 'number' ? `${props.maxWidth}px` : String(props.maxWidth);
    }
    return s;
  });

  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      title={props.title}
      style={styleObj()}
      class={[
        'flex items-center rounded-full text-[11px] transition-all shrink-0 cursor-pointer border outline-none select-none overflow-hidden',
        isIconMode() ? 'px-2.5 gap-1' : 'pl-0 pr-2.5 gap-1.5',
        props.active
          ? 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.45)] font-bold'
          : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-40)] hover:text-[var(--brand)] font-medium',
        props.disabled ? 'opacity-50 !cursor-not-allowed pointer-events-none' : '',
        props.class || '',
      ].filter(Boolean).join(' ')}
      {...others}
    >
      {/* 1. 左侧视觉区：图标模式 vs 真实头像+在线状态点模式 */}
      <Show
        when={isIconMode()}
        fallback={
          <div
            class="relative flex items-center justify-center shrink-0"
            style={{ width: `${avatarSize()}px`, height: `${avatarSize()}px` }}
          >
            <Avatar
              src={props.avatar}
              name={props.name}
              size={avatarSize()}
              class="shrink-0 w-full h-full rounded-full"
            />
            <Show when={shouldShowStatus()}>
              <div
                style={{
                  width: `${statusDotSize()}px`,
                  height: `${statusDotSize()}px`,
                }}
                class={`absolute bottom-[1px] right-[1px] rounded-full border-[1.5px] border-white z-10 box-border ${
                  props.online ? 'bg-[var(--brand)]' : 'bg-slate-400'
                }`}
              />
            </Show>
          </div>
        }
      >
        <Show when={typeof props.icon === 'string'} fallback={props.icon as JSX.Element}>
          <div class={`${props.icon as string} text-xs shrink-0`} />
        </Show>
      </Show>

      {/* 2. 中间文案区（超长自适应省略截断） */}
      <span class="truncate">
        {props.name || props.children}
      </span>
      <Show when={!isIconMode() && props.platform}>
        <AccountPlatformMark platform={props.platform} />
      </Show>

      {/* 3. 计数徽标区 */}
      <Show when={typeof props.count === 'number' && props.count > 0}>
        <span
          class={`text-[9px] px-1.5 py-0.2 rounded-full font-mono shrink-0 ${
            props.active
              ? 'bg-[var(--brand)] text-white'
              : 'bg-[var(--brand-10)] text-[var(--brand)]'
          }`}
        >
          {props.count}
        </span>
      </Show>

      {/* 4. 右侧后置图标区（如展开/折叠箭头） */}
      <Show when={props.trailingIcon}>
        <Show
          when={typeof props.trailingIcon === 'string'}
          fallback={props.trailingIcon as JSX.Element}
        >
          <span
            class={`${props.trailingIcon as string} text-[10px] ml-0.5 shrink-0 transition-transform duration-200`}
          />
        </Show>
      </Show>
    </button>
  );
};

export default AccountCapsule;
