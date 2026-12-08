import { createMemo, Show, For, type JSX, children } from '../utils/solidCompat';
import { Avatar } from './Avatar';
import { Tooltip } from './Tooltip';
import { Popover } from './Popover';

export interface AvatarGroupItem {
  id?: string | number;
  src?: string;
  name?: string;
  tooltip?: JSX.Element | string;
  isPro?: boolean;
  online?: boolean;
}

export interface AvatarGroupProps {
  /** 结构化数据源 */
  items?: AvatarGroupItem[];
  /** 纯图片 URL 列表快捷入口 */
  srcs?: string[];
  /** 纯名称列表快捷入口（通过首字母渐变生成头像） */
  names?: string[];
  /** 最多展示的头像数，超出则渲染 +N 徽章，默认 4 */
  max?: number;
  /** 头像尺寸，对齐 Avatar 标准：'xs'(24px) | 'sm'(32px) | 'md'(40px) | 'lg'(48px) | number，默认 'sm' */
  size?: 'xs' | 'sm' | 'md' | 'lg' | number;
  /** 头像形状：circle (圆形) | square (圆角矩形)，默认 'circle' */
  shape?: 'circle' | 'square';
  /** 重叠间距（像素负值，如 -8），若不传则依据尺寸自动推导黄金重叠比 */
  spacing?: number;
  /** 外圈隔离描边颜色，防止重叠时粘连，默认 '#ffffff' */
  ringColor?: string;
  /** 外圈隔离描边宽度（像素），默认 2 */
  ringWidth?: number;
  /** 是否启用 Tooltip 悬浮提示（悬浮头像看名称，悬浮+N看完整成员），默认 true */
  showTooltip?: boolean;
  /** 悬浮 +N 徽章时 Tooltip 的弹窗标题，默认 '更多成员' */
  overflowTitle?: string;
  /** 溢出数量徽章风格：'translucent'(半透明磨砂遮罩，默认) | 'brand'(品牌色) | 'subtle'(低调灰) | 'dark'(纯深色) */
  overflowVariant?: 'translucent' | 'brand' | 'subtle' | 'dark';
  /** 溢出数量文字格式：'plus'(默认 +N) | 'number'(纯数字 N) | 自定义函数 */
  overflowFormat?: 'plus' | 'number' | ((remaining: number) => string | JSX.Element);
  /** 溢出数量徽章额外类名 */
  overflowClass?: string;
  /** 溢出数量徽章额外行内样式 */
  overflowStyle?: JSX.CSSProperties;
  /** 点击溢出 +N 徽章事件 */
  onOverflowClick?: (e: MouseEvent) => void;
  /** 点击单个头像事件 */
  onItemClick?: (item: AvatarGroupItem, index: number, e: MouseEvent) => void;
  /** 外部样式类名 */
  class?: string;
  /** 外部行内样式 */
  style?: JSX.CSSProperties;
  /** 支持直接插槽模式传入子组件 */
  children?: JSX.Element;
}

const SIZE_MAP: Record<string, number> = { xs: 24, sm: 32, md: 40, lg: 48 };

