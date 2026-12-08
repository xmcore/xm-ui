import { For, Show, type JSX } from '../utils/solidCompat';
import { Card } from './Card';
import { Tag } from './Tag';

export interface OpenSourceBannerTag {
  label: string;
  type?: 'success' | 'brand' | 'info' | 'warning' | 'danger' | 'default';
}

export interface OpenSourceBannerBenefit {
  icon?: string;
  title: string;
}

export interface OpenSourceBannerProps {
  /** 开源协议名称，默认 'MIT License' */
  license?: string;
  /** 顶部标签列表；传入时覆盖默认标签组 */
  tags?: OpenSourceBannerTag[];
  /** 开源免费声明正文 */
  description?: string;
  /** 右侧/下方紧凑权益说明列表 */
  benefits?: OpenSourceBannerBenefit[];
  /** 左侧徽章图标类名（UnoCSS 图标） */
  icon?: string;
  /** 额外操作插槽（如 GitHub / npm 链接按钮） */
  extra?: JSX.Element;
  class?: string;
}

const DEFAULT_BENEFITS: OpenSourceBannerBenefit[] = [
  { icon: 'i-carbon-checkmark-outline', title: '全部能力永久免费' },
  { icon: 'i-carbon-roadmap', title: '需求优先排期' },
  { icon: 'i-carbon-chat', title: '专属支持通道' },
  { icon: 'i-carbon-certificate', title: '支持开源可持续' },
];

/**
 * OpenSourceBanner — 开源协议与免费承诺横幅
 * 用于开源项目展示开源许可证、零门槛免费声明与社区权益亮点。
 */
export function OpenSourceBanner(props: OpenSourceBannerProps) {
  const resolvedLicense = () => props.license || 'MIT License';
  const resolvedTags = (): OpenSourceBannerTag[] =>
    props.tags || [
      { label: resolvedLicense(), type: 'success' },
      { label: '全量免费', type: 'brand' },
      { label: '无功能锁', type: 'default' },
    ];
  const resolvedDescription = () =>
    props.description ||
    '全部源代码永久开源，含所有高阶能力；赞助为完全自愿行为，不赞助也拥有 100% 功能使用权。';
  const resolvedBenefits = () => props.benefits || DEFAULT_BENEFITS;

  return (
    <Card noPadding class={props.class}>
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-4">
        <div class="flex items-start gap-3 min-w-0">
          <div class="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--brand-10)]">
            <span class={`${props.icon || 'i-carbon-certificate'} text-lg text-[var(--brand)]`} />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5 mb-1">
              <For each={resolvedTags()} keyed={false}>
                {(tag) => (
                  <Tag type={tag().type || 'default'} size="xs">
                    {tag().label}
                  </Tag>
                )}
              </For>
            </div>
            <p class="text-xs text-[var(--text-secondary)] leading-relaxed m-0">
              {resolvedDescription()}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-4 shrink-0">
          <Show when={resolvedBenefits().length > 0}>
            <div class="grid grid-cols-2 gap-x-4 gap-y-1.5 shrink-0">
              <For each={resolvedBenefits()} keyed={false}>
                {(item) => (
                  <span class="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                    <span class={`${item().icon || 'i-carbon-checkmark-outline'} text-sm text-[var(--brand)] shrink-0`} />
                    {item().title}
                  </span>
                )}
              </For>
            </div>
          </Show>
          <Show when={props.extra}>
            {props.extra}
          </Show>
        </div>
      </div>
    </Card>
  );
}
