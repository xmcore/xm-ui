import { Component, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { filePreview } from '../FilePreview';
import { ParsedLocationCard, parseLocationContent } from './WechatLocationCard';

export interface WechatLocationConfigCardProps {
  /** `[位置卡]…` 或 `[位置]…`；优先于 keyword */
  content?: string;
  /** 仅关键词时降级展示（与收藏匹配用） */
  keyword?: string;
  placeholder?: string;
  class?: string;
  /** 为 false 时不响应点击 */
  interactive?: boolean;
  /** 大于 0 时在卡片左上角展示序号角标（配置列表排序装饰） */
  orderIndex?: number;
  /** 是否展示「点击预览位置」；配置列表建议 false */
  showPreviewHint?: boolean;
  /** 卡片右侧操作区（如删除），与正文两端对齐 */
  trailing?: JSX.Element;
  /** 配置模式点击正文（优先于预览） */
  onContentClick?: () => void;
}

const OrderBadge: Component<{ index: number }> = (props) => (
  <span class="absolute top-1.5 left-1.5 z-10 w-5 h-5 rounded-md bg-[var(--brand)] text-white text-[10px] font-bold flex items-center justify-center shadow-xs pointer-events-none">
    {props.index}
  </span>
);

function resolveContent(props: WechatLocationConfigCardProps): string | undefined {
  const c = (props.content || '').trim();
  if (c) return c;
  const kw = (props.keyword || '').trim();
  if (kw) return `[位置] ${kw}`;
  return undefined;
}

function buildMapsUrl(c: ParsedLocationCard): string {
  if (!c.lat || !c.lng) return '';
  return `https://uri.amap.com/marker?position=${c.lng},${c.lat}&name=${encodeURIComponent(c.name)}`;
}

/** 配置页紧凑位置卡：视觉与会话位置卡一致；配置场景用 trailing + onContentClick */
export const WechatLocationConfigCard: Component<WechatLocationConfigCardProps> = (props) => {
  const body = () => resolveContent(props);
  const parsed = () => parseLocationContent(body());
  const showPreviewHint = () => props.showPreviewHint !== false;

  const openPreview = () => {
    if (props.interactive === false) return;
    const c = parsed();
    if (!c) return;
    filePreview.open({
      fileType: 'location',
      filename: c.name || '位置',
      url: buildMapsUrl(c) || undefined,
      location: { name: c.name, addr: c.addr, lat: c.lat, lng: c.lng },
      fullScreen: true,
    });
  };

  const handleBodyClick = () => {
    if (props.onContentClick) {
      props.onContentClick();
      return;
    }
    if (showPreviewHint()) openPreview();
  };

  /** 配置列表双列并排时，占位卡与已填地址卡等高 */
  const LOCATION_CONFIG_CARD_MIN_H = 'min-h-[4.5rem]';

  const bodyTextClass = 'min-w-0 flex-1 px-2.5 py-2 flex flex-col justify-center gap-0.5';

  const shellClass = () =>
    [
      'relative flex flex-1 min-w-0 items-stretch gap-0 rounded-xl border bg-white text-left shadow-xs overflow-hidden',
      LOCATION_CONFIG_CARD_MIN_H,
      parsed() ? 'border-[#e5e7eb] hover:border-[var(--brand)]' : 'border-dashed border-[var(--border-subtle)] bg-[#fafafa]',
      props.onContentClick || (showPreviewHint() && props.interactive !== false) ? 'cursor-pointer' : 'cursor-default',
      'transition-colors',
      props.class,
    ];

  return (
    <Show
      when={parsed()}
      fallback={
        <div class={shellClass()} onClick={() => props.onContentClick?.()}>
          <Show when={(props.orderIndex ?? 0) > 0}>
            <OrderBadge index={props.orderIndex!} />
          </Show>
          <div class="w-16 shrink-0 bg-gradient-to-br from-[var(--brand-10)] to-[#e0f2fe] flex items-center justify-center">
            <span class="i-carbon-location-filled text-2xl text-[var(--brand)]" />
          </div>
          <div class={bodyTextClass}>
            <span class="text-xs font-medium text-[var(--text-muted)] truncate">
              {props.placeholder || '未选择位置'}
            </span>
            <span class="block text-[10px] leading-[14px] min-h-[14px]" aria-hidden="true" />
          </div>
          <Show when={props.trailing}>
            <div class="shrink-0 flex items-center pr-1.5" onClick={(e) => e.stopPropagation()}>
              {props.trailing}
            </div>
          </Show>
        </div>
      }
    >
      {(c) => (
        <div class={shellClass()} onClick={handleBodyClick}>
          <Show when={(props.orderIndex ?? 0) > 0}>
            <OrderBadge index={props.orderIndex!} />
          </Show>
          <div class="w-16 shrink-0 bg-gradient-to-br from-[var(--brand-10)] to-[#e0f2fe] flex items-center justify-center">
            <span class="i-carbon-location-filled text-2xl text-[var(--brand)]" />
          </div>
          <div class={bodyTextClass}>
            <span class="text-xs font-semibold text-gray-900 truncate">{c().name}</span>
            <Show
              when={c().addr}
              fallback={<span class="block text-[10px] leading-[14px] min-h-[14px]" aria-hidden="true" />}
            >
              <span class="text-[10px] text-gray-500 line-clamp-1">{c().addr}</span>
            </Show>
            <Show when={showPreviewHint()}>
              <span class="text-[10px] text-[var(--brand)] flex items-center gap-0.5">
                <span class="i-carbon-map text-[11px]" />
                点击预览位置
              </span>
            </Show>
          </div>
          <Show when={props.trailing}>
            <div class="shrink-0 flex items-center pr-1.5" onClick={(e) => e.stopPropagation()}>
              {props.trailing}
            </div>
          </Show>
        </div>
      )}
    </Show>
  );
};