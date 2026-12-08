import { Component, For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { Button } from './Button';
import { Input } from './Input';
import { Progress } from './Progress';
import { Tag } from './Tag';

export type QuizLockType = 'riddle' | 'poetry' | 'subject';

export interface QuizLockChallengeProps {
  /** 题型：脑筋急转弯 / 古诗词 / 任意学科 */
  quizType: QuizLockType;
  /** 学科或分类标签（如 物理 / 唐诗 / 脑筋急转弯） */
  subjectTag?: string;
  /** 目标摆件名称 */
  targetItemName: string;
  /** 题干内容 */
  prompt: string;
  /** 可选选择题选项 */
  options?: string[];
  /** 限时秒数（0 表示不限时） */
  timeLimitSec?: number;
  /** 提交中状态 */
  submitting?: boolean;
  /** 外部校验结果反馈 */
  resultState?: 'idle' | 'success' | 'failed' | 'timeout';
  /** 反馈说明 */
  feedbackMessage?: string;
  /** 提交答案回调 */
  onSubmitAnswer: (answer: string, elapsedMs: number) => void;
  /** 放弃/关闭回调 */
  onCancel?: () => void;
}

const QUIZ_TYPE_META: Record<QuizLockType, { label: string; icon: string }> = {
  riddle: { label: '限时脑筋急转弯', icon: 'i-carbon-flash' },
  poetry: { label: '古诗词与文段解锁', icon: 'i-carbon-book' },
  subject: { label: '学科知识挑战锁', icon: 'i-carbon-education' },
};

/** 通用多维限时答题防盗解锁组件 */
export const QuizLockChallenge: Component<QuizLockChallengeProps> = (props) => {
  const [answerDraft, setAnswerDraft] = createSignal('');
  const [selectedOption, setSelectedOption] = createSignal('');
  const [elapsedSec, setElapsedSec] = createSignal(0);
  const [startedAt, setStartedAt] = createSignal(Date.now());

  const totalSec = createMemo(() => Math.max(0, props.timeLimitSec ?? 30));
  const remainingSec = createMemo(() => Math.max(0, totalSec() - elapsedSec()));
  const progressPct = createMemo(() => {
    const total = totalSec();
    if (total <= 0) return 100;
    return Math.round((remainingSec() / total) * 100);
  });
  const isTimedOut = createMemo(
    () => props.resultState === 'timeout' || (totalSec() > 0 && remainingSec() <= 0)
  );
  const isLockedDone = createMemo(
    () => props.resultState === 'success' || props.resultState === 'failed' || isTimedOut()
  );
  const typeMeta = createMemo(() => QUIZ_TYPE_META[props.quizType] ?? QUIZ_TYPE_META.riddle);

  createEffect(
    () => [props.prompt, props.targetItemName] as const,
    () => {
      setAnswerDraft('');
      setSelectedOption('');
      setElapsedSec(0);
      setStartedAt(Date.now());
    }
  );

  onSettled(() => {
    const timer = setInterval(() => {
      if (totalSec() <= 0 || isLockedDone()) return;
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  });

  const handleSubmit = () => {
    if (isLockedDone() || props.submitting) return;
    const finalAns = (props.options && props.options.length > 0 ? selectedOption() : answerDraft()).trim();
    if (!finalAns) return;
    props.onSubmitAnswer(finalAns, Math.max(100, Date.now() - startedAt()));
  };

  return (
    <div class="w-full rounded-xl border border-gray-200 bg-white p-4 space-y-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <span class={[typeMeta().icon, 'text-base text-[var(--brand)]']} />
          <span class="text-sm font-semibold text-gray-900">{typeMeta().label}</span>
          <Show when={props.subjectTag}>
            <Tag type="brand" size="sm">{props.subjectTag}</Tag>
          </Show>
        </div>
        <Tag type={isTimedOut() ? 'danger' : 'warning'} size="sm">
          <span class="i-carbon-timer mr-1" />
          {totalSec() > 0 ? `${remainingSec()}s` : '不限时'}
        </Tag>
      </div>

      <Show when={totalSec() > 0}>
        <Progress
          percent={progressPct()}
          size="xs"
          status={remainingSec() <= 5 ? 'exception' : 'normal'}
          showInfo={false}
        />
      </Show>

      <div class="rounded-lg bg-[#f9fafb] border border-gray-200 p-3 space-y-1.5">
        <div class="text-xs text-gray-500 flex items-center gap-1.5">
          <span class="i-carbon-locked text-[var(--brand)]" />
          <span>解锁目标：{props.targetItemName}</span>
        </div>
        <div class="text-sm font-medium text-gray-900 leading-relaxed whitespace-pre-wrap">
          {props.prompt}
        </div>
      </div>

      <Show
        when={props.options && props.options.length > 0}
        fallback={
          <Input
            size="sm"
            value={answerDraft()}
            disabled={isLockedDone()}
            onInput={(e) => setAnswerDraft(e.currentTarget.value)}
            placeholder={
              props.quizType === 'poetry'
                ? '请输入缺失诗句或答案...'
                : '请输入你的答案...'
            }
          />
        }
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <For each={props.options ?? []} keyed={false}>
            {(opt, idx) => {
              const active = () => selectedOption() === opt();
              return (
                <Button
                  size="sm"
                  variant={active() ? 'primary' : 'outline'}
                  disabled={isLockedDone()}
                  class="justify-start text-left"
                  onClick={() => setSelectedOption(opt())}
                >
                  <span class="font-mono mr-1.5">{String.fromCharCode(65 + idx)}.</span>
                  <span class="truncate">{opt()}</span>
                </Button>
              );
            }}
          </For>
        </div>
      </Show>

      <Show when={props.feedbackMessage || isTimedOut()}>
        <div
          class={[
            'rounded-lg px-3 py-2 text-xs flex items-center gap-2 border',
            props.resultState === 'success'
              ? 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.25)]'
              : 'bg-red-50 text-red-600 border-red-200',
          ]}
        >
          <span
            class={
              props.resultState === 'success'
                ? 'i-carbon-checkmark-filled'
                : 'i-carbon-warning-filled'
            }
          />
          <span>{props.feedbackMessage || '倒计时结束，防盗警报已触发！'}</span>
        </div>
      </Show>

      <div class="flex items-center justify-end gap-2 pt-1">
        <Show when={props.onCancel}>
          <Button size="sm" variant="ghost" onClick={props.onCancel}>
            撤退离开
          </Button>
        </Show>
        <Button
          size="sm"
          variant="primary"
          loading={props.submitting}
          disabled={isLockedDone()}
          onClick={handleSubmit}
        >
          <span class="i-carbon-unlocked mr-1" />
          提交解锁
        </Button>
      </div>
    </div>
  );
};
