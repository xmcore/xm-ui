/**
 * FinderPolicyConfigModal.tsx
 * 视频号防封风控与离散行为权重配置弹窗
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 * 严格遵循生态三段式 Dialog 标准（Title / Body / Footer），禁止自制弹窗轮子。
 */

import { createSignal, Show, untrack } from '../../utils/solidCompat';
import { Dialog } from '../Dialog';
import { Button } from '../Button';
import { Input } from '../Input';
import { Switch } from '../Switch';
import { Tag } from '../Tag';
import { FinderPromptsSection } from './FinderPromptsSection';
import type { FinderMarketingConfig } from './types';

export interface FinderPolicyConfigModalProps {
  open: boolean;
  config: FinderMarketingConfig;
  saving?: boolean;
  onClose: () => void;
  onSave: (cfg: FinderMarketingConfig) => void;
}

/** 打开时 remount，避免 open→setFormData 的 EFFECT_RELAY_TEAR */
export function FinderPolicyConfigModal(props: FinderPolicyConfigModalProps) {
  return (
    <Show when={props.open}>
      <FinderPolicyConfigModalBody {...props} />
    </Show>
  );
}

function FinderPolicyConfigModalBody(props: FinderPolicyConfigModalProps) {
  const seed = untrack(() => ({
    ...props.config,
    ai_comment_prompts: [...(props.config.ai_comment_prompts || [])],
  }));
  const [formData, setFormData] = createSignal<FinderMarketingConfig>(seed);
  const [newPrompt, setNewPrompt] = createSignal('');

  const totalWeight = () => {
    const d = formData();
    return Math.max(1, d.weight_like + d.weight_comment + d.weight_favorite);
  };

  const likePercent = () => Math.round((formData().weight_like / totalWeight()) * 100);
  const commentPercent = () => Math.round((formData().weight_comment / totalWeight()) * 100);
  const favoritePercent = () => 100 - likePercent() - commentPercent();

  const handleAddPrompt = () => {
    const text = newPrompt().trim();
    if (!text) return;
    setFormData((prev) => ({
      ...prev,
      ai_comment_prompts: [...prev.ai_comment_prompts, text],
    }));
    setNewPrompt('');
  };

  const handleRemovePrompt = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      ai_comment_prompts: prev.ai_comment_prompts.filter((_, i) => i !== idx),
    }));
  };

  const handleResetPrompts = () => {
    setFormData((prev) => ({
      ...prev,
      ai_comment_prompts: [
        '拍得太精彩了，果断支持！',
        '非常赞同博主的观点，很有启发！',
        '很有质感的视频，满满的干货！',
        '太棒了，持续关注博主的更新！',
      ],
    }));
  };

  return (
    <Dialog
      open={true}
      onClose={props.onClose}
      size="lg"
      title={
        <div class="flex items-center justify-between w-full pr-6 select-none">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-[var(--brand)] flex items-center justify-center text-white shadow-xs shrink-0">
              <span class="i-carbon-settings-adjust text-base" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-[var(--text-primary)] text-sm">
                  视频号运营与防封风控配置
                </span>
                <Tag size="xs" type="brand">
                  旗舰版专属
                </Tag>
              </div>
              <p class="text-[11px] text-[var(--text-secondary)] mt-0.5">
                单视频互斥单一动作分发、拟人化时延抖动与完播控制
              </p>
            </div>
          </div>
          <div class="hidden sm:flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>防封引擎待命</span>
          </div>
        </div>
      }
      footer={
        <div class="flex items-center justify-between w-full pt-1 select-none">
          <div class="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
            <span class="i-carbon-security text-[var(--brand)] text-sm shrink-0" />
            <span class="hidden sm:inline">单视频绝不并发多动作，严格规避高频风控封禁</span>
          </div>
          <div class="flex items-center gap-2.5">
            <Button variant="secondary" size="sm" onClick={props.onClose}>
              取消
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon="i-carbon-checkmark"
              loading={props.saving}
              disabled={props.saving}
              onClick={() => props.onSave(formData())}
            >
              保存配置
            </Button>
          </div>
        </div>
      }
    >
      <div class="flex flex-col gap-4.5 text-xs text-[var(--text-primary)] py-1">
        {/* 1. 自动化运营主控与每日安全频次上限 (并排紧凑排版) */}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-stretch">
          <div class="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)]">
            <div class="space-y-0.5 pr-2">
              <div class="flex items-center gap-1.5 font-semibold text-[var(--text-primary)] text-xs">
                <span>矩阵自动化运营主控</span>
                <span class={`w-1.5 h-1.5 rounded-full ${formData().is_enabled ? 'bg-emerald-500' : 'bg-gray-400'}`} />
              </div>
              <div class="text-[11px] text-[var(--text-secondary)]">
                开启后对朋友圈优质视频号内容温和互动
              </div>
            </div>
            <Switch
              checked={formData().is_enabled}
              onChange={(val) => setFormData((prev) => ({ ...prev, is_enabled: val }))}
            />
          </div>

          <div class="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col justify-between">
            <div class="flex items-center justify-between gap-2">
              <label class="font-semibold text-[var(--text-primary)] text-xs">
                每日安全频次上限 (次/天)
              </label>
              <div class="w-24">
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={String(formData().daily_limit)}
                  onInput={(val: string) => {
                    const num = parseInt(val, 10);
                    setFormData((prev) => ({ ...prev, daily_limit: isNaN(num) ? 30 : num }));
                  }}
                  placeholder="20~50"
                />
              </div>
            </div>
            <p class="text-[10px] text-[var(--text-muted)] flex items-center gap-1 mt-1">
              <span class="i-carbon-information text-[var(--brand)] shrink-0" />
              <span>达到频次后触发当日防封熔断避让，次日重置</span>
            </p>
          </div>
        </div>

        {/* 2. 权重分配 */}
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-semibold text-[var(--text-primary)]">
              单视频互斥动作概率权重
            </span>
            <span class="text-[11px] text-[var(--text-muted)]">
              单视频严格只触发其中一种动作
            </span>
          </div>

          <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-[var(--border)]">
            <div style={{ width: `${likePercent()}%` }} class="bg-rose-500 h-full transition-all" title={`点赞: ${likePercent()}%`} />
            <div style={{ width: `${commentPercent()}%` }} class="bg-[var(--brand)] h-full transition-all" title={`评论: ${commentPercent()}%`} />
            <div style={{ width: `${favoritePercent()}%` }} class="bg-amber-500 h-full transition-all" title={`收藏: ${favoritePercent()}%`} />
          </div>

          <div class="grid grid-cols-3 gap-2.5">
            {[
              { key: 'weight_like' as const, label: '点赞', pct: likePercent(), bg: 'border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-[rgba(76,5,25,0.3)]', text: 'text-rose-600 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
              { key: 'weight_comment' as const, label: '评论', pct: commentPercent(), bg: 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-[rgba(6,78,59,0.3)]', text: 'text-[var(--brand)]', border: 'border-emerald-200 dark:border-emerald-800' },
              { key: 'weight_favorite' as const, label: '收藏', pct: favoritePercent(), bg: 'border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-[rgba(69,26,3,0.3)]', text: 'text-amber-600 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
            ].map((item) => (
              <div class={`p-2.5 rounded-lg border ${item.bg}`}>
                <span class={`${item.text} font-semibold block text-xs`}>{item.label} ({item.pct}%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData()[item.key]}
                  onInput={(e) => {
                    const val = parseInt((e.target as HTMLInputElement).value, 10);
                    setFormData((prev) => ({ ...prev, [item.key]: isNaN(val) ? 0 : val }));
                  }}
                  class={`mt-1 w-full px-2 py-1 rounded border ${item.border} bg-white dark:bg-slate-900 text-xs`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* 3. 时延与完播设置 */}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="space-y-1">
            <label class="block font-semibold text-[var(--text-primary)]">防惯性等待抖动 (秒)</label>
            <div class="flex items-center gap-2">
              <Input
                type="number"
                value={String(formData().min_delay_secs)}
                onInput={(val: string) => {
                  const num = parseInt(val, 10);
                  setFormData((prev) => ({ ...prev, min_delay_secs: isNaN(num) ? 10 : num }));
                }}
              />
              <span class="text-[var(--text-muted)]">~</span>
              <Input
                type="number"
                value={String(formData().max_delay_secs)}
                onInput={(val: string) => {
                  const num = parseInt(val, 10);
                  setFormData((prev) => ({ ...prev, max_delay_secs: isNaN(num) ? 60 : num }));
                }}
              />
            </div>
          </div>

          <div class="space-y-1">
            <label class="block font-semibold text-[var(--text-primary)]">拟人化完播观看 (秒)</label>
            <div class="flex items-center gap-2">
              <Input
                type="number"
                value={String(formData().min_watch_secs)}
                onInput={(val: string) => {
                  const num = parseInt(val, 10);
                  setFormData((prev) => ({ ...prev, min_watch_secs: isNaN(num) ? 2 : num }));
                }}
              />
              <span class="text-[var(--text-muted)]">~</span>
              <Input
                type="number"
                value={String(formData().max_watch_secs)}
                onInput={(val: string) => {
                  const num = parseInt(val, 10);
                  setFormData((prev) => ({ ...prev, max_watch_secs: isNaN(num) ? 8 : num }));
                }}
              />
            </div>
          </div>
        </div>

        {/* 4. AI 评论语料池模块 */}
        <FinderPromptsSection
          prompts={formData().ai_comment_prompts}
          newPrompt={newPrompt()}
          onNewPromptChange={setNewPrompt}
          onAddPrompt={handleAddPrompt}
          onRemovePrompt={handleRemovePrompt}
          onResetPrompts={handleResetPrompts}
        />
      </div>
    </Dialog>
  );
}
