import { For, Show, createMemo, createSignal, type JSX } from '../../utils/solidCompat';
import { Button } from '../../components/Button';
import { MobileTabBar, type MobileTabBarItem } from '../MobileTabBar';
import { MobileMoreSheet, type MobileMoreSheetItem } from '../MobileMoreSheet';

export interface StandardFooterAction {
  key?: string;
  label: string;
  icon?: string;
  variant?: 'primary' | 'outline' | 'ghost' | 'danger' | 'soft';
  loading?: boolean;
  disabled?: boolean;
  confirmTitle?: string;
  confirmDescription?: string;
  onClick?: () => void;
  onConfirm?: () => void;
}

export interface StandardFooterConfig {
  /** 扩展胶囊条（如继续播放条、批量选择条、进度提醒条），自动贴在底栏正上方 */
  capsule?: JSX.Element;
  /** 底部导航模式：传入导航项列表 */
  tabs?: MobileTabBarItem[];
  activeTab?: string;
  onTabChange?: (key: string) => void;
  /** 移动端底栏最大槽位（默认 5，超出自动收纳到 MobileMoreSheet） */
  maxMobileTabs?: number;
  /** 操作按钮模式：统一靠右对齐（铁律 15），尺寸锁定 sm */
  actions?: StandardFooterAction[];
  /** 左侧辅助信息插槽（仅操作栏模式生效） */
  extra?: JSX.Element;
  /** 自定义附加类名 */
  class?: string;
}

const MORE_TAB_KEY = '__xm_footer_more__';

/**
 * StandardFooter — 全生态统一标准底部服务组件
 *
 * 1. 支持「扩展胶囊条 + 导航底栏」或「扩展胶囊条 + 靠右操作栏」两种标准形态；
 * 2. 超出 maxMobileTabs（默认 5）自动折叠进 MobileMoreSheet 溢出面板；
 * 3. 自动吃底部安全区，并在横屏模式下紧凑排列，配合 PageScaffold 自动上报真实高度。
 */
export function StandardFooter(props: { config: StandardFooterConfig }) {
  const cfg = () => props.config;
  const [moreOpen, setMoreOpen] = createSignal(false);

  const maxTabs = () => cfg().maxMobileTabs ?? 5;

  const resolvedTabs = createMemo(() => {
    const raw = cfg().tabs || [];
    const limit = maxTabs();
    if (raw.length <= limit) {
      return { barItems: raw, overflowItems: [] as MobileMoreSheetItem[] };
    }
    const visibleCount = Math.max(1, limit - 1);
    const barItems: MobileTabBarItem[] = [
      ...raw.slice(0, visibleCount),
      { key: MORE_TAB_KEY, icon: 'i-carbon-grid', label: '更多' },
    ];
    const overflowItems: MobileMoreSheetItem[] = raw.slice(visibleCount).map((t) => ({
      key: t.key,
      label: t.label,
      icon: typeof t.icon === 'string' ? t.icon : 'i-carbon-apps',
      badge: t.badge,
    }));
    return { barItems, overflowItems };
  });

  const handleTabSelect = (key: string) => {
    if (key === MORE_TAB_KEY) {
      setMoreOpen(true);
      return;
    }
    cfg().onTabChange?.(key);
  };

  return (
    <div
      class={`xm-standard-footer w-full flex flex-col bg-[#ffffff] border-t border-[var(--border,#e5e7eb)] shadow-[0_-4px_16px_rgba(0,0,0,0.04)] select-none ${
        cfg().class || ''
      }`}
    >
      {/* 上方扩展胶囊槽 */}
      <Show when={cfg().capsule}>
        <div class="w-full">{cfg().capsule}</div>
      </Show>

      {/* 模式 A：底部导航栏 */}
      <Show when={cfg().tabs && cfg().tabs!.length > 0}>
        <MobileTabBar
          fixed={false}
          persist={false}
          maxItems={maxTabs()}
          activeTab={cfg().activeTab}
          onTabChange={handleTabSelect}
          items={resolvedTabs().barItems}
        />
        <Show when={resolvedTabs().overflowItems.length > 0}>
          <MobileMoreSheet
            open={moreOpen()}
            onClose={() => setMoreOpen(false)}
            items={resolvedTabs().overflowItems}
            activeKey={cfg().activeTab || ''}
            onSelect={(k) => cfg().onTabChange?.(k)}
          />
        </Show>
      </Show>

      {/* 模式 B：底部操作按钮栏（统一靠右排版） */}
      <Show when={(!cfg().tabs || cfg().tabs!.length === 0) && (cfg().actions?.length || cfg().extra)}>
        <div
          class="w-full px-4 py-2.5 flex items-center justify-between gap-3"
          style={{
            'padding-bottom': 'max(10px, var(--xm-sa-bottom, env(safe-area-inset-bottom, 0px)))',
          }}
        >
          <div class="min-w-0 flex items-center text-xs text-[var(--text-secondary)]">
            {cfg().extra}
          </div>
          <div class="flex items-center justify-end gap-2 shrink-0 ml-auto">
            <For keyed={false} each={cfg().actions || []}>
              {(act) => (
                <Button
                  size="sm"
                  variant={act().variant ?? 'outline'}
                  loading={act().loading}
                  disabled={act().disabled}
                  confirmTitle={act().confirmTitle}
                  confirmDescription={act().confirmDescription}
                  onClick={() => act().onClick?.()}
                  onConfirm={() => act().onConfirm?.()}
                >
                  <Show when={act().icon}>
                    <span class={`${act().icon} mr-1 text-sm`} />
                  </Show>
                  {act().label}
                </Button>
              )}
            </For>
          </div>
        </div>
      </Show>
    </div>
  );
}
