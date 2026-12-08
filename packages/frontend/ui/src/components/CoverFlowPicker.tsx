import { type Component, type Accessor, For, Show, createEffect, createMemo, createSignal, onCleanup } from '../utils/solidCompat';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { ScrollContainer, scrollItemIntoContainerCenter } from './ScrollContainer';
import { Tooltip } from './Tooltip';

import type { CoverFlowProfileState, CoverFlowPickerOption, CoverFlowPickerProps } from './coverFlowPickerTypes';
export type { CoverFlowProfileState, CoverFlowPickerOption, CoverFlowPickerProps };

function escapeSelector(v: string) {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(v);
  return v.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function readOptions(
  src: CoverFlowPickerOption[] | Accessor<CoverFlowPickerOption[]>,
): CoverFlowPickerOption[] {
  if (typeof src === 'function') return (src as Accessor<CoverFlowPickerOption[]>)() || [];
  return src || [];
}

function readValue(src: string | Accessor<string>): string {
  if (typeof src === 'function') return (src as Accessor<string>)() || '';
  return src ?? '';
}

/** 单槽布局宽度（px）；缩放只作用头像区，不挤占横向排版 */
const ITEM_SLOT_PX = 80;
const SCALE_CENTER = 1.12;
const SCALE_MIN = 0.92;

function ProfileCornerIcon(props: { state: CoverFlowProfileState }) {
  const profiled = () => props.state === 'profiled';
  return (
    <span
      class="pointer-events-none absolute bottom-0 right-0 z-10 flex h-[18px] w-[18px] translate-x-[3px] translate-y-[3px] items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[#ffffff] shadow-[0_1px_3px_rgba(0,0,0,0.14)]"
      aria-hidden="true"
    >
      <Icon
        name={profiled() ? 'i-carbon-checkmark-filled' : 'i-carbon-close-filled'}
        class={['text-sm leading-none', profiled() ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]'].join(' ')}
      />
    </span>
  );
}

/**
 * CoverFlowPicker — 横向 Cover Flow 式头像/缩略图单选条
 *
 * 默认平铺展示全部选项；越靠近视口中心越大；拖滑浏览；点击选中并平滑居中；悬浮展示详情。
 * 滚动与拖动能力复用 ScrollContainer + scrollItemIntoContainerCenter（与 Tabs / AccountCapsuleBar 同源）。
 */
export const CoverFlowPicker: Component<CoverFlowPickerProps> = (props) => {
  let scrollEl!: HTMLDivElement;
  const [initialDone, setInitialDone] = createSignal(false);
  let rafId = 0;

  const getOptions = createMemo(() => readOptions(props.options));
  const getValue = createMemo(() => readValue(props.value));

  const applyProximityScales = () => {
    if (!scrollEl) return;
    const center = scrollEl.scrollLeft + scrollEl.clientWidth / 2;
    const half = Math.max(scrollEl.clientWidth * 0.38, ITEM_SLOT_PX);
    const buttons = scrollEl.querySelectorAll<HTMLElement>('[data-coverflow-item]');
    buttons.forEach((el) => {
      const itemCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(itemCenter - center);
      const t = Math.min(1, dist / half);
      const scale = SCALE_CENTER - t * (SCALE_CENTER - SCALE_MIN);
      const visual = el.querySelector<HTMLElement>('[data-coverflow-visual]');
      if (visual) {
        visual.style.transform = `scale(${scale.toFixed(3)})`;
      }
      const selected = el.getAttribute('data-coverflow-value') === getValue();
      const label = el.querySelector<HTMLElement>('[data-coverflow-label]');
      if (label) {
        label.style.opacity = selected || t < 0.6 ? '1' : `${0.65 + (1 - t) * 0.25}`;
      }
    });
  };

  const scheduleScaleUpdate = () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      applyProximityScales();
    });
  };

  onCleanup(() => {
    if (rafId) cancelAnimationFrame(rafId);
  });

  const scrollToValue = (behavior: ScrollBehavior) => {
    const v = getValue();
    if (!scrollEl || !v) return;
    const el = scrollEl.querySelector(`[data-coverflow-value="${escapeSelector(v)}"]`) as HTMLElement | null;
    scrollItemIntoContainerCenter(el, behavior);
    scheduleScaleUpdate();
  };

  createEffect(
    () => ({ v: getValue(), len: getOptions().length, initialDone: initialDone() }),
    (snap) => {
      if (!snap.v || !snap.len) return;
      const behavior: ScrollBehavior = snap.initialDone ? 'smooth' : 'auto';
      queueMicrotask(() => scrollToValue(behavior));
      if (!snap.initialDone) setInitialDone(true);
    },
  );

  createEffect(
    () => getOptions().length,
    (len) => {
      if (!len) return;
      queueMicrotask(() => scheduleScaleUpdate());
    },
  );

  const step = (dir: -1 | 1) => {
    const list = getOptions();
    const v = getValue();
    const idx = list.findIndex((o) => o.value === v);
    const next = list[idx + dir];
    if (!next) return;
    props.onChange(next.value);
  };

  const canStepPrev = createMemo(() => {
    const list = getOptions();
    const idx = list.findIndex((o) => o.value === getValue());
    return idx > 0;
  });

  const canStepNext = createMemo(() => {
    const list = getOptions();
    const idx = list.findIndex((o) => o.value === getValue());
    return idx >= 0 && idx < list.length - 1;
  });

  const handlePick = (opt: CoverFlowPickerOption, e: MouseEvent) => {
    e.stopPropagation();
    props.onChange(opt.value);
    scrollItemIntoContainerCenter(e.currentTarget as HTMLElement, 'smooth');
    scheduleScaleUpdate();
  };

  const tooltipBody = (opt: CoverFlowPickerOption) => (
    <div class="flex flex-col gap-0.5 max-w-[240px] text-xs">
      <span class="font-semibold text-[var(--text-primary)]">{opt.label}</span>
      <Show when={opt.stateHint}>
        <span class="text-[var(--text-muted)]">{opt.stateHint}</span>
      </Show>
      <Show when={opt.description && opt.description !== opt.label}>
        <span class="text-[var(--text-muted)] leading-snug">{opt.description}</span>
      </Show>
    </div>
  );

  return (
    <div class={['w-full min-w-0', props.class || ''].filter(Boolean).join(' ')}>
      <Show when={props.label}>
        <div class="mb-1.5 text-xs font-bold text-[var(--text-primary)]">{props.label}</div>
      </Show>
      <div class="flex items-center gap-1">
        <Show when={props.showSteppers !== false}>
          <IconButton
            type="button"
            size="sm"
            variant="outline"
            icon="i-carbon-chevron-left"
            disabled={!canStepPrev()}
            tooltip="上一个"
            onClick={() => step(-1)}
          />
        </Show>
        <div
          class={[
            'flex-1 min-w-0 min-h-0',
            props.frameless ? '' : 'rounded-xl border border-[var(--border-subtle)] bg-[#ffffff]',
          ].filter(Boolean).join(' ')}
        >
          <ScrollContainer
            ref={(el) => {
              scrollEl = el;
            }}
            class="w-full"
            gap="gap-4"
            contentClass={`py-3 px-[calc(50%-${ITEM_SLOT_PX / 2}px)]`}
            hideScrollbar={true}
            onScroll={scheduleScaleUpdate}
          >
            <For keyed={false} each={getOptions()}>
              {(item) => {
                const opt = item();
                const selected = () => getValue() === opt.value;
                return (
                  <Tooltip content={tooltipBody(opt)} placement="top" theme="light">
                    <button
                      type="button"
                      data-coverflow-item=""
                      data-coverflow-value={opt.value}
                      class={[
                        'shrink-0 flex flex-col items-center gap-1.5 w-20 min-w-20 max-w-20 cursor-pointer',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded-xl',
                      ].join(' ')}
                      aria-pressed={selected()}
                      onClick={(e) => handlePick(opt, e)}
                    >
                      <div
                        data-coverflow-visual=""
                        class="origin-center leading-none transition-transform duration-150 will-change-transform"
                      >
                        <div class="relative inline-flex shrink-0">
                          <Show
                            when={opt.imageSrc}
                            fallback={
                              <div
                                class={[
                                  'w-10 h-10 rounded-lg flex items-center justify-center shrink-0',
                                  selected()
                                    ? 'bg-[var(--brand-10)] text-[var(--brand)] ring-2 ring-[var(--brand)]'
                                    : 'bg-[var(--surface-muted)] text-[var(--text-muted)]',
                                ].join(' ')}
                              >
                                <i class={`text-lg ${opt.icon || 'i-carbon-image'}`} />
                              </div>
                            }
                          >
                            <Avatar
                              src={opt.imageSrc}
                              name={opt.label}
                              size={40}
                              shape="square"
                              class={
                                selected()
                                  ? 'ring-2 ring-inset ring-[var(--brand)]'
                                  : 'ring-1 ring-inset ring-[var(--border-subtle)]'
                              }
                            />
                          </Show>
                          <Show when={opt.profileState}>
                            <ProfileCornerIcon state={opt.profileState!} />
                          </Show>
                        </div>
                      </div>
                      <span
                        data-coverflow-label=""
                        class={[
                          'block w-full min-w-0 max-w-20 overflow-hidden text-ellipsis whitespace-nowrap text-xs text-center px-0.5',
                          selected() ? 'font-bold text-[var(--brand)]' : 'text-[var(--text-muted)]',
                        ].join(' ')}
                        title={opt.label}
                      >
                        {opt.label}
                      </span>
                    </button>
                  </Tooltip>
                );
              }}
            </For>
          </ScrollContainer>
        </div>
        <Show when={props.showSteppers !== false}>
          <IconButton
            type="button"
            size="sm"
            variant="outline"
            icon="i-carbon-chevron-right"
            disabled={!canStepNext()}
            tooltip="下一个"
            onClick={() => step(1)}
          />
        </Show>
      </div>
    </div>
  );
};

export default CoverFlowPicker;