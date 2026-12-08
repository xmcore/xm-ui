import { createSignal, omit, JSX, mergeProps, Show } from '../utils/solidCompat';
import { armAsyncLoading } from './asyncClickLoading';
import { Popconfirm } from './Popconfirm';
import { Tooltip } from './Tooltip';
import type { IconButtonProps } from './iconButtonTypes';
export type { IconButtonProps };

export const IconButton = (props: IconButtonProps) => {
  const merged = mergeProps(
    {
      size: 'md' as const,
      shape: 'circle' as const,
      hoverStyle: 'default' as const,
      variant: 'ghost' as const,
      loading: false,
      active: false,
    },
    props,
  );

  const others = omit(
    merged,
    'icon',
    'activeIcon',
    'customSrc',
    'customImageClass',
    'size',
    'iconSize',
    'shape',
    'variant',
    'hoverStyle',
    'loading',
    'loadingIcon',
    'active',
    'activeClass',
    'href',
    'target',
    'rel',
    'class',
    'children',
    'confirmTitle',
    'confirmDescription',
    'confirmOkText',
    'confirmCancelText',
    'confirmOkVariant',
    'confirmPlacement',
    'onConfirm',
    'onCancel',
    'onClick',
    'disabled',
    'tooltip',
    'tooltipPlacement',
  );

  const [asyncLoading, setAsyncLoading] = createSignal(false);
  const busy = () => Boolean(merged.loading || asyncLoading());

  const isSquare = () => merged.shape === 'square';
  const containerSizeMap = {
    xs: isSquare() ? 'w-6 h-6 rounded-md' : 'w-6 h-6 rounded-full',
    sm: isSquare() ? 'w-7 h-7 rounded-lg' : 'w-7 h-7 rounded-full',
    md: isSquare() ? 'w-8 h-8 rounded-xl' : 'w-8 h-8 rounded-full',
    lg: isSquare() ? 'w-10 h-10 rounded-xl' : 'w-10 h-10 rounded-full',
  };

  const defaultIconSizeMap = {
    xs: 'w-3.5 h-3.5 text-xs',
    sm: 'w-3.5 h-3.5 text-xs',
    md: 'w-4 h-4 text-sm',
    lg: 'w-5 h-5 text-base',
  };

  const variantMap: Record<string, string> = {
    ghost: 'bg-transparent',
    soft: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
    'brand-soft':
      'bg-[var(--brand-10)] text-[var(--brand)] hover:bg-[var(--brand-20)] border border-transparent',
    outline: 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100',
    solid: 'bg-[var(--brand)] text-white hover:brightness-105 border border-transparent shadow-none',
    secondary:
      'bg-[color-mix(in_srgb,var(--bg-card,#fff),transparent_20%)] text-[var(--text-secondary,#64748b)] border border-[var(--border,rgba(0,0,0,0.08))] hover:text-[var(--text-primary,#0f172a)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.04))] hover:border-[var(--border-hover,rgba(0,0,0,0.18))] backdrop-blur-sm shadow-none',
    glass:
      'bg-[rgba(255,255,255,0.6)] dark:bg-[rgba(255,255,255,0.06)] text-[var(--text-secondary,#64748b)] border border-[rgba(0,0,0,0.08)] dark:border-[rgba(255,255,255,0.12)] hover:text-[var(--text-primary,#0f172a)] hover:bg-[rgba(255,255,255,0.95)] dark:hover:bg-[rgba(255,255,255,0.14)] hover:border-[rgba(0,0,0,0.16)] dark:hover:border-[rgba(255,255,255,0.22)] backdrop-blur-md shadow-xs',
    primary:
      'bg-[var(--brand)] text-white hover:brightness-108 border border-[rgba(255,255,255,0.2)] shadow-xs',
  };

  const hoverMap: Record<string, string> = {
    default:
      'text-[var(--text-secondary,#475569)] hover:text-[var(--text-primary,#0f172a)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.06))]',
    primary:
      'bg-[var(--brand)] text-white hover:brightness-110 shadow-none',
    brand:
      'text-[var(--text-secondary,#475569)] hover:!text-[var(--brand)] hover:!bg-[var(--brand-10)] hover:!border-[var(--brand-20)]',
    danger: 'text-rose-500 hover:bg-rose-500 hover:text-white',
    success: 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700',
    glass: 'text-[rgba(255,255,255,0.8)] hover:text-white hover:bg-[rgba(255,255,255,0.15)]',
  };

  // focus:ring-0 压掉鼠标点击后的默认黑框；键盘 focus-visible 才出品牌环（忌 rgba(var(--brand-rgb)) 无值时回落成黑边）
  const interactionSurface =
    'transition-all duration-200 outline-none focus:outline-none focus:ring-0 opacity-100 [-webkit-tap-highlight-color:transparent] active:scale-[0.95] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-20,rgba(7,193,96,0.35))] disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100';

  const containerSizeClass = () => containerSizeMap[merged.size || 'md'] || containerSizeMap.md;
  const iconSizeClass = () => merged.iconSize || defaultIconSizeMap[merged.size || 'md'] || defaultIconSizeMap.md;

  const currentIcon = () => {
    if (busy()) {
      return merged.loadingIcon || 'i-carbon-circle-dash animate-spin';
    }
    if (merged.active && merged.activeIcon) {
      return merged.activeIcon;
    }
    return merged.icon;
  };

  const activeSurfaceClass = () => {
    if (!merged.active) return '';
    if (merged.activeClass) return merged.activeClass;
    return 'bg-[var(--brand-10,rgba(225,29,72,0.1))] !text-[var(--brand)] ring-1 ring-inset ring-[var(--brand-20,rgba(225,29,72,0.2))] border-transparent';
  };

  const loadingStateClass = () => {
    if (!busy()) return '';
    return 'cursor-wait pointer-events-none opacity-80';
  };

  const effectiveHoverClass = () => {
    const isSolidOrTheme =
      merged.variant === 'primary' ||
      merged.variant === 'secondary' ||
      merged.variant === 'solid' ||
      merged.variant === 'glass' ||
      merged.variant === 'brand-soft';
    if (isSolidOrTheme) {
      if (merged.hoverStyle && merged.hoverStyle !== 'default') {
        return hoverMap[merged.hoverStyle] || '';
      }
      return '';
    }
    return hoverMap[merged.hoverStyle || 'default'] || hoverMap.default;
  };

  const baseClass = () =>
    `xm-icon-btn group inline-flex items-center justify-center shrink-0 cursor-pointer select-none opacity-100 ${containerSizeClass()} ${interactionSurface} ${variantMap[merged.variant!] || variantMap.ghost} ${effectiveHoverClass()} ${activeSurfaceClass()} ${loadingStateClass()} ${merged.class || ''}`;

  const content = () => (
    <>
      <Show when={currentIcon()}>
        <span
          class={`${currentIcon()} ${iconSizeClass()} shrink-0 block leading-none opacity-100 ${
            busy() ? '' : 'group-hover:scale-110'
          } transition-transform duration-200`}
        />
      </Show>
      <Show when={!busy() && merged.customSrc}>
        <img
          src={merged.customSrc}
          alt={(others.title as string) || 'icon'}
          class={
            merged.customImageClass ||
            `${iconSizeClass()} shrink-0 object-contain opacity-100 group-hover:scale-110 transition-transform duration-200`
          }
        />
      </Show>
      {merged.children}
    </>
  );

  if (merged.href && !busy()) {
    const isExternal = merged.href.startsWith('http');
    const linkTarget = merged.target || (isExternal ? '_blank' : undefined);
    const linkRel = merged.rel || (linkTarget === '_blank' ? 'noopener noreferrer' : undefined);

    return (
      <a
        href={merged.href}
        target={linkTarget}
        rel={linkRel}
        class={baseClass()}
        title={others.title as string}
      >
        {content()}
      </a>
    );
  }

  const handleConfirmed = () => {
    if (busy() || props.disabled) return;
    const result = merged.onConfirm
      ? merged.onConfirm()
      : typeof merged.onClick === 'function'
        ? (merged.onClick as () => unknown)()
        : undefined;
    armAsyncLoading(result, setAsyncLoading);
  };

  const handleClick = (e: MouseEvent) => {
    if (busy() || props.disabled) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (merged.confirmTitle) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (typeof merged.onClick === 'function') {
      armAsyncLoading((merged.onClick as (ev: MouseEvent) => unknown)(e), setAsyncLoading);
    }
  };

  const buttonAttrs = () => {
    if (merged.tooltip) {
      return omit(others, 'title');
    }
    return others;
  };

  const rawButton = (
    <button
      type="button"
      class={baseClass()}
      disabled={Boolean(props.disabled || busy())}
      onClick={handleClick}
      {...buttonAttrs()}
      onMouseDown={(e) => {
        // 二次确认由 Popconfirm 吃 click；主键 preventDefault 会阻止合成 click，弹窗永远打不开
        if (e.button === 0 && !merged.confirmTitle) e.preventDefault();
        const prev = (others as { onMouseDown?: (ev: MouseEvent) => void }).onMouseDown;
        prev?.(e);
      }}
    >
      {content()}
    </button>
  );

  let finalNode = rawButton;

  if (merged.confirmTitle && !busy()) {
    finalNode = (
      <Popconfirm
        title={merged.confirmTitle}
        description={merged.confirmDescription}
        okText={merged.confirmOkText}
        cancelText={merged.confirmCancelText}
        okVariant={merged.confirmOkVariant ?? (merged.hoverStyle === 'danger' ? 'danger' : 'primary')}
        placement={merged.confirmPlacement}
        disabled={Boolean(props.disabled || busy())}
        onConfirm={handleConfirmed}
        onCancel={merged.onCancel}
      >
        {rawButton}
      </Popconfirm>
    );
  }

  if (merged.tooltip && !busy()) {
    return (
      <Tooltip content={merged.tooltip} placement={merged.tooltipPlacement || 'top'}>
        {finalNode}
      </Tooltip>
    );
  }

  return finalNode;
};
