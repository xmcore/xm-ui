import { For, Show, createMemo, createSignal } from '../utils/solidCompat';
import { Button } from './Button';
import { Input } from './Input';
import { Textarea } from './Textarea';
import { Select } from './Select';
import { Switch } from './Switch';
import { Tag } from './Tag';
import { Empty } from './Empty';

export interface IndustryFaqItem {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
  enabled: boolean;
}

export interface IndustryKnowledgeProfile {
  id: string;
  name: string;
  persona?: string;
  tone_style?: string;
  forbidden?: string;
  knowledge?: string;
  strict_knowledge_only?: boolean;
  faq_items?: IndustryFaqItem[];
}

export interface IndustryKnowledgePanelProps {
  /** 可选行业列表 */
  profiles: IndustryKnowledgeProfile[];
  /** 当前选中的行业 ID */
  activeId: string;
  /** 切换行业回调 */
  onSelectProfile?: (id: string) => void;
  /** 保存行业人设与知识库变更 */
  onSaveProfile?: (profile: IndustryKnowledgeProfile) => void;
  /** 是否处于云端同步/保存中 */
  saving?: boolean;
  /** 顶部标题 */
  title?: string;
  class?: string;
}

/**
 * IndustryKnowledgePanel — 全生态通用行业人设与 FAQ 知识库配置面板
 *
 * 供 xmcore-market / xmcore-bot 等所有带 AI 客服与自动回复能力的产品复用，
 * 数据结构与后端 xm-industry-core 及云端 user_industry_configs 对齐。
 */
