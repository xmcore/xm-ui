/// FileToolbar 共享类型与排序图标辅助组件
import { Show } from '../../utils/solidCompat';
import type { SortDir, SortKey } from './types';

export const SORT_ITEMS: { key: SortKey; label: string; ascHint: string; descHint: string }[] = [
  { key: 'name', label: '名称', ascHint: '升序 A→Z', descHint: '降序 Z→A' },
  { key: 'size', label: '大小', ascHint: '升序 小→大', descHint: '降序 大→小' },
  { key: 'date', label: '日期', ascHint: '升序 最早', descHint: '降序 最新' },
];

export function SortDirectionIcon(props: { active: boolean; dir: SortDir }) {
  return (
    <Show
      when={props.active}
      fallback={<span class="i-carbon-arrows-vertical text-[11px] opacity-45 shrink-0" />}
    >
      <span
        class={[
          props.dir === 'asc' ? 'i-carbon-arrow-up' : 'i-carbon-arrow-down',
          'text-[11px] shrink-0',
        ]}
      />
    </Show>
  );
}
