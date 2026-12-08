/**
 * CompilerHeroBanner — 国际标准极简开发者工具 Hero 横幅组件
 * 纯白卡片 + 品牌微光装饰 + 右侧实时终端/诊断预览窗
 */
import { For, Show, type Component } from '@xmcore/qore';
import { Button } from '../Button';
import { Tag } from '../Tag';

export interface CompilerHeroBannerProps {
  /** 顶部徽章文案 */
  eyebrow: string;
  /** 主标题第一行 */
  title: string;
  /** 品牌色高亮主标题 */
  highlightTitle: string;
  /** 副标题阐述 */
  subtitle: string;
  /** 主行动按钮文案 */
  primaryActionText: string;
  /** 次行动按钮文案 */
  secondaryActionText?: string;
  /** 左侧特性微标签 */
  tags?: string[];
  /** 右侧视窗标题 */
  previewTitle: string;
  /** 右侧视窗命令行或源码预览 */
  previewLines: { prefix: string; text: string; tone?: 'normal' | 'brand' | 'muted' }[];
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
}

export const CompilerHeroBanner: Component<CompilerHeroBannerProps> = (props) => {
  return (
    <div class="rounded-2xl bg-[#ffffff] border border-[var(--border)] p-6 sm:p-8 lg:p-10">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-7 flex flex-col gap-5">
          <div class="flex items-center gap-2 flex-wrap">
            <Tag type="brand" size="sm">{props.eyebrow}</Tag>
            <Show when={props.tags}>
              <For each={props.tags!} keyed={false}>
                {(t) => <Tag type="info" size="sm">{t()}</Tag>}
              </For>
            </Show>
          </div>

          <h1 class="text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)] leading-[1.15]">
            {props.title}
            <br />
            <span class="text-[var(--brand)]">{props.highlightTitle}</span>
          </h1>

          <p class="text-sm text-[var(--text-secondary)] leading-relaxed max-w-xl">
            {props.subtitle}
          </p>

          <div class="flex items-center gap-3 flex-wrap pt-1">
            <Button variant="primary" size="sm" onClick={() => props.onPrimaryAction?.()}>
              <span class="i-carbon-play-filled mr-1.5" />
              {props.primaryActionText}
            </Button>
            <Show when={props.secondaryActionText}>
              <Button variant="outline" size="sm" onClick={() => props.onSecondaryAction?.()}>
                <span class="i-carbon-book mr-1.5" />
                {props.secondaryActionText}
              </Button>
            </Show>
          </div>
        </div>

        <div class="lg:col-span-5">
          <div class="rounded-xl bg-[#f9fafb] border border-[var(--border)] overflow-hidden">
            <div class="px-4 py-2.5 bg-[#ffffff] border-b border-[var(--border)] flex items-center justify-between">
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full bg-[rgba(15,23,42,0.14)]" />
                <span class="w-2.5 h-2.5 rounded-full bg-[rgba(15,23,42,0.14)]" />
                <span class="w-2.5 h-2.5 rounded-full bg-[var(--brand)]" />
              </div>
              <span class="text-[11px] font-mono text-[var(--text-secondary)]">
                {props.previewTitle}
              </span>
            </div>
            <div class="p-4 flex flex-col gap-2 font-mono text-xs">
              <For each={props.previewLines} keyed={false}>
                {(line) => (
                  <div class="flex items-start gap-2 leading-relaxed">
                    <span class="text-[var(--brand)] font-bold shrink-0">{line().prefix}</span>
                    <span
                      class={
                        line().tone === 'brand'
                          ? 'text-[var(--brand)] font-semibold break-all'
                          : line().tone === 'muted'
                            ? 'text-[var(--text-muted)] break-all'
                            : 'text-[var(--text-primary)] break-all'
                      }
                    >
                      {line().text}
                    </span>
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