export function AvatarGroup(props: AvatarGroupProps) {
  // 解析规范化数据列表
  const resolvedList = createMemo<AvatarGroupItem[]>(() => {
    if (props.items && props.items.length > 0) {
      return props.items.filter(item => item && (item.src || item.name || item.id !== undefined));
    }
    if (props.srcs && props.srcs.length > 0) {
      return props.srcs.filter(Boolean).map((src, idx) => ({ id: idx, src }));
    }
    if (props.names && props.names.length > 0) {
      return props.names.filter(Boolean).map((name, idx) => ({ id: idx, name }));
    }
    return [];
  });

  const maxCount = () => props.max ?? 4;
  const visibleItems = createMemo(() => resolvedList().slice(0, maxCount()));
  const remainingItems = createMemo(() => resolvedList().slice(maxCount()));
  const remainingCount = createMemo(() => remainingItems().length);

  // 像素尺寸与重叠量智能推导
  const pixelSize = createMemo(() => {
    if (typeof props.size === 'number') return props.size;
    return SIZE_MAP[props.size || 'sm'] || 32;
  });
  const squareRadius = () => `${Math.max(3, Math.round(pixelSize() * 0.22))}px`;

  const overlapMargin = createMemo(() => {
    if (props.spacing !== undefined) return `${props.spacing}px`;
    const offset = Math.round(-pixelSize() * 0.25);
    return `${offset}px`;
  });

  const ringStyle = createMemo<JSX.CSSProperties>(() => {
    const width = props.ringWidth ?? 0;
    if (!width) return {};
    const color = props.ringColor || '#ffffff';
    return {
      'box-shadow': `0 0 0 ${width}px ${color}`,
    };
  });

  const resolvedChildren = children(() => props.children);

  return (
    <div
      class={['inline-flex items-center shrink-0 select-none', props.class || ''].join(' ')}
      style={props.style}
    >
      <Show
        when={!resolvedChildren()}
        fallback={
          <div class="inline-flex items-center">
            {resolvedChildren()}
          </div>
        }
      >
        <Show
          when={resolvedList().length > 0}
          fallback={
            <Show when={props.emptyText}>
              <span class="text-xs text-[var(--text-muted,#94a3b8)]">{props.emptyText}</span>
            </Show>
          }
        >
          <div class="inline-flex items-center py-0.5 pl-0.5">
            <For each={visibleItems()} keyed={(item) => item?.id ?? item?.src ?? item?.name}>
              {(item, index) => {
                const isFirst = () => index() === 0;
                const avatarNode = (
                  <div
                    class={[
                      'relative transition-all duration-150 shrink-0 cursor-pointer inline-flex items-center justify-center overflow-hidden',
                      props.shape === 'square' ? '' : 'rounded-full',
                      // 悬停抬升仅限组内局部层（≤9），严禁 z-30 穿透盖住 sticky 工具栏 / 下拉浮层
                      'hover:scale-105 hover:z-[9]',
                    ].join(' ')}
                    style={{
                      width: `${pixelSize()}px`,
                      height: `${pixelSize()}px`,
                      'border-radius': props.shape === 'square' ? squareRadius() : undefined,
                      ...ringStyle(),
                    }}
                    onClick={(e) => props.onItemClick?.(item(), index(), e)}
                  >
                    <Avatar
                      src={item().src}
                      name={item().name}
                      size={pixelSize()}
                      shape={props.shape}
                      isPro={item().isPro}
                      online={item().online}
                    />
                  </div>
                );

                return (
                  <div
                    class="shrink-0 inline-flex items-center justify-center relative"
                    style={{
                      'margin-left': isFirst() ? '0px' : overlapMargin(),
                      // 局部叠放：1..N，对齐 tokens tableHead「局部不得超过 10」，避免与 sticky z-10 工具栏争层
                      'z-index': index() + 1,
                    }}
                  >
                    <Show
                      when={(props.showTooltip ?? true) && (item().tooltip || item().name)}
                      fallback={avatarNode}
                    >
                      <Tooltip content={item().tooltip || item().name!} placement="top" theme="light">
                        {avatarNode}
                      </Tooltip>
                    </Show>
                  </div>
                );
              }}
            </For>

            {/* 溢出数量徽章 +N */}
            <Show when={remainingCount() > 0}>
              {(() => {
                const overflowVariantClass = () => {
                  switch (props.overflowVariant || 'translucent') {
                    case 'brand':
                      return 'bg-[var(--brand-10,#e0e7ff)] text-[var(--brand,#4f46e5)]';
                    case 'subtle':
                      return 'bg-[var(--bg-muted,#f1f5f9)] text-[var(--text-secondary,#475569)]';
                    case 'dark':
                      return 'bg-[rgba(15,23,42,0.85)] text-white';
                    case 'translucent':
                    default:
                      return 'bg-[rgba(15,23,42,0.65)] text-white backdrop-blur-[2px] shadow-xs';
                  }
                };

                const overflowText = () => {
                  if (typeof props.overflowFormat === 'function') {
                    return props.overflowFormat(remainingCount());
                  }
                  if (props.overflowFormat === 'number') {
                    return String(remainingCount());
                  }
                  return `+${remainingCount()}`;
                };

                const overflowBadge = (
                  <div
                    class={[
                      'relative shrink-0 flex items-center justify-center font-bold font-mono transition-all duration-150 overflow-hidden',
                      props.shape === 'square' ? '' : 'rounded-full',
                      overflowVariantClass(),
                      props.onOverflowClick ? 'cursor-pointer hover:scale-105 hover:z-[9] hover:brightness-110' : 'cursor-default',
                      props.overflowClass || '',
                    ].join(' ')}
                    style={{
                      width: `${pixelSize()}px`,
                      height: `${pixelSize()}px`,
                      'border-radius': props.shape === 'square' ? squareRadius() : undefined,
                      'font-size': `${Math.max(10, Math.round(pixelSize() * 0.36))}px`,
                      ...ringStyle(),
                      ...props.overflowStyle,
                    }}
                    onClick={(e) => props.onOverflowClick?.(e)}
                  >
                    {overflowText()}
                  </div>
                );

                const overflowPopoverTitle = () => (
                  <div class="flex items-center justify-between gap-3 text-xs font-bold text-[var(--text-primary,#0f172a)]">
                    <span>{props.overflowTitle || '更多成员'}</span>
                    <span class="px-1.5 py-0.5 rounded-full bg-[var(--brand-10,#e0e7ff)] text-[var(--brand,#4f46e5)] text-[10px] font-mono font-bold">
                      +{remainingCount()} 人
                    </span>
                  </div>
                );

                const overflowPopoverContent = () => (
                  <div class="space-y-1 max-h-[180px] overflow-y-auto pr-0.5 min-w-[140px] max-w-[240px]">
                    <For each={remainingItems()} keyed={(item) => item?.id ?? item?.src ?? item?.name}>
                      {(item) => (
                        <div class="flex items-center gap-2 py-1 px-1 rounded-lg hover:bg-[var(--bg-hover,#f8fafc)] transition-colors text-xs text-[var(--text-primary,#0f172a)]">
                          <Avatar src={item().src} name={item().name} size="xs" shape={props.shape} />
                          <span class="truncate font-medium">{item().name || '成员'}</span>
                        </div>
                      )}
                    </For>
                  </div>
                );

                return (
                  <div
                    class="shrink-0 inline-flex items-center justify-center relative"
                    style={{
                      'margin-left': overlapMargin(),
                      'z-index': visibleItems().length + 1,
                    }}
                  >
                    <Show
                      when={props.showTooltip ?? true}
                      fallback={overflowBadge}
                    >
                      <Popover
                        trigger="hover"
                        placement="top"
                        showArrow={true}
                        title={overflowPopoverTitle()}
                        content={overflowPopoverContent()}
                      >
                        {overflowBadge}
                      </Popover>
                    </Show>
                  </div>
                );
              })()}
            </Show>
          </div>
        </Show>
      </Show>
    </div>
  );
}
