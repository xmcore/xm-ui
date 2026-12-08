import { Show } from '../../utils/solidCompat';
import { IconButton } from '../../components/IconButton';
import { Tooltip } from '../../components/Tooltip';
import { XmBreadcrumb, type BreadcrumbItem } from '../../components/Breadcrumb';
import { VersionSelector, type VersionItem } from '../../components/VersionSelector';
import { HeaderFilterDock } from './HeaderFilterDock';
import { HeaderBackdropPicker } from './HeaderBackdropPicker';
import type { PageScaffoldHeaderConfig, SafeAreaInsets } from './types';

export type StandardHeaderVariant = 'main' | 'sub' | 'hero' | 'doc';

export interface StandardHeaderConfig extends PageScaffoldHeaderConfig {
  /** 头部形态：main 主工作区极简栏 | sub 二级返回栏 | hero 穿透渐隐头 | doc 文档面包屑栏 */
  variant?: StandardHeaderVariant;
  /** 统计徽标（sub 模式常用） */
  count?: number | string;
  countType?: 'brand' | 'danger' | 'muted' | 'success';
  /** 左侧菜单抽屉触发回调（main 模式常用） */
  onOpenDrawer?: () => void;
  /** 文档面包屑与版本选择器（doc 模式常用） */
  breadcrumb?: BreadcrumbItem[];
  docVersions?: VersionItem[];
  docVersion?: string;
  onDocVersionChange?: (version: string) => void;
  /** 是否跳过顶部安全区（嵌套在已处理安全区的外壳内时自动为 true） */
  skipSafeTop?: boolean;
}

export interface StandardHeaderProps {
  config: StandardHeaderConfig;
  insets: SafeAreaInsets;
  isLandscape: boolean;
  scrollTop: number;
  isDarkTheme: boolean;
  resolvedBackdropImage: string | null;
  onBackdropImageChange: (url: string | null) => void;
}

function getCountBadgeClass(type?: 'brand' | 'danger' | 'muted' | 'success'): string {
  switch (type) {
    case 'danger':
      return 'bg-[rgba(239,68,68,0.1)] text-[#ef4444]';
    case 'success':
      return 'bg-[rgba(16,185,129,0.1)] text-[#10b981]';
    case 'muted':
      return 'bg-[rgba(0,0,0,0.05)] text-[var(--text-muted)]';
    case 'brand':
    default:
      return 'bg-[var(--brand-10)] text-[var(--brand)] font-mono border border-[rgba(var(--brand-rgb),0.2)]';
  }
}

/**
 * StandardHeader — 全生态统一标准头部组件（四态合一：main / sub / hero / doc）
 */
