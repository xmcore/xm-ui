import { Show, createSignal, createEffect } from '../../utils/solidCompat';
import { IconButton } from '../../components/IconButton';
import { Tooltip } from '../../components/Tooltip';
import { HeaderFilterDock } from './HeaderFilterDock';
import {
  HeaderBackdropPicker,
  readStoredBackdrop,
  writeStoredBackdrop,
} from './HeaderBackdropPicker';
import type { PageScaffoldHeaderConfig, SafeAreaInsets } from './types';

export interface PageScaffoldHeaderProps {
  config: PageScaffoldHeaderConfig;
  insets: SafeAreaInsets;
  isLandscape: boolean;
  scrollTop: number;
  isDarkTheme: boolean;
  resolvedBackdropImage: string | null;
  onBackdropImageChange: (url: string | null) => void;
}

/**
 * PageScaffoldHeader — 独立于滚动流的自适应安全区头部
 *
 * 1. 永远处于滚动流外侧 (shrink-0)，彻底杜绝回弹或长文滚动时被挤出视口；
 * 2. 竖屏吃顶部刘海安全区，横屏/倒放同时吃左右安全区；
 * 3. 穿透渐隐模式下未滚动时透明透出背景图，滚动后平滑转为纯白实底（禁毛玻璃）；
 * 4. 内置数据驱动 HeaderFilterDock 与自定义渐隐背景上传入口。
 */
export function PageScaffoldHeader(props: PageScaffoldHeaderProps) {
  const cfg = () => props.config;
  const backdropMode = () => cfg().backdrop?.mode ?? 'none';
  const hasBleed = () => backdropMode() !== 'none';
  const isScrolled = () => props.scrollTop > 20;
  // 仅当穿透模式下未滚动且背景顶部偏暗时，顶栏图标文字切为白色
  const isDarkText = () => hasBleed() && !isScrolled() && props.isDarkTheme;

  const handleBack = () => {
    if (cfg().onBack) {
      cfg().onBack!();
    } else if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    }
  };

  return (
    <header
      class={[
        'xm-page-scaffold-header shrink-0 w-full relative z-20 select-none transition-colors duration-150',
        {
          'bg-[#ffffff] border-b border-[var(--border,#e5e7eb)]': !hasBleed() || isScrolled(),
          'bg-transparent border-b border-transparent': hasBleed() && !isScrolled(),
        },
        cfg().class || '',
      ]}
      style={{
        'padding-top': `${props.insets.top}px`,
        'padding-left': `max(12px, ${props.insets.left}px)`,
        'padding-right': `max(12px, ${props.insets.right}px)`,
      }}
    >
      {/* 顶部导航主行（横屏紧凑 40px，竖屏/桌面 48px） */}
      <div
        class={[
          'w-full flex items-center justify-between gap-2',
          { 'h-10': props.isLandscape, 'h-12': !props.isLandscape },
        ]}
      >
        {/* 左侧：返回按钮或自定义插槽 */}
        <div class="flex items-center gap-2 min-w-0">
          <Show
            when={cfg().leftSlot}
            fallback={
              <Show when={cfg().showBack}>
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
            }
          >
            {cfg().leftSlot}
          </Show>

          <Show when={!cfg().centerSlot && cfg().title}>
            <div class="flex flex-col min-w-0">
              <h1
                class={[
                  'text-sm md:text-base font-bold truncate m-0 leading-tight',
                  {
                    'text-white': isDarkText(),
                    'text-[var(--text-primary,#111827)]': !isDarkText(),
                  },
                ]}
              >
                {cfg().title}
              </h1>
              <Show when={cfg().subtitle}>
                <span
                  class={[
                    'text-[11px] truncate leading-tight',
                    {
                      'text-[rgba(255,255,255,0.8)]': isDarkText(),
                      'text-[var(--text-muted,#6b7280)]': !isDarkText(),
                    },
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

        {/* 右侧：数据驱动筛选图标 + 自定义背景设置 + 业务操作插槽 */}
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

      {/* 下方头像/身份区插槽（随渐隐背景一起呈现，渐隐至底部） */}
      <Show when={cfg().heroSlot}>
        <div class="w-full pb-2">{cfg().heroSlot}</div>
      </Show>
    </header>
  );
}

/** 维护头部自定义背景状态（受控与非受控兼容） */
export function useResolvedBackdropImage(getConfig: () => PageScaffoldHeaderConfig | undefined) {
  const [localUrl, setLocalUrl] = createSignal<string | null>(
    readStoredBackdrop(getConfig()?.backdrop?.storageKey),
  );

  createEffect(
    () => getConfig()?.backdrop?.storageKey,
    (key) => {
      if (key) setLocalUrl(readStoredBackdrop(key));
    },
  );

  const resolvedImage = () => {
    const cfg = getConfig()?.backdrop;
    if (cfg?.imageUrl !== undefined) return cfg.imageUrl;
    return localUrl();
  };

  const updateImage = (url: string | null) => {
    const cfg = getConfig()?.backdrop;
    setLocalUrl(url);
    writeStoredBackdrop(cfg?.storageKey, url);
    cfg?.onImageChange?.(url);
  };

  return { resolvedImage, updateImage };
}
