import { createMemo, For, Show } from '../../utils/solidCompat';
import { ChoiceSelectCard, ChoiceSelectGrid } from '../ChoiceSelect';
import { Switch } from '../Switch';
import { Input } from '../Input';
import type { ToneStyleOption, ToneStylePickerProps, ToneValue } from './types';

export const DEFAULT_TONE_OPTIONS: ToneStyleOption[] = [
  {
    key: 'witty_humorous',
    label: '幽默风趣·俏皮有梗',
    badge: '高留存·强破冰',
    desc: '善用幽默生活比喻与机智接话，像熟人打趣，化解防备',
    icon: 'i-carbon-face-satisfied',
    accentColor: 'var(--brand)',
    previewExample: '“不整虚的，这套搞定能让老板少操心两小时～”',
  },
  {
    key: 'warm_grounded',
    label: '亲切热情·随和接地气',
    badge: '亲和力',
    desc: '真诚朴素、随和自然，多用温暖关切短句，踏实可靠',
    icon: 'i-carbon-favorite',
    accentColor: 'var(--brand)',
    previewExample: '“在呢在呢！您随时说，我这都给您盯着哈～”',
  },
  {
    key: 'rigorous_authoritative',
    label: '严谨专业·高情商顾问',
    badge: '律政/金融',
    desc: '条理清晰缜密、以数据与条款为准，克制且具权威感',
    icon: 'i-carbon-certificate',
    accentColor: 'var(--brand)',
    previewExample: '“核心规则都在这，咱们先对齐事实，胜算更稳妥。”',
  },
  {
    key: 'calm_minimalist',
    label: '佛系随缘·极简淡定',
    badge: '不卑不亢',
    desc: '言简意赅、点到为止，从容自信，杜绝过度推销废话',
    icon: 'i-carbon-sun',
    accentColor: 'var(--brand)',
    previewExample: '“随缘相遇，合适咱就办，有疑问随时叫我。”',
  },
];

export function ToneStylePicker(props: ToneStylePickerProps) {
  const currentTone = createMemo(() => props.value?.tone_style || 'witty_humorous');
  const wittyEnabled = createMemo(() => props.value?.witty_enabled ?? true);
  const catchphrases = createMemo(() => {
    const raw = props.value?.custom_catchphrases;
    if (Array.isArray(raw)) return raw.join('; ');
    return raw || '';
  });

  const update = (patch: Partial<ToneValue>) => {
    if (props.disabled) return;
    props.onChange?.({
      tone_style: patch.tone_style !== undefined ? patch.tone_style : currentTone(),
      witty_enabled: patch.witty_enabled !== undefined ? patch.witty_enabled : wittyEnabled(),
      custom_catchphrases: patch.custom_catchphrases !== undefined ? patch.custom_catchphrases : catchphrases(),
    });
  };

  return (
    <div class={`space-y-3 ${props.class || ''}`}>
      {/* 调性风格 4 选 1 卡片网格 */}
      <ChoiceSelectGrid preset="panel">
        <For keyed={false} each={DEFAULT_TONE_OPTIONS}>
          {(opt) => {
            const isSelected = createMemo(() => currentTone() === opt().key);
            return (
              <ChoiceSelectCard
                layout="panel"
                selected={isSelected()}
                onClick={() => update({ tone_style: opt().key })}
              >
                <div class="flex items-center justify-between gap-2 mb-1.5 pr-5">
                  <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors bg-[var(--brand-10,color-mix(in_srgb,var(--brand,#2563eb)_10%,transparent))] text-[var(--brand,#2563eb)]">
                      <span class={`${opt().icon} text-sm`} />
                    </div>
                    <span class="text-sm font-semibold text-[var(--text-primary,#111827)]">
                      {opt().label}
                    </span>
                  </div>
                  <Show when={opt().badge && !isSelected()}>
                    <span
                      class="text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 bg-[var(--brand-10,color-mix(in_srgb,var(--brand,#2563eb)_8%,transparent))] text-[var(--brand,#2563eb)] border border-[var(--brand-20,color-mix(in_srgb,var(--brand,#2563eb)_20%,transparent))]"
                    >
                      {opt().badge}
                    </span>
                  </Show>
                </div>

                <p class="text-xs text-[var(--text-secondary,#4b5563)] leading-relaxed line-clamp-2">
                  {opt().desc}
                </p>
              </ChoiceSelectCard>
            );
          }}
        </For>
      </ChoiceSelectGrid>

      {/* 俏皮话强化开关与特色口头禅 */}
      <div class="p-3 rounded-xl bg-[var(--surface-subtle,#f9fafb)] border border-[var(--border-subtle,#f3f4f6)] space-y-2.5">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2 min-w-0">
            <span class="i-carbon-magic-wand text-[var(--brand,#2563eb)] text-sm shrink-0" />
            <div>
              <div class="text-xs font-semibold text-[var(--text-primary,#111827)]">
                俏皮话与趣味金句强化
              </div>
              <div class="text-[11px] text-[var(--text-secondary,#6b7280)]">
                在对话与朋友圈生成中融入歇后语、幽默包袱与耐人寻味的金句（严格守住利他底线）
              </div>
            </div>
          </div>
          <Switch
            checked={wittyEnabled()}
            onChange={(val) => update({ witty_enabled: val })}
            disabled={props.disabled}
          />
        </div>

        <Show when={!props.compact}>
          <div class="pt-2 border-t border-[var(--border-subtle,#f3f4f6)]">
            <label class="block text-[11px] font-medium text-[var(--text-secondary,#4b5563)] mb-1">
              专属口头禅或特色梗（可选，用分号 ; 分隔）
            </label>
            <Input
              value={catchphrases()}
              onChange={(val) => update({ custom_catchphrases: val })}
              placeholder="例如：得嘞；妥妥的；咱看疗效；笑不活了"
              disabled={props.disabled}
              class="text-xs"
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
