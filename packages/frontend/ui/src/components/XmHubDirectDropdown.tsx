import { For } from '../utils/solidCompat';
import type { XmHubDirectDropdownProps, XmHubVipTier, XmHubItem } from './xmHubTypes';
import { XmDropdownPanel } from './XmDropdownPanel';

const DIRECT_CARD_THEMES: Record<XmHubVipTier, {
  cardBg: string;
  iconBg: string;
  titleHover: string;
}> = {
  flagship: {
    cardBg: 'bg-[rgba(245,158,11,0.05)] dark:bg-[rgba(245,158,11,0.09)] border-[rgba(245,158,11,0.25)] dark:border-[rgba(245,158,11,0.3)] hover:bg-[rgba(245,158,11,0.1)] dark:hover:bg-[rgba(245,158,11,0.16)]',
    iconBg: 'bg-[rgba(245,158,11,0.12)] text-amber-600 dark:text-amber-400 group-hover/card:bg-[rgba(245,158,11,0.2)]',
    titleHover: 'group-hover/card:text-amber-600 dark:group-hover/card:text-amber-400',
  },
  pro: {
    cardBg: 'bg-[rgba(139,92,246,0.05)] dark:bg-[rgba(139,92,246,0.09)] border-[rgba(139,92,246,0.25)] dark:border-[rgba(139,92,246,0.3)] hover:bg-[rgba(139,92,246,0.1)] dark:hover:bg-[rgba(139,92,246,0.16)]',
    iconBg: 'bg-[rgba(139,92,246,0.12)] text-violet-600 dark:text-violet-400 group-hover/card:bg-[rgba(139,92,246,0.2)]',
    titleHover: 'group-hover/card:text-violet-600 dark:group-hover/card:text-violet-400',
  },
  basic: {
    cardBg: 'bg-[rgba(59,130,246,0.05)] dark:bg-[rgba(59,130,246,0.09)] border-[rgba(59,130,246,0.25)] dark:border-[rgba(59,130,246,0.3)] hover:bg-[rgba(59,130,246,0.1)] dark:hover:bg-[rgba(59,130,246,0.16)]',
    iconBg: 'bg-[rgba(59,130,246,0.12)] text-blue-600 dark:text-blue-400 group-hover/card:bg-[rgba(59,130,246,0.2)]',
    titleHover: 'group-hover/card:text-blue-600 dark:group-hover/card:text-blue-400',
  },
  addon: {
    cardBg: 'bg-[rgba(6,182,212,0.05)] dark:bg-[rgba(6,182,212,0.09)] border-[rgba(6,182,212,0.25)] dark:border-[rgba(6,182,212,0.3)] hover:bg-[rgba(6,182,212,0.1)] dark:hover:bg-[rgba(6,182,212,0.16)]',
    iconBg: 'bg-[rgba(6,182,212,0.12)] text-cyan-600 dark:text-cyan-400 group-hover/card:bg-[rgba(6,182,212,0.2)]',
    titleHover: 'group-hover/card:text-cyan-600 dark:group-hover/card:text-cyan-400',
  },
};

export function XmHubDirectDropdown(props: XmHubDirectDropdownProps) {
  const triggerLabel = () => props.triggerText || '直达应用';
  const hubName = () => props.hubTitle || '同类应用';

  return (
    <XmDropdownPanel
      align={props.align || 'right'}
      group="global-header-dropdowns"
      class={`select-none ${props.class || ''}`}
      panelClass="w-[340px] sm:w-[420px] max-w-[calc(100vw-32px)] bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl shadow-2xl p-3 gap-2 backdrop-blur-md"
      trigger={(ctx) => (
        <button
          type="button"
          class={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all text-xs font-medium cursor-pointer ${
            ctx.open()
              ? 'bg-[var(--brand-10)] text-[var(--brand)] border-[var(--brand)] shadow-xs'
              : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
          } ${props.triggerClass || ''}`}
        >
          <span class="i-carbon-apps text-xs text-[var(--brand)]" />
          <span class="hidden sm:inline">{triggerLabel()}</span>
          <span class={`i-carbon-chevron-down text-[10px] transition-transform ${ctx.open() ? 'rotate-180' : ''}`} />
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div class="px-1 pb-2 text-[11px] font-bold text-[var(--text-muted)] border-b border-[var(--border)] flex items-center justify-between">
            <div class="flex items-center gap-1.5">
              <span class="i-carbon-grid text-xs text-[var(--brand)]" />
              <span>{hubName()}功能导航</span>
            </div>
            <span class="px-1.5 py-0.5 rounded text-[10px] bg-[var(--brand-10)] text-[var(--brand)] font-semibold">
              共 {props.items.length} 款
            </span>
          </div>

          <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[360px] overflow-y-auto p-1 pt-1.5 pr-1.5 -m-1">
            <For keyed={false} each={props.items}>
              {(rawItem) => {
                // keyed={false}：禁止在 For 回调内 createMemo，改用纯派生函数避免 GRAPH_GROWTH
                const item = (): XmHubItem =>
                  typeof rawItem === 'function' ? (rawItem as () => XmHubItem)() : (rawItem as XmHubItem);
                const isCurrent = () => Boolean(props.currentAppId) && item()?.id === props.currentAppId;
                const tierTheme = () => {
                  const tier = item()?.vipTier as XmHubVipTier;
                  return (tier && DIRECT_CARD_THEMES[tier]) || DIRECT_CARD_THEMES.basic;
                };

                return (
                  <div
                    onClick={() => {
                      close();
                      if (!isCurrent()) {
                        props.onSelectApp?.(item());
                      }
                    }}
                    title={item().name}
                    class={`group/card relative flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all duration-150 cursor-pointer select-none ${
                      isCurrent()
                        ? 'bg-[var(--brand-10)] border-[var(--brand)] shadow-xs ring-1 ring-inset ring-[var(--brand-20)] z-1'
                        : `${tierTheme().cardBg} hover:border-[var(--brand)] hover:shadow-xs hover:-translate-y-0.5 hover:z-10`
                    }`}
                  >
                    <div
                      class={`w-9 h-9 rounded-xl flex items-center justify-center text-lg mb-1.5 transition-transform duration-200 group-hover/card:scale-110 shadow-2xs ${
                        isCurrent()
                          ? 'bg-[var(--brand)] text-white'
                          : tierTheme().iconBg
                      }`}
                    >
                      <span class={item().icon || 'i-carbon-application'} />
                    </div>
                    <span
                      class={`text-[11px] leading-tight font-medium w-full truncate px-0.5 transition-colors ${
                        isCurrent()
                          ? 'text-[var(--brand)] font-bold'
                          : `text-[var(--text-primary)] ${tierTheme().titleHover}`
                      }`}
                    >
                      {item().name}
                    </span>
                  </div>
                );
              }}
            </For>
          </div>
        </>
      )}
    </XmDropdownPanel>
  );
}

export default XmHubDirectDropdown;
