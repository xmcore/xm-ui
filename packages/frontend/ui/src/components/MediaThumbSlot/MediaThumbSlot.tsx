import { createMemo, For, Show, type Component } from '../../utils/solidCompat';
import { Image } from '../Image';
import { Tooltip } from '../Tooltip';
import type { MediaThumbItem, MediaThumbSlotProps } from './types';

/**
 * MediaThumbSlot — 媒体缩略叠层胶囊
 * 密度对齐 AvatarSlotGroup：空态图标、选中叠图、+N、右侧文案。
 * 不解析微信头像，供视频/图片多选预览使用。
 */
export const MediaThumbSlot: Component<MediaThumbSlotProps> = (props) => {
  // 限制胶囊高度在合理区间 [20, 64]，防止异常高度撑成大圆饼
  const height = createMemo(() => {
    const raw = Number(props.height);
    const h = Number.isFinite(raw) && raw > 0 ? raw : 32;
    return Math.min(64, Math.max(20, Math.round(h)));
  });
  const maxCount = () => Math.max(1, props.max ?? 3);
  const list = createMemo(() => (props.items || []).filter((it) => it && (it.src || it.name || it.id)));
  const visible = createMemo(() => list().slice(0, maxCount()));
  const extra = createMemo(() => Math.max(0, list().length - maxCount()));

  // 根据胶囊高度等比计算内边距、缩略图尺寸、图标/箭头大小与叠层偏移，保证任意高度下比例协调不走样
  const metrics = createMemo(() => {
    const h = height();
    const padLeft = Math.max(2, Math.round(h * 0.08));
    const padRight = Math.max(6, Math.round(h * 0.25));
    const thumb = Math.max(14, h - padLeft * 2 - 2);
    const iconSize = Math.max(10, Math.round(thumb * 0.48));
    const arrowSize = Math.max(10, Math.round(h * 0.34));
    const arrowGap = Math.max(3, Math.round(h * 0.14));
    const overlap = Math.max(5, Math.round(thumb * 0.3));
    const thumbRadius = Math.max(4, Math.round(thumb * 0.24));
    const extraFontSize = Math.max(9, Math.round(thumb * 0.36));
    return {
      padLeft,
      padRight,
      thumb,
      iconSize,
      arrowSize,
      arrowGap,
      overlap,
      thumbRadius,
      extraFontSize,
    };
  });

  const open = () => {
    if (props.disabled) return;
    props.onClick?.();
  };

  const shell = () =>
    [
      'inline-flex items-center shrink-0 bg-white border border-gray-200 shadow-2xs select-none rounded-full transition-colors',
      props.disabled
        ? 'opacity-60 cursor-not-allowed'
        : 'cursor-pointer hover:border-[rgba(var(--brand-rgb),0.35)] hover:bg-[rgba(var(--brand-rgb),0.04)] group',
    ].join(' ');

  const shellStyle = () => ({
    height: `${height()}px`,
    'padding-left': `${metrics().padLeft}px`,
    'padding-right': `${metrics().padRight}px`,
    'box-sizing': 'border-box' as const,
  });

  return (
    <div class={['inline-flex items-center gap-1.5 min-w-0', props.class || ''].join(' ')}>
      <Show
        when={list().length > 0}
        fallback={
          <Tooltip content={props.emptyTooltip || '点击添加'} theme="light">
            <div class={shell()} style={shellStyle()} onClick={open}>
              <div
                class="rounded-full flex items-center justify-center bg-[#f9fafb] border border-white text-gray-400 group-hover:text-[var(--brand)] shrink-0"
                style={{
                  width: `${metrics().thumb}px`,
                  height: `${metrics().thumb}px`,
                }}
              >
                <span
                  class={`${props.emptyIcon || 'i-carbon-add'} inline-block`}
                  style={{
                    width: `${metrics().iconSize}px`,
                    height: `${metrics().iconSize}px`,
                    'font-size': `${metrics().iconSize}px`,
                  }}
                />
              </div>
              <span
                class="i-carbon-chevron-right inline-block text-gray-400 opacity-60 group-hover:text-[var(--brand)] group-hover:opacity-100 shrink-0"
                style={{
                  'margin-left': `${metrics().arrowGap}px`,
                  width: `${metrics().arrowSize}px`,
                  height: `${metrics().arrowSize}px`,
                  'font-size': `${metrics().arrowSize}px`,
                }}
              />
            </div>
          </Tooltip>
        }
      >
        <div class={shell()} style={shellStyle()} onClick={open}>
          <div class="inline-flex items-center">
            <For keyed={false} each={visible()}>
              {(item, index) => (
                <Tooltip content={item().tooltip || item().name || ''} theme="light">
                  <div
                    class="relative shrink-0 overflow-hidden bg-[#f3f4f6] border border-white"
                    style={{
                      width: `${metrics().thumb}px`,
                      height: `${metrics().thumb}px`,
                      'border-radius': `${metrics().thumbRadius}px`,
                      'margin-left': index === 0 ? '0px' : `-${metrics().overlap}px`,
                      'z-index': index + 1,
                      'box-shadow': '0 0 0 1.5px #ffffff',
                    }}
                  >
                    <Show
                      when={item().kind !== 'video' && item().src}
                      fallback={
                        <div class="w-full h-full flex items-center justify-center text-[var(--brand)] bg-[rgba(var(--brand-rgb),0.08)]">
                          <span
                            class={`${item().kind === 'video' ? 'i-carbon-video' : 'i-carbon-image'} inline-block`}
                            style={{
                              width: `${metrics().iconSize}px`,
                              height: `${metrics().iconSize}px`,
                              'font-size': `${metrics().iconSize}px`,
                            }}
                          />
                        </div>
                      }
                    >
                      <Image
                        src={item().src}
                        alt={item().name || ''}
                        fit="cover"
                        lazy={false}
                        offlineCache={false}
                        fallbackIcon="i-carbon-image"
                        class="w-full h-full"
                        imageClass="w-full h-full"
                      />
                    </Show>
                  </div>
                </Tooltip>
              )}
            </For>
            <Show when={extra() > 0}>
              <div
                class="relative shrink-0 overflow-hidden flex items-center justify-center bg-[rgba(15,23,42,0.85)] text-white font-semibold"
                style={{
                  width: `${metrics().thumb}px`,
                  height: `${metrics().thumb}px`,
                  'border-radius': `${metrics().thumbRadius}px`,
                  'margin-left': `-${metrics().overlap}px`,
                  'z-index': maxCount() + 2,
                  'box-shadow': '0 0 0 1.5px #ffffff',
                  'font-size': `${metrics().extraFontSize}px`,
                }}
              >
                +{extra()}
              </div>
            </Show>
          </div>
          <span
            class="i-carbon-chevron-right inline-block text-gray-400 opacity-60 group-hover:text-[var(--brand)] group-hover:opacity-100 shrink-0"
            style={{
              'margin-left': `${metrics().arrowGap + 1}px`,
              width: `${metrics().arrowSize}px`,
              height: `${metrics().arrowSize}px`,
              'font-size': `${metrics().arrowSize}px`,
            }}
          />
        </div>
      </Show>
      <Show when={props.label}>
        <span class={['text-gray-600 shrink-0', height() >= 44 ? 'text-sm' : 'text-xs'].join(' ')}>
          {props.label}
        </span>
      </Show>
    </div>
  );
};

export default MediaThumbSlot;
