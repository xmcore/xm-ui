import { createMemo, createSignal, For, Show } from '../../utils/solidCompat';
import { Dialog } from '../Dialog';
import { Button } from '../Button';
import { Switch } from '../Switch';
import { Textarea } from '../Textarea';
import type { SkillItem, SkillStoreModalProps } from './types';

import { BUILTIN_SKILLS, parseSkillMarkdownText } from './skillStorePresets';
export { BUILTIN_SKILLS, parseSkillMarkdownText };

export function SkillStoreModal(props: SkillStoreModalProps) {
  const [activeTab, setActiveTab] = createSignal<'store' | 'import'>('store');
  const [importText, setImportText] = createSignal('');
  const [importError, setImportError] = createSignal('');

  const currentSkills = createMemo<SkillItem[]>(() => {
    if (props.skills && props.skills.length > 0) return props.skills;
    return BUILTIN_SKILLS;
  });

  const isSkillEnabled = (s: SkillItem) =>
    props.enabledSkillIds ? props.enabledSkillIds.includes(s.id) : s.enabled;

  const toggleSkill = (id: string, enabled: boolean) => {
    props.onSkillToggle?.(id, enabled);
    const list = currentSkills().map((s) => (s.id === id ? { ...s, enabled } : s));
    props.onSkillsChange?.(list);
  };

  const handleImport = () => {
    setImportError('');
    const raw = importText().trim();
    if (!raw) {
      setImportError('请输入或粘贴技能内容');
      return;
    }

    let parsed: SkillItem | null = null;
    if (raw.startsWith('{')) {
      try {
        parsed = JSON.parse(raw);
      } catch (e: any) {
        setImportError(`JSON 解析失败: ${e.message}`);
        return;
      }
    } else {
      parsed = parseSkillMarkdownText(raw);
      if (!parsed) {
        setImportError('SKILL.md 格式错误：需以 YAML frontmatter (---) 开头并包含 name 字段');
        return;
      }
    }

    if (parsed) {
      props.onSkillImport?.(parsed);
      const existIdx = currentSkills().findIndex((s) => s.id === parsed!.id);
      const updated = existIdx >= 0
        ? currentSkills().map((s, i) => (i === existIdx ? { ...parsed!, enabled: true } : s))
        : [...currentSkills(), { ...parsed, enabled: true }];
      props.onSkillsChange?.(updated);
      setImportText('');
      setActiveTab('store');
    }
  };

  const handleCancelImport = () => {
    setImportError('');
    setActiveTab('store');
  };

  const enabledCount = createMemo(() => {
    if (props.enabledSkillIds) return props.enabledSkillIds.length;
    return currentSkills().filter((s) => s.enabled).length;
  });

  return (
    <Dialog
      open={props.isOpen}
      onClose={props.onClose}
      title={
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-lg bg-[rgba(var(--product-brand-rgb,7,193,96),0.12)] text-[var(--product-brand)] flex items-center justify-center text-base">
            <span class="i-carbon-connect" />
          </div>
          <div>
            <div class="text-sm font-bold text-[var(--text-primary,#111827)]">
              开源技能扩展中心 (Skill Hub)
            </div>
            <div class="text-[11px] text-[var(--text-secondary,#6b7280)]">
              当前行业：{props.industryName || '默认行业'} · 支持 GitHub / OpenClaw 标准 SKILL.md 一键导入
            </div>
          </div>
        </div>
      }
      footer={
        <div class="flex items-center justify-between w-full">
          <span class="text-xs text-[var(--text-secondary,#6b7280)]">
            已挂载激活 <strong class="text-[var(--product-brand)]">{enabledCount()}</strong> 个技能
          </span>
          <Show
            when={activeTab() === 'import'}
            fallback={
              <Button variant="primary" onClick={props.onClose}>
                完成
              </Button>
            }
          >
            <div class="flex items-center gap-2">
              <Button variant="secondary" onClick={handleCancelImport}>
                取消
              </Button>
              <Button variant="primary" onClick={handleImport}>
                确认导入并激活
              </Button>
            </div>
          </Show>
        </div>
      }
      class="max-w-2xl w-full"
    >
      <div class="space-y-4 pt-1">
        {/* 顶部选项卡切换 */}
        <div class="flex items-center gap-1 border-b border-[var(--border-subtle,#e5e7eb)] pb-2 text-xs font-semibold">
          <button
            type="button"
            class={`px-3 py-1.5 rounded-lg transition-colors ${
              activeTab() === 'store'
                ? 'bg-[var(--product-brand)] text-white shadow-sm'
                : 'text-[var(--text-secondary,#6b7280)] hover:bg-[var(--surface-hover,#f3f4f6)]'
            }`}
            onClick={() => setActiveTab('store')}
          >
            已挂载技能库 ({currentSkills().length})
          </button>
          <button
            type="button"
            class={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
              activeTab() === 'import'
                ? 'bg-[var(--product-brand)] text-white shadow-sm'
                : 'text-[var(--text-secondary,#6b7280)] hover:bg-[var(--surface-hover,#f3f4f6)]'
            }`}
            onClick={() => setActiveTab('import')}
          >
            <span class="i-carbon-add-alt text-xs" />
            <span>导入开源技能 (SKILL.md)</span>
          </button>
        </div>

        {/* 选项卡 1：技能列表 */}
        <Show when={activeTab() === 'store'}>
          <div class="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
            <For keyed={false} each={currentSkills()}>
              {(skill) => (
                <div class="p-3 rounded-xl border border-[var(--border-subtle,#e5e7eb)] bg-[var(--surface-subtle,#f9fafb)] hover:border-[var(--border-hover,#d1d5db)] transition-all">
                  <div class="flex items-start justify-between gap-3">
                    <div class="min-w-0 flex-1">
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-bold text-[var(--text-primary,#111827)]">
                          {skill().name}
                        </span>
                        <span class="text-[9px] px-1.5 py-0.2 rounded bg-[rgba(var(--product-brand-rgb,7,193,96),0.08)] text-[var(--product-brand)] font-mono font-medium">
                          v{skill().version || '1.0.0'}
                        </span>
                        <Show when={skill().is_builtin}>
                          <span class="text-[9px] px-1.5 py-0.2 rounded bg-[rgba(var(--product-brand-rgb,7,193,96),0.15)] text-[var(--product-brand)] font-semibold">
                            官方内置
                          </span>
                        </Show>
                      </div>
                      <p class="text-xs text-[var(--text-secondary,#6b7280)] mt-1 line-clamp-2">
                        {skill().description}
                      </p>
                      <Show when={skill().triggers && skill().triggers.length > 0}>
                        <div class="flex flex-wrap gap-1 mt-2">
                          <For keyed={false} each={skill().triggers}>
                            {(tag) => (
                              <span class="text-[10px] px-1.5 py-0.2 rounded bg-white dark:bg-[rgba(0,0,0,0.2)] border border-[var(--border-subtle,#e5e7eb)] text-[var(--text-tertiary,#9ca3af)]">
                                #{tag()}
                              </span>
                            )}
                          </For>
                        </div>
                      </Show>
                    </div>

                    <div class="shrink-0 flex items-center gap-2">
                      <Switch
                        checked={isSkillEnabled(skill())}
                        onChange={(val) => toggleSkill(skill().id, val)}
                      />
                    </div>
                  </div>
                </div>
              )}
            </For>
          </div>
        </Show>

        {/* 选项卡 2：导入技能 */}
        <Show when={activeTab() === 'import'}>
          <div class="space-y-3">
            <div class="text-xs text-[var(--text-secondary,#6b7280)] leading-relaxed">
              支持粘贴 GitHub 开源社区标准 <strong>SKILL.md</strong>（带有 YAML frontmatter 的 Markdown 文档）或 JSON 格式技能契约：
            </div>
            <Textarea
              rows={8}
              value={importText()}
              onInput={(e: any) => setImportText(e.target.value)}
              placeholder={`---
name: 房屋违章排查技能
description: 排查外立面违章扩建与违章露台
triggers: 露台, 违建, 飘窗
version: 1.0.0
---
### 执行规则
1. 告知客户外立面不得擅自敲承重墙；
2. 违建露台被城管拆除概不赔偿。`}
              class="font-mono text-xs"
            />
            <Show when={importError()}>
              <div class="text-xs text-rose-500 font-medium">
                {importError()}
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </Dialog>
  );
}