export function StandardHeader(props: StandardHeaderProps) {
  const cfg = () => props.config;
  const variant = () => cfg().variant ?? (cfg().showBack ? 'sub' : cfg().breadcrumb ? 'doc' : 'main');
  const backdropMode = () => cfg().backdrop?.mode ?? (variant() === 'hero' ? 'bleed-fade' : 'none');
  const hasBleed = () => backdropMode() !== 'none';
  const isScrolled = () => props.scrollTop > 20;
  const isDarkText = () => hasBleed() && !isScrolled() && props.isDarkTheme;
  const topPadding = () => (cfg().skipSafeTop ? 0 : props.insets.top);

  const handleBack = () => {
    if (cfg().onBack) cfg().onBack!();
    else if (typeof window !== 'undefined' && window.history.length > 1) window.history.back();
  };

  return (
    <header
      class={[
        'xm-standard-header shrink-0 w-full relative z-20 select-none transition-colors duration-150',
        {
          'bg-[#ffffff] border-b border-[var(--border,#e5e7eb)]': !hasBleed() || isScrolled(),
          'bg-transparent border-b border-transparent': hasBleed() && !isScrolled(),
        },
        cfg().class || '',
      ]}
      style={{
        'padding-top': `${topPadding()}px`,
        'padding-left': `max(12px, ${props.insets.left}px)`,
        'padding-right': `max(12px, ${props.insets.right}px)`,
      }}
    >
      {/* doc 模式：面包屑与版本选择器行 */}
      <Show when={variant() === 'doc' && cfg().breadcrumb && cfg().breadcrumb!.length > 0}>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2.5 pb-1">
          <XmBreadcrumb items={cfg().breadcrumb!} class="text-[var(--text-secondary)]" />
          <Show when={cfg().docVersions && cfg().docVersions!.length > 0}>
            <VersionSelector
              versions={cfg().docVersions!}
              value={cfg().docVersion || cfg().docVersions![0].version}
              onChange={(v) => cfg().onDocVersionChange?.(v)}
              size="sm"
              class="shrink-0"
            />
          </Show>
        </div>
      </Show>

      {/* 导航主行 */}
      <div
        class={[
          'w-full flex items-center justify-between gap-2',
          {
            'h-10': props.isLandscape && variant() !== 'doc',
            'h-12': !props.isLandscape && variant() !== 'doc',
            'py-2': variant() === 'doc',
          },
        ]}
      >
        {/* 左侧：菜单 / 返回 / 标题 */}
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <Show
            when={cfg().leftSlot}
            fallback={
              <>
                <Show when={cfg().onOpenDrawer && !cfg().showBack}>
                  <Tooltip content="展开菜单" placement="bottom">
                    <IconButton
                      icon="i-carbon-menu"
                      size="sm"
                      variant="ghost"
                      aria-label="展开菜单"
                      class={isDarkText() ? '!text-white hover:!bg-[rgba(255,255,255,0.16)]' : ''}
                      onClick={() => cfg().onOpenDrawer?.()}
                    />
                  </Tooltip>
                </Show>
                <Show when={cfg().showBack || variant() === 'sub'}>
                  <Tooltip content="返回" placement="bottom">
                    <IconButton
                      icon="i-carbon-arrow-left"
                      size="sm"
                      variant="ghost"
                      aria-label="返回"
                      class={
                        isDarkText()
                          ? '!text-white hover:!bg-[rgba(255,255,255,0.16)]'
                          : '!text-[var(--text-primary)] hover:!text-[var(--brand)]'
                      }
                      onClick={handleBack}
                    />
                  </Tooltip>
                </Show>
              </>
            }
          >
            {cfg().leftSlot}
          </Show>

          <Show when={!cfg().centerSlot && cfg().title}>
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-2 min-w-0">
                <h1
                  class={[
                    'font-bold truncate m-0 leading-tight',
                    variant() === 'doc' ? 'text-lg md:text-xl' : 'text-sm md:text-base',
                    isDarkText() ? 'text-white' : 'text-[var(--text-primary,#111827)]',
                  ]}
                >
                  {cfg().title}
                </h1>
                <Show when={cfg().count !== undefined && cfg().count !== null && cfg().count !== ''}>
                  <span class={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 leading-none ${getCountBadgeClass(cfg().countType)}`}>
                    {cfg().count}
                  </span>
                </Show>
              </div>
              <Show when={cfg().subtitle}>
                <span
                  class={[
                    'text-xs truncate leading-tight mt-0.5',
                    isDarkText() ? 'text-[rgba(255,255,255,0.82)]' : 'text-[var(--text-muted,#6b7280)]',
                  ]}
                >
                  {cfg().subtitle}
                </span>
              </Show>
            </div>
          </Show>
        </div>

        {/* 中间自定义插槽 */}
        <Show when={cfg().centerSlot}>
          <div class="flex-1 min-w-0 flex items-center justify-center overflow-hidden">
            {cfg().centerSlot}
          </div>
        </Show>

        {/* 右侧：数据驱动筛选图标 + 自定义背景设置 + 业务插槽 */}
        <div class="flex items-center gap-1 shrink-0" data-xm-header-actions>
          <Show when={cfg().filter}>
            {(filterCfg) => (
              <HeaderFilterDock config={filterCfg()} isDarkHeader={isDarkText()} />
            )}
          </Show>
          <Show when={cfg().backdrop?.allowCustomUpload}>
            <HeaderBackdropPicker
              config={cfg().backdrop}
              currentImage={props.resolvedBackdropImage}
              isDarkHeader={isDarkText()}
              onImageChange={props.onBackdropImageChange}
            />
          </Show>
          {cfg().rightSlot}
        </div>
      </div>

      {/* 下方头像/身份区插槽 */}
      <Show when={cfg().heroSlot}>
        <div class="w-full pb-2">{cfg().heroSlot}</div>
      </Show>
    </header>
  );
}
