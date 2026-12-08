import { Component, Show } from 'solid-js';
import { Tag } from './Tag';
import { IconButton } from './IconButton';

/**
 * CitationBadge — 回复知识引用徽标
 * 命中时展示「引用 N 条知识」，未命中时展示「未命中知识库」；
 * 有溯源（trace_id）时在右侧补一个溯源入口图标。视觉对齐微信审计胶囊的轻量密度。
 */
export interface CitationBadgeProps {
  /** 命中的知识条数 */
  count?: number;
  /** 是否存在可查看的溯源记录（trace_id 非空） */
  hasTrace?: boolean;
  /** 是否命中知识库；不传时按 count > 0 判定 */
  matched?: boolean;
  /** 点击徽标或溯源入口 */
  onOpen?: () => void;
  class?: string;
}

export const CitationBadge: Component<CitationBadgeProps> = (props) => {
  const count = () => Math.max(0, Number(props.count) || 0);
  const matched = () => props.matched ?? count() > 0;
  const clickable = () => typeof props.onOpen === 'function';

  const handleOpen = (event: MouseEvent) => {
    event.stopPropagation();
    props.onOpen?.();
  };

  return (
    <span
      class={[
        'inline-flex flex-wrap items-center gap-1 px-1.5 py-0.5 rounded-md',
        'text-[9.5px] leading-none bg-[var(--bg-card)] border border-[var(--border-subtle)]',
        props.class || '',
      ].join(' ')}
    >
      <Tag
        type={matched() ? 'brand' : 'default'}
        size="xs"
        shape="pill"
        class={clickable() ? 'cursor-pointer hover:opacity-80 transition-opacity' : undefined}
        onClick={clickable() ? handleOpen : undefined}
      >
        <span
          class={[
            matched() ? 'i-carbon-document text-[10px]' : 'i-carbon-information text-[10px]',
            matched() ? 'text-[var(--brand)]' : 'text-[var(--text-muted)]',
          ].join(' ')}
        />
        <span>{matched() ? `引用 ${count()} 条知识` : '未命中知识库'}</span>
      </Tag>
      <Show when={props.hasTrace && clickable()}>
        <IconButton
          icon="i-carbon-curved-line-solid"
          size="xs"
          variant="ghost"
          hoverStyle="brand"
          tooltip="查看这条回复的溯源"
          onClick={handleOpen}
        />
      </Show>
    </span>
  );
};

export default CitationBadge;
