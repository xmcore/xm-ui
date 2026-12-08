import { Show, type JSX } from '../utils/solidCompat';
import { Switch } from '../components/Switch';

export interface MobileSectionGroupProps {
  /** 可选分组标题（显示在卡片外上方） */
  title?: string | JSX.Element;
  /** 可选分组右侧操作/说明 */
  extra?: JSX.Element;
  /** 分组内容（通常为若干 MobileSettingRow） */
  children: JSX.Element;
  /** 外层附加类名 */
  class?: string;
  /** 卡片容器附加类名 */
  cardClass?: string;
}

/**
 * MobileSectionGroup — 全生态移动端大厂级浅色分组卡片容器
 *
 * 锁定纯净浅色白底（#ffffff）、细边框（#e5e7eb）与内部分割线（#f1f5f9），
 * 适用于移动端个人中心、设置页、资产列表等标准分组场景。
 */
export function MobileSectionGroup(props: MobileSectionGroupProps): JSX.Element {
  return (
    <section class={['w-full flex flex-col', props.class || ''].join(' ')}>
      <Show when={props.title || props.extra}>
        <div class="flex items-center justify-between gap-2 px-1 mb-1.5">
          <Show when={props.title}>
            <h3 class="text-[11px] font-semibold text-[#64748b] tracking-wide m-0 truncate">
              {props.title}
            </h3>
          </Show>
          <Show when={props.extra}>
            <div class="shrink-0 flex items-center gap-1.5">{props.extra}</div>
          </Show>
        </div>
      </Show>

      <div
        class={[
          'w-full rounded-2xl bg-[#ffffff] border border-[#e5e7eb] overflow-hidden divide-y divide-[#f1f5f9] shadow-[0_1px_2px_rgba(15,23,42,0.02)]',
          props.cardClass || '',
        ].join(' ')}
      >
        {props.children}
      </div>
    </section>
  );
}

export interface MobileSettingRowProps {
  /** 主标题 */
  title: string | JSX.Element;
  /** 可选副标题/辅助描述 */
  subtitle?: string | JSX.Element;
  /** 左侧 UnoCSS 图标类名（如 i-carbon-user-avatar） */
  icon?: string;
  /** 左侧图标颜色（默认跟随品牌色 var(--brand)） */
  iconColor?: string;
  /** 左侧图标底托背景色（默认使用品牌浅色 var(--brand-10)） */
  iconBg?: string;
  /** 右侧胶囊徽标文案（如「赚佣金」「v1.2.0」） */
  badge?: string | JSX.Element;
  /** 徽标是否为品牌高亮态（默认中性浅灰） */
  badgeBrand?: boolean;
  /** 右侧辅助值文案（如「已绑定」「2 台设备」） */
  value?: string | JSX.Element;
  /** 右侧自定义插槽（优先级高于 value / arrow） */
  rightSlot?: JSX.Element;
  /** 快捷开关受控值：传入 boolean 时右侧自动渲染 Switch */
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  /** 关闭开关二次确认标题（高危开关必填） */
  confirmCloseTitle?: string;
  confirmCloseDescription?: string;
  /** 是否显示右侧箭头（传入 onClick 时默认 true；Switch 模式默认 false） */
  arrow?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 点击整行回调 */
  onClick?: () => void;
  /** 附加类名 */
  class?: string;
}

/**
 * MobileSettingRow — 全生态移动端大厂级设置列表行零件
 *
 * 严格遵循 Solid 2.0 规范与 @xmcore/ui 品牌令牌体系，禁止在业务层手写重复行样式。
 */
export function MobileSettingRow(props: MobileSettingRowProps): JSX.Element {
  const isSwitchMode = () => props.checked !== undefined;
  const isClickable = () => !props.disabled && Boolean(props.onClick) && !isSwitchMode();
  const showArrow = () => {
    if (props.arrow !== undefined) return props.arrow;
    return isClickable();
  };

  const handleRowClick = () => {
    if (props.disabled) return;
    if (isSwitchMode()) return;
    props.onClick?.();
  };

  return (
    <div
      role={isClickable() ? 'button' : undefined}
      tabindex={isClickable() ? 0 : undefined}
      onClick={handleRowClick}
      onKeyDown={(e) => {
        if (isClickable() && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleRowClick();
        }
      }}
      class={[
        'w-full flex items-center justify-between gap-3 px-3.5 py-3 bg-transparent text-left transition-colors duration-150 select-none',
        isClickable() ? 'cursor-pointer hover:bg-[#f8fafc] active:bg-[#f1f5f9]' : '',
        props.disabled ? 'opacity-50 pointer-events-none' : '',
        props.class || '',
      ].join(' ')}
    >
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <Show when={props.icon}>
          <div
            class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{
              'background-color': props.iconBg || 'var(--brand-10, rgba(37, 99, 235, 0.08))',
              color: props.iconColor || 'var(--brand, #2563eb)',
            }}
          >
            <span class={[props.icon || '', 'text-base'].join(' ')} />
          </div>
        </Show>

        <div class="min-w-0 flex-1">
          <div class="text-[13px] font-semibold text-[#0f172a] leading-snug truncate">
            {props.title}
          </div>
          <Show when={props.subtitle}>
            <div class="text-[11px] text-[#64748b] leading-snug truncate mt-0.5">
              {props.subtitle}
            </div>
          </Show>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <Show when={props.badge}>
          <span
            class={[
              'text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 leading-tight',
              props.badgeBrand
                ? 'bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)]'
                : 'bg-[#f1f5f9] text-[#64748b]',
            ].join(' ')}
          >
            {props.badge}
          </span>
        </Show>

        <Show when={props.rightSlot} fallback={
          <Show when={isSwitchMode()} fallback={
            <Show when={props.value !== undefined && props.value !== null && props.value !== ''}>
              <span class="text-xs text-[#64748b] truncate max-w-[120px]">
                {props.value}
              </span>
            </Show>
          }>
            <Switch
              checked={Boolean(props.checked)}
              disabled={props.disabled}
              confirmCloseTitle={props.confirmCloseTitle}
              confirmCloseDescription={props.confirmCloseDescription}
              onChange={(val) => props.onChange?.(val)}
            />
          </Show>
        }>
          {props.rightSlot}
        </Show>

        <Show when={showArrow()}>
          <span class="i-carbon-chevron-right text-xs text-[#cbd5e1] shrink-0" />
        </Show>
      </div>
    </div>
  );
}