export function IndustryKnowledgePanel(props: IndustryKnowledgePanelProps) {
  const current = createMemo(
    () => props.profiles.find((p) => p.id === props.activeId) ?? props.profiles[0]
  );

  const [personaDraft, setPersonaDraft] = createSignal('');
  const [forbiddenDraft, setForbiddenDraft] = createSignal('');
  const [newQuestion, setNewQuestion] = createSignal('');
  const [newKeywords, setNewKeywords] = createSignal('');
  const [newAnswer, setNewAnswer] = createSignal('');

  const profileOptions = createMemo(() =>
    props.profiles.map((p) => ({ label: p.name, value: p.id }))
  );

  const faqList = createMemo(() => current()?.faq_items ?? []);

  const handleSaveBase = () => {
    const prof = current();
    if (!prof || !props.onSaveProfile) return;
    props.onSaveProfile({
      ...prof,
      persona: personaDraft().trim() || prof.persona || '',
      forbidden: forbiddenDraft().trim() || prof.forbidden || '',
    });
  };

  const handleAddFaq = () => {
    const prof = current();
    const q = newQuestion().trim();
    const a = newAnswer().trim();
    if (!prof || !q || !a || !props.onSaveProfile) return;
    const keywords = newKeywords()
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const nextItem: IndustryFaqItem = {
      id: `faq_${Date.now()}`,
      question: q,
      keywords,
      answer: a,
      enabled: true,
    };
    props.onSaveProfile({
      ...prof,
      faq_items: [...(prof.faq_items ?? []), nextItem],
    });
    setNewQuestion('');
    setNewKeywords('');
    setNewAnswer('');
  };

  const handleToggleFaq = (id: string, enabled: boolean) => {
    const prof = current();
    if (!prof || !props.onSaveProfile) return;
    props.onSaveProfile({
      ...prof,
      faq_items: (prof.faq_items ?? []).map((item) =>
        item.id === id ? { ...item, enabled } : item
      ),
    });
  };

  const handleRemoveFaq = (id: string) => {
    const prof = current();
    if (!prof || !props.onSaveProfile) return;
    props.onSaveProfile({
      ...prof,
      faq_items: (prof.faq_items ?? []).filter((item) => item.id !== id),
    });
  };

  return (
    <div class={`flex flex-col gap-4 ${props.class ?? ''}`}>
      <div class="flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-xl p-4">
        <div class="flex items-center gap-2">
          <span class="i-carbon-catalog text-base text-[var(--brand)]" />
          <span class="text-sm font-semibold text-gray-900">
            {props.title || '行业人设与知识库'}
          </span>
          <Show when={current()}>
            <Tag type="brand" size="sm">{current()!.name}</Tag>
          </Show>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-48">
            <Select
              size="sm"
              value={current()?.id ?? ''}
              options={profileOptions()}
              onChange={(val) => props.onSelectProfile?.(String(val))}
              placeholder="选择行业模板"
            />
          </div>
          <Button
            size="sm"
            variant="primary"
            loading={props.saving}
            onClick={handleSaveBase}
          >
            保存配置
          </Button>
        </div>
      </div>

      <Show when={current()} fallback={<Empty description="暂无行业配置，请先新建或同步云端模板" />}>
        {(prof) => (
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-semibold text-gray-800">基础人设与防封红线</span>
                <Switch
                  size="sm"
                  checked={Boolean(prof().strict_knowledge_only)}
                  label="仅限知识库作答"
                  onChange={(checked) =>
                    props.onSaveProfile?.({ ...prof(), strict_knowledge_only: checked })
                  }
                />
              </div>
              <Textarea
                size="sm"
                rows={3}
                label="客服人设与语气"
                placeholder={prof().persona || '例如：热情专业二手数码店主，先解答成色再引导下单'}
                value={personaDraft() || prof().persona || ''}
                onChange={(val) => setPersonaDraft(val)}
              />
              <Textarea
                size="sm"
                rows={2}
                label="风控红线词（逗号分隔，命中自动拦截）"
                placeholder={prof().forbidden || '例如：微信号,站外转账,绝对最低价'}
                value={forbiddenDraft() || prof().forbidden || ''}
                onChange={(val) => setForbiddenDraft(val)}
              />
            </div>

            <div class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3">
              <span class="text-xs font-semibold text-gray-800">新增问答条目（FAQ）</span>
              <Input
                size="sm"
                placeholder="买家常问（如：拍下怎么发货？）"
                value={newQuestion()}
                onChange={(val) => setNewQuestion(val)}
              />
              <Input
                size="sm"
                placeholder="触发关键词，逗号分隔（如：发货,网盘,自提）"
                value={newKeywords()}
                onChange={(val) => setNewKeywords(val)}
              />
              <Textarea
                size="sm"
                rows={2}
                placeholder="标准回复内容"
                value={newAnswer()}
                onChange={(val) => setNewAnswer(val)}
              />
              <div class="flex justify-end">
                <Button size="sm" variant="secondary" onClick={handleAddFaq}>
                  添加条目
                </Button>
              </div>
            </div>

            <div class="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-2">
              <span class="text-xs font-semibold text-gray-800">
                已配置问答条目 ({faqList().length})
              </span>
              <Show when={faqList().length > 0} fallback={<Empty description="暂无 FAQ 条目" />}>
                <div class="flex flex-col gap-2">
                  <For each={faqList()} keyed={false}>
                    {(item) => (
                      <div class="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-100 bg-gray-50">
                        <div class="flex flex-col gap-1 min-w-0">
                          <div class="flex items-center gap-2">
                            <span class="text-xs font-medium text-gray-900">{item().question}</span>
                            <For each={item().keywords} keyed={false}>
                              {(kw) => <Tag size="sm" type="info">{kw()}</Tag>}
                            </For>
                          </div>
                          <span class="text-xs text-gray-600">{item().answer}</span>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                          <Switch
                            size="sm"
                            checked={item().enabled}
                            onChange={(val) => handleToggleFaq(item().id, val)}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            confirmTitle="确认删除该 FAQ 条目？"
                            confirmOkVariant="danger"
                            onConfirm={() => handleRemoveFaq(item().id)}
                          >
                            删除
                          </Button>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </div>
        )}
      </Show>
    </div>
  );
}
