import { createEffect, createMemo, createSignal, For, Show, type Component, type JSX } from 'solid-js';
import { Select } from './Select';
import { getKeyboardPetProvider, type KeyboardPetTargetPoint } from './KeyboardPetRegistry';

export interface KeyboardPetBarProps {
  petId: string;
  strokeCount: number;
  lastKey: string;
  targetPoint?: KeyboardPetTargetPoint;
  allowSwitchPet: boolean;
  onPetChange: (petId: string) => void;
  variant?: 'default' | 'glass' | 'dark';
  headerLeading?: JSX.Element;
  extraActions?: JSX.Element;
  muteTouchSound?: boolean;
}

const FALLBACK_PETS = [
  { label: '橘猫 (cat)', value: 'cat', fur: '#ffffff', pad: '#fda4af', stroke: '#6b7280', ear: '#fb923c' },
  { label: '柴犬 (shiba)', value: 'shiba', fur: '#f59e0b', pad: '#fecdd3', stroke: '#b45309', ear: '#d97706' },
  { label: '熊猫 (panda)', value: 'panda', fur: '#374151', pad: '#fda4af', stroke: '#111827', ear: '#111827' },
  { label: '赛博猫 (cyber)', value: 'cyber', fur: '#1e293b', pad: '#38bdf8', stroke: '#0f172a', ear: '#0284c7' },
] as const;

/**
 * 无 @xm/pet-core 注入时的轻量兜底打字宠物舞台（零外部私有依赖）
 */
const FallbackPetStage: Component<KeyboardPetBarProps> = (props) => {
  const [activeHand, setActiveHand] = createSignal<'left' | 'right' | null>(null);
  const [bounce, setBounce] = createSignal(false);

  const currentMeta = createMemo(
    () => FALLBACK_PETS.find((p) => p.value === props.petId) ?? FALLBACK_PETS[0],
  );

  createEffect(
    () => props.strokeCount,
    (count, prev) => {
      if (count <= 0 || count === prev) return;
      setActiveHand(count % 2 === 1 ? 'left' : 'right');
      setBounce(true);
      const timer = window.setTimeout(() => {
        setActiveHand(null);
        setBounce(false);
      }, 135);
      return () => window.clearTimeout(timer);
    },
  );

  const tiltDeg = () => (activeHand() === 'left' ? '-4deg' : activeHand() === 'right' ? '4deg' : '0deg');
  const isDark = () => props.variant === 'dark';

  return (
    <div
      class={[
        'rounded-xl border px-3 py-2 flex flex-col gap-2 transition-colors',
        isDark()
          ? 'bg-[#111622] border-[#232b3e] text-gray-200'
          : 'bg-gradient-to-b from-white to-gray-50 border-gray-200 text-gray-700',
      ].join(' ')}
    >
      <div class="flex items-center justify-end gap-2">
        <Show when={props.allowSwitchPet}>
          <div class="w-32 shrink-0">
            <Select
              size="sm"
              value={currentMeta().value}
              onChange={(v) => props.onPetChange(String(v || 'cat'))}
              options={FALLBACK_PETS.map((p) => ({ label: p.label, value: p.value }))}
            />
          </div>
        </Show>
        {props.extraActions}
      </div>

      <div class="relative flex flex-col items-center justify-end pt-1">
        <div
          class="transition-transform duration-100 ease-out"
          style={{ transform: `translateY(${bounce() ? '3px' : '0px'}) rotate(${tiltDeg()})` }}
        >
          <svg width="46" height="36" viewBox="0 0 46 36" fill="none" aria-hidden="true">
            <polygon points="10,14 14,3 20,11" fill={currentMeta().ear} stroke={currentMeta().stroke} stroke-width="1.5" />
            <polygon points="36,14 32,3 26,11" fill={currentMeta().ear} stroke={currentMeta().stroke} stroke-width="1.5" />
            <ellipse cx="23" cy="21" rx="14" ry="11" fill={currentMeta().fur} stroke={currentMeta().stroke} stroke-width="1.6" />
            <circle cx="18" cy="19" r="1.8" fill={currentMeta().stroke} />
            <circle cx="28" cy="19" r="1.8" fill={currentMeta().stroke} />
            <ellipse cx="23" cy="23" rx="2.2" ry="1.5" fill={currentMeta().pad} />
          </svg>
        </div>

        <div class="relative w-full max-w-[230px] flex items-center justify-between px-4 -mt-2">
          <div
            class="transition-transform duration-75 ease-out"
            style={{
              transform: activeHand() === 'left' ? 'translateY(5px) scale(1.06) rotate(-8deg)' : 'translateY(0px) rotate(4deg)',
            }}
          >
            <PawDot fur={currentMeta().fur} pad={currentMeta().pad} stroke={currentMeta().stroke} />
          </div>
          <div
            class="transition-transform duration-75 ease-out"
            style={{
              transform: activeHand() === 'right' ? 'translateY(5px) scale(1.06) rotate(8deg)' : 'translateY(0px) rotate(-4deg)',
            }}
          >
            <PawDot fur={currentMeta().fur} pad={currentMeta().pad} stroke={currentMeta().stroke} />
          </div>
        </div>

        <div
          class={[
            'w-full max-w-[230px] -mt-1 rounded-lg border px-2 py-1 flex items-center justify-between text-[10px] font-mono',
            isDark() ? 'bg-[#0b0e14] border-[#263044] text-gray-400' : 'bg-white border-gray-200 text-gray-400',
          ].join(' ')}
        >
          <span>{props.strokeCount > 0 ? `击键 ${props.strokeCount}` : '点击下方按键互动'}</span>
          <div class="flex gap-0.5">
            <For keyed={false} each={['Q', 'W', 'E', 'R']}>
              {(k) => (
                <span
                  class={[
                    'px-1 rounded border text-[9px]',
                    isDark() ? 'border-[#263044] bg-[#161c2c]' : 'border-gray-200 bg-gray-50',
                  ].join(' ')}
                >
                  {k()}
                </span>
              )}
            </For>
          </div>
        </div>
      </div>
    </div>
  );
};

