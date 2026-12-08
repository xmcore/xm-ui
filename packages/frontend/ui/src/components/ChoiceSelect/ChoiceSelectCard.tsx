import { Show } from '../../utils/solidCompat';
import type { ChoiceSelectCardProps } from './types';
import { choiceSelectShellClass } from './choiceSelectStyles';

/**
 * ChoiceSelectCard — 单选选项卡统一外壳（行业档案 / 口吻原型 / 沟通基调等同源交互）
 */
export function ChoiceSelectCard(props: ChoiceSelectCardProps) {
  const layout = () => props.layout || 'tile';
  const showCornerCheck = () =>
    props.selected && layout() !== 'row' && props.showCheck !== false;
  const showRowCheck = () =>
    props.selected && layout() === 'row' && props.showCheck !== false && !props.locked;
  const showRecommend = () => props.recommended && !props.selected;

  const handleClick = () => {
    if (props.disabled) return;
    props.onClick?.();
  };

  return (
    <div
      role="button"
      tabIndex={props.disabled ? undefined : 0}
      data-ipicker-id={props.pickerItemId}
      data-tauri-drag-region="false"
      class={`no-drag ${choiceSelectShellClass(!!props.selected, layout(), {
        locked: props.locked,
        disabled: props.disabled,
        extra: props.class,
      })}`}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (props.disabled) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <Show when={showRecommend()}>
        <span class="absolute -top-1.5 -right-1 z-[1] text-[8px] px-1.5 py-0.2 rounded-full bg-[var(--brand)] text-white font-bold tracking-tight shadow-xs">
          {props.recommendLabel || '推荐'}
        </span>
      </Show>

      <Show when={showCornerCheck()}>
        <div
          class={`absolute z-[1] rounded-full bg-[var(--brand)] text-white flex items-center justify-center shadow-xs ${
            layout() === 'tile'
              ? 'top-1.5 right-1.5 w-3.5 h-3.5'
              : 'top-2.5 right-2.5 w-4 h-4'
          }`}
        >
          <span
            class={`i-carbon-checkmark font-bold ${
              layout() === 'tile' ? 'text-[9px]' : 'text-[10px]'
            }`}
          />
        </div>
      </Show>

      {props.children}

      <Show when={props.trailing}>{props.trailing}</Show>

      <Show when={showRowCheck()}>
        <div class="i-carbon-checkmark-filled text-[var(--brand)] text-lg shrink-0" />
      </Show>
    </div>
  );
}