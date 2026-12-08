import { Show, createSignal, createMemo } from '../utils/solidCompat';
import { resolveLocalWechatAvatarDisplayUrl } from '../utils/localWechatAvatarUrl';
import { XmDropdownPanel, type XmDropdownPanelContext } from './XmDropdownPanel';
import { WechatAccountPanel } from './WechatAccountPanel';
import { Avatar } from './Avatar';
import { AccountPlatformMark } from './AccountPlatformMark';
import type {
  WechatAccountDropdownProps,
  WechatAccountOption,
} from './WechatAccountDropdown.types';

export * from './WechatAccountDropdown.types';

/**
 * WechatAccountDropdown / WechatAccountSelect — 通用微信账号切换下拉全局组件
 *
 * 采用“同构外壳 + 双模驱动 (Data-Driven / Slot)”架构：
 * 1. 触发器外壳统一提供标准圆角胶囊形态（微缩头像、账号名称、在线指示灯、折叠旋转箭头）；
 * 2. 默认模式：传入 options / value / onChange，自动渲染标准账号列表、头像、在线小绿点、对勾及全部微信选项；
 * 3. 高级 Slot 模式：传入 children 插槽，自由定制下拉浮层内容；
 * 4. 底层依托 XmDropdownPanel，自带箭头指针、点击外部自动关闭及同组互斥能力。
 */
export function WechatAccountDropdown(props: WechatAccountDropdownProps) {
  const [internalOpen, setInternalOpen] = createSignal(props.defaultOpen ?? false);

  const isControlled = () => props.open !== undefined;
  const currentOpen = () => (isControlled() ? (props.open as boolean) : internalOpen());

  const handleOpenChange = (next: boolean) => {
    if (!isControlled()) {
      setInternalOpen(next);
    }
    props.onOpenChange?.(next);
  };

  const allVal = () => props.allValue ?? 'all';
  const allTxt = () => props.allLabel ?? '全部微信 (合并统计)';
  const resolvedValue = () => props.value ?? '';

  // 解析当前选中的 option（数据驱动模式下自动推导名称与头像）
  const currentOption = createMemo(() => {
    const val = resolvedValue();
    if (props.allowAll && (val === allVal() || val === 'all')) {
      return {
        value: allVal(),
        id: allVal(),
        label: allTxt(),
        name: allTxt(),
        online: undefined,
        icon: props.allIcon,
      } as WechatAccountOption;
    }
    const list = props.options || [];
    return list.find((o) => (o.value ?? o.id ?? o.wxid) === val) || list[0] || null;
  });

  const displayName = createMemo(() => {
    if (props.name !== undefined) return props.name;
    const opt = currentOption();
    return opt?.name || opt?.label || opt?.wxid || '当前微信';
  });

  const displayAvatar = createMemo(() => {
    const raw = props.avatar !== undefined ? props.avatar : currentOption()?.avatar;
    if (!raw) return raw;
    return resolveLocalWechatAvatarDisplayUrl(raw) ?? raw;
  });

  const displayIcon = createMemo(() => {
    return currentOption()?.icon;
  });

  const displayOnline = createMemo(() => {
    if (props.online !== undefined) return props.online;
    const opt = currentOption();
    return opt?.online;
  });

  const isBlock = () => Boolean(props.block || props.class?.includes('w-full'));

  const accountAvatar = (size: number, name: string, src?: string | null, online?: boolean) => {
    const resolvedSrc = src ? resolveLocalWechatAvatarDisplayUrl(src) ?? src : src;
    if (props.renderAccountAvatar) {
      return props.renderAccountAvatar({
        size,
        name,
        src: resolvedSrc,
        online,
        showStatus: online !== undefined,
      });
    }
    return (
      <Avatar
        size={size}
        name={name}
        src={resolvedSrc ?? undefined}
        online={online}
        showStatus={online !== undefined}
        class="shrink-0 shadow-2xs"
      />
    );
  };

  const renderTrigger = (_ctx: XmDropdownPanelContext) => {
    const isAll = () => props.allowAll && (resolvedValue() === allVal() || resolvedValue() === 'all');

    return (
      <button
        type="button"
        disabled={props.disabled}
        class={`flex items-center gap-2 py-1 px-2.5 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-2xs select-none transition-all cursor-pointer hover:border-slate-300 dark:hover:border-slate-600 ${
          currentOpen() ? 'border-[var(--brand,#10b981)] ring-1 ring-inset ring-[var(--brand,#10b981)]' : ''
        } ${isBlock() ? 'w-full justify-between' : ''} ${props.class || ''}`}
        title={props.title}
      >
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <Show when={props.label}>
            <span class="text-[11px] text-slate-400 shrink-0">{props.label}</span>
          </Show>

          <Show
            when={isAll() || displayIcon()}
            fallback={accountAvatar(20, displayName(), displayAvatar(), displayOnline())}
          >
            <div class="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800 text-[10px] shadow-2xs">
              <Show when={props.allIcon || displayIcon()} fallback={<span class="i-carbon-user-multiple text-[10px] text-emerald-600 dark:text-emerald-400" />}>
                {(icon) => icon()}
              </Show>
            </div>
          </Show>

          <span class={`text-xs font-bold text-slate-700 dark:text-slate-200 truncate ${isBlock() ? 'flex-1 text-left' : 'max-w-[120px]'}`}>
            {displayName()}
          </span>
          <Show when={!isAll() && currentOption()?.platform}>
            <AccountPlatformMark platform={currentOption()?.platform} />
          </Show>

          <Show when={displayOnline() !== undefined && !props.renderAccountAvatar}>
            <span
              class={`w-1.5 h-1.5 rounded-full shrink-0 ${
                displayOnline() ? 'bg-[var(--brand)] animate-pulse' : 'bg-slate-300 dark:bg-slate-600'
              }`}
            />
          </Show>
        </div>

        <div
          class={`i-carbon-chevron-down text-[10px] text-slate-400 transition-transform duration-200 shrink-0 ${
            currentOpen() ? 'rotate-180' : ''
          }`}
        />
      </button>
    );
  };

  return (
    <XmDropdownPanel
      open={currentOpen()}
      onOpenChange={handleOpenChange}
      group={props.group ?? 'global-header-dropdowns'}
      align={props.align ?? (isBlock() ? 'left' : 'right')}
      block={isBlock()}
      class={isBlock() ? 'w-full' : ''}
      arrowBg="var(--bg-card, var(--bg-panel, #ffffff))"
      arrowBorder="var(--border-subtle, #e2e8f0)"
      panelClass={`bg-[var(--bg-card,var(--bg-panel,#ffffff))] border border-[var(--border-subtle)] shadow-xl rounded-2xl overflow-hidden ${
        props.panelClass || (isBlock() ? 'w-full min-w-[220px]' : 'w-64')
      }`}
      trigger={(ctx) => renderTrigger(ctx)}
    >
      {(ctx) =>
        props.children
          ? typeof props.children === 'function'
            ? props.children(ctx)
            : props.children
          : (
            <WechatAccountPanel
              props={props}
              close={ctx.close}
              allVal={allVal()}
              allTxt={allTxt()}
              resolvedValue={resolvedValue()}
            />
          )
      }
    </XmDropdownPanel>
  );
}

export const WechatAccountSelect = WechatAccountDropdown;
export const PlatformAccountDropdown = WechatAccountDropdown;
export const PlatformAccountSelect = WechatAccountDropdown;
export default WechatAccountDropdown;
