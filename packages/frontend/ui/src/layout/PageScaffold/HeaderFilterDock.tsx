import { Show, createMemo, createSignal } from '../../utils/solidCompat';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { Popover } from '../../components/Popover';
import { ProFilterGroup } from '../../components/ProFilterPopover';
import { Tooltip } from '../../components/Tooltip';
import { supportsHoverPointer } from './safeAreaEngine';
import type { HeaderFilterConfig } from './types';

export interface HeaderFilterDockProps {
  config: HeaderFilterConfig;
  isDarkHeader?: boolean;
}

/** 统计当前已激活的筛选条件数（与 ProFilterGroup 逻辑对齐） */
function countActiveFilters(config: HeaderFilterConfig): number {
  const vals = config.values || {};
  const defaults = config.defaultValues;
  let count = 0;
  for (const [key, val] of Object.entries(vals)) {
    if (val === undefined || val === '' || val === null || val === 'all') continue;
    if (defaults && Object.prototype.hasOwnProperty.call(defaults, key) && defaults[key] === val) {
      continue;
    }
    count++;
  }
  return count;
}

/**
 * HeaderFilterDock — 头部数据驱动悬浮筛选器
 *
 * 1. 默认仅展示紧凑图标（激活时高亮品牌色并显示计数徽标），不占头部空间；
 * 2. PC 端支持 Hover 悬浮操作，移动端支持 Click 展开悬浮面板，统一 Portal 挂载防裁切；
 * 3. 内部直接复用 ProFilterGroup，100% 数据驱动。
 */
export function HeaderFilterDock(props: HeaderFilterDockProps) {
  const [open, setOpen] = createSignal(false);

  const activeCount = createMemo(() => countActiveFilters(props.config));
  const hasActive = () => activeCount() > 0;

  const resolvedTrigger = createMemo<'hover' | 'click'>(() => {
    const mode = props.config.trigger ?? 'auto';
    if (mode === 'hover' || mode === 'click') return mode;
    return supportsHoverPointer() ? 'hover' : 'click';
  });

  const handleReset = () => {
    if (props.config.onReset) {
      props.config.onReset();
    } else if (props.config.defaultValues) {
      props.config.onChange({ ...props.config.defaultValues });
    } else {
      props.config.onChange({});
    }
  };

  const triggerButton = () => (
    <div class="relative inline-flex items-center">
      <Tooltip content={props.config.tooltip || '筛选'} placement="bottom">
        <IconButton
          icon={props.config.icon || 'i-carbon-filter'}
          size="sm"
          variant={hasActive() ? 'soft' : 'ghost'}
          aria-label="打开筛选"
          class={
            hasActive()
              ? '!bg-[var(--brand-10)] !text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.25)]'
              : props.isDarkHeader
                ? '!text-white hover:!bg-[rgba(255,255,255,0.16)]'
                : '!text-[var(--text-secondary)] hover:!text-[var(--brand)]'
          }
          onClick={() => {
            if (resolvedTrigger() === 'click') {
              setOpen((prev) => !prev);
            } else {
              setOpen(true);
            }
          }}
        />
      </Tooltip>
      <Show when={hasActive()}>
        <span class="pointer-events-none absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[var(--brand)] text-white text-[10px] font-bold leading-4 text-center shadow-xs">
          {activeCount()}
        </span>
      </Show>
    </div>
  );

  const panelContent = () => (
    <div class="w-[min(320px,calc(100vw-24px))] flex flex-col gap-3">
      <div class="flex items-center justify-between border-b border-[var(--border)] pb-2">
        <span class="text-xs font-semibold text-[var(--text-primary)]">
          {props.config.title || '筛选条件'}
        </span>
        <Show when={hasActive()}>
          <Button size="sm" variant="ghost" onClick={handleReset}>
            <span class="i-carbon-reset mr-1 text-xs" />
            重置
          </Button>
        </Show>
      </div>
      <ProFilterGroup
        fields={props.config.fields}
        values={props.config.values}
        defaultValues={props.config.defaultValues}
        onChange={props.config.onChange}
        onReset={handleReset}
        size={props.config.size ?? 'sm'}
      />
    </div>
  );

  return (
    <Show when={props.config.enabled !== false && props.config.fields.length > 0}>
      <Popover
        trigger={resolvedTrigger()}
        open={open()}
        onOpenChange={setOpen}
        placement="bottomRight"
        content={panelContent()}
        maxWidth="360px"
      >
        {triggerButton()}
      </Popover>
    </Show>
  );
}