const PawDot: Component<{ fur: string; pad: string; stroke: string }> = (props) => (
  <svg width="22" height="18" viewBox="0 0 26 22" fill="none" aria-hidden="true">
    <ellipse cx="13" cy="13" rx="9" ry="7" fill={props.fur} stroke={props.stroke} stroke-width="1.5" />
    <circle cx="7" cy="6.5" r="2.3" fill={props.fur} stroke={props.stroke} stroke-width="1.3" />
    <circle cx="13" cy="4.5" r="2.5" fill={props.fur} stroke={props.stroke} stroke-width="1.3" />
    <circle cx="19" cy="6.5" r="2.3" fill={props.fur} stroke={props.stroke} stroke-width="1.3" />
    <ellipse cx="13" cy="14" rx="4.2" ry="3" fill={props.pad} />
  </svg>
);

/**
 * 键盘顶部宠物伴打栏：优先渲染 @xm/pet-core 注入的 200+ 全生态宠物舞台，未注入时自动降级为内置轻量舞台
 */
export const KeyboardPetBar: Component<KeyboardPetBarProps> = (props) => {
  const provider = createMemo(() => getKeyboardPetProvider());

  return (
    <Show
      when={provider()}
      fallback={<FallbackPetStage {...props} />}
    >
      {(renderFn) =>
        renderFn()({
          get petId() {
            return props.petId;
          },
          get strokeCount() {
            return props.strokeCount;
          },
          get lastKey() {
            return props.lastKey;
          },
          get targetPoint() {
            return props.targetPoint;
          },
          get allowSwitchPet() {
            return props.allowSwitchPet;
          },
          onPetChange: props.onPetChange,
          compact: true,
          get headerLeading() {
            return props.headerLeading;
          },
          get extraActions() {
            return props.extraActions;
          },
          get muteTouchSound() {
            return props.muteTouchSound;
          },
        })
      }
    </Show>
  );
};
