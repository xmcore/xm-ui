import { Show, type JSX } from '../utils/solidCompat';

export interface XmHubHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  badgeText?: string;
  headerExtra?: JSX.Element;
}

/**
 * XmHubHeader — Hub 页面顶部统一样式横幅
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范
 */
export function XmHubHeader(props: XmHubHeaderProps) {
  return (
    <div class="bg-[var(--bg-elevated)] px-4 sm:px-8 py-6 shrink-0 transition-colors">
      <div class="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--brand)] to-violet-600 text-white flex items-center justify-center text-xl shadow-sm">
              <span class={props.icon || 'i-carbon-dashboard'} />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight">
                  {props.title}
                </h1>
                <Show when={props.badgeText}>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)]">
                    {props.badgeText}
                  </span>
                </Show>
              </div>
              <Show when={props.subtitle}>
                <p class="text-xs text-[var(--text-secondary)] mt-0.5">
                  {props.subtitle}
                </p>
              </Show>
            </div>
          </div>
        </div>
      </div>

      <Show when={props.headerExtra}>
        <div class="w-full mt-4">
          {props.headerExtra}
        </div>
      </Show>
    </div>
  );
}

export default XmHubHeader;
