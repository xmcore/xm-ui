import { Show, For, createSignal, type JSX } from '../utils/solidCompat';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { Drawer } from '../components/Drawer';
import { Tag } from '../components/Tag';

export interface PortalNavItem {
  key: string;
  label: string;
  icon?: string;
}

export interface PortalTopNavProps {
  logo?: JSX.Element;
  title: string;
  version?: string;
  items: PortalNavItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  onHome?: () => void;
  searchSlot?: JSX.Element;
  actions?: JSX.Element;
  class?: string;
}

/**
 * PortalTopNav — 形态 C Web 门户/文档站统一顶部导航
 * 纯净浅色实心白底（禁毛玻璃），当前区块品牌色下划线指示；
 * 窄屏收纳为左侧抽屉菜单，桌面端全量横排。
 */
export function PortalTopNav(props: PortalTopNavProps) {
  const [menuOpen, setMenuOpen] = createSignal(false);

  const pick = (key: string) => {
    setMenuOpen(false);
    props.onSelect(key);
  };

  return (
    <>
      <header
        class={`portal-top-nav h-14 shrink-0 bg-white border-b border-[var(--border,#e5e7eb)] flex items-center gap-2 px-3 md:px-5 relative z-40 ${props.class ?? ''}`}
      >
        <div class="md:hidden shrink-0">
          <IconButton
            icon="i-carbon-menu"
            size="sm"
            variant="ghost"
            title="打开导航菜单"
            onClick={() => setMenuOpen(true)}
          />
        </div>

        <Button
          size="sm"
          variant="ghost"
          class="!px-1.5 gap-2 shrink-0 min-w-0"
          onClick={() => (props.onHome ? props.onHome() : pick(props.items[0]?.key ?? ''))}
          title="返回首页"
        >
          <Show when={props.logo}>
            <span class="w-7 h-7 flex items-center justify-center shrink-0">{props.logo}</span>
          </Show>
          <span class="text-[15px] font-800 tracking-tight text-[var(--text-primary)] truncate">
            {props.title}
          </span>
          <Show when={props.version}>
            <Tag type="brand" size="sm" class="hidden sm:inline-flex shrink-0">
              v{props.version}
            </Tag>
          </Show>
        </Button>

        <nav class="hidden md:flex items-center gap-0.5 flex-1 min-w-0 ml-2 h-full" aria-label="主导航">
          <For keyed={false} each={props.items}>
            {(item) => (
              <Button
                size="sm"
                variant="ghost"
                class={[
                  'relative !h-full !rounded-none !px-3 text-[13px] whitespace-nowrap',
                  props.activeKey === item().key
                    ? '!text-[var(--brand)] font-700'
                    : '!text-[var(--text-secondary)] font-500 hover:!text-[var(--text-primary)]',
                ]}
                onClick={() => pick(item().key)}
              >
                {item().label}
                <Show when={props.activeKey === item().key}>
                  <span class="absolute left-3 right-3 bottom-0 h-[2px] rounded-full bg-[var(--brand)]" />
                </Show>
              </Button>
            )}
          </For>
        </nav>

        <div class="flex-1 md:hidden" />

        <div class="flex items-center gap-2 shrink-0 ml-auto">
          <Show when={props.searchSlot}>{props.searchSlot}</Show>
          {props.actions}
        </div>
      </header>

      <Drawer
        open={menuOpen()}
        onClose={() => setMenuOpen(false)}
        placement="left"
        width="280px"
        noPadding
        maskClosable
        title={props.title}
      >
        <div class="flex flex-col gap-1 p-3 bg-white h-full overflow-y-auto xm-scrollbar">
          <For keyed={false} each={props.items}>
            {(item) => (
              <Button
                size="sm"
                variant={props.activeKey === item().key ? 'primary' : 'ghost'}
                fullWidth
                class="!justify-start gap-2.5"
                onClick={() => pick(item().key)}
              >
                <Show when={item().icon}>
                  <span class={`${item().icon} text-base`} />
                </Show>
                {item().label}
              </Button>
            )}
          </For>
          <Show when={props.actions}>
            <div class="mt-3 pt-3 border-t border-[var(--border,#e5e7eb)] flex flex-col gap-2">
              {props.actions}
            </div>
          </Show>
        </div>
      </Drawer>
    </>
  );
}

export default PortalTopNav;