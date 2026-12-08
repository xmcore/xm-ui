/**
 * VinylDetachSlot — 给「轻量唱片」补上与 `<VinylDisc>` 完全相同的长按拖到桌面能力。
 *
 * 唱片墙、列表、头图里为了性能常用不带粒子的轻量黑胶圆盘（纯 CSS，不走 `<VinylDisc>`）。
 * 用本槽位包住它们即可：长按 400ms 抬起 → 拖到桌面 → 拖回窗口飞回原位，手势、占位、桌面上的唱片外观
 * 全部复用 `useVinylDetach` 与已安装的拖出驱动（`@xm/pet-drag/ui` 的 `installVinylDesktopDetach`）。
 * 未安装驱动（Web、H5）时只是一个透明容器，行为不变。
 */
import { Show, createEffect, createSignal, type JSX } from '../../utils/solidCompat';
import { useVinylDetach } from './useVinylDetach';
import { VinylDetachGhost } from './VinylDetachGhost';
import type { VinylDetachAction, VinylDetachPayload } from './vinylDetach';
import './vinyl-detach.css';

export interface VinylDetachSlotProps {
  /** 桌面上那张唱片的外观（封面、歌名、播放态……）；拖出期间的变化自动同步过去 */
  appearance: () => Omit<VinylDetachPayload, 'actions'>;
  /** 桌面唱片悬停时追加的操作按钮 */
  actions?: VinylDetachAction[];
  /** 是否允许拖出，默认 true */
  enabled?: boolean;
  /** 桌面唱片被单击 / 双击；缺省 = 对槽位内的唱片派发一次同名事件（沿用它原有的点击逻辑） */
  onClick?: () => void;
  onDblClick?: () => void;
  /**
   * 为 true 时：仅在拖出态下槽位 id 与拖出当刻 id 仍一致却又发生变更这类边界场景才主动收回（默认 false）。
   * 唱片墙虚拟列表滚动会复用槽位并改掉 id，必须为 false，否则桌面唱片会被误收回。
   * 固定角色槽位（当前播放头图）同样传 false，外观由 payload 同步即可。
   */
  /** @default false — 虚拟列表滚动切勿开启 */
  recallOnItemChange?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
  children: JSX.Element;
}

export function VinylDetachSlot(props: VinylDetachSlotProps) {
  let wrapperRef: HTMLDivElement | undefined;
  let innerRef: HTMLDivElement | undefined;
  const [ghostSize, setGhostSize] = createSignal(0);

  const forward = (type: 'click' | 'dblclick') =>
    innerRef?.firstElementChild?.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

  const detach = useVinylDetach({
    enabled: () => props.enabled !== false,
    getElement: () => wrapperRef,
    actions: () => props.actions,
    onClick: () => (props.onClick ? props.onClick() : forward('click')),
    onDblClick: () => (props.onDblClick ? props.onDblClick() : forward('dblclick')),
    getAppearance: () => props.appearance(),
  });

  let lastId: string | undefined;
  /** 拖出到桌面时的曲目 id；虚拟列表滚动复用槽位会改掉 appearance().id，不得据此误收回 */
  let awaySinceId: string | undefined;
  createEffect(
    () => ({ id: props.appearance().id, ph: detach.showPlaceholder(), away: detach.away() }),
    ({ id, ph, away }) => {
      if (ph) setGhostSize(wrapperRef?.offsetWidth || 0);
      if (away) {
        if (awaySinceId === undefined && id) awaySinceId = id;
      } else {
        awaySinceId = undefined;
      }
      const changed = lastId !== undefined && id !== lastId;
      lastId = id;
      if (changed && away && props.recallOnItemChange === true) {
        // 已离开原曲目槽位（列表虚拟化复用）→ 保持桌面唱片
        if (awaySinceId && id !== awaySinceId) return;
        detach.recall();
      }
    },
  );

  const lifted = () => detach.state() === 'armed' || detach.state() === 'pending';

  return (
    <div
      ref={wrapperRef}
      onPointerDown={detach.onPointerDown}
      class={`vinyl-disc-wrapper relative select-none ${detach.enabled() ? 'no-drag' : ''} ${lifted() ? 'is-detach-armed' : ''} ${props.class || ''}`}
      style={{
        ...props.style,
        translate: detach.state() === 'pending' ? `${detach.offset().x}px ${detach.offset().y}px` : undefined,
      }}
    >
      <Show when={detach.showPlaceholder()}>
        <VinylDetachGhost size={ghostSize()} onRecall={detach.recall} />
      </Show>
      <div ref={innerRef} class="w-full h-full" style={{ visibility: detach.showPlaceholder() ? 'hidden' : undefined }}>
        {props.children}
      </div>
    </div>
  );
}
