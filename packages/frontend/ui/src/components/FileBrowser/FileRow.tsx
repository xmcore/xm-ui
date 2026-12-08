/// 通用文件单行组件 · 列表模式视图 · 支持勾选与打开
import { Show } from '../../utils/solidCompat';
import { Checkbox } from '../Checkbox';
import type { FileEntry } from './types';
import { getFileTypeMeta } from './fileTypeUtils';

export interface FileRowProps {
    entry: FileEntry;
    selectable?: boolean;
    isSelected?: boolean;
    isActive?: boolean;
    onToggleSelect?: (path: string) => void;
    onClick?: (entry: FileEntry) => void;
    onDoubleClick?: (entry: FileEntry) => void;
    class?: string;
}

export function formatDate(timestamp: number): string {
    if (!timestamp) return '';
    const date = new Date(timestamp * 1000);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${y}/${m}/${d} ${hh}:${mm}`;
}

export function FileRow(props: FileRowProps) {
    const meta = () => getFileTypeMeta(props.entry.extension);

    return (
        <div
            class={[
                "file-row flex items-center gap-2.5 px-3 py-2 border-b border-[rgba(0,0,0,0.03)] hover:bg-[var(--surface-hover)] transition-colors cursor-pointer select-none text-xs",
                props.isSelected ? "bg-[rgba(var(--brand-rgb),0.06)]" : "",
                props.isActive ? "border-l-2 border-l-[var(--brand)] font-medium" : "",
                props.class || ""
            ]}
            onClick={() => {
                if (props.selectable) {
                    props.onToggleSelect?.(props.entry.path);
                }
                props.onClick?.(props.entry);
            }}
            onDblClick={() => props.onDoubleClick?.(props.entry)}
        >
            {/* 多选框 */}
            <Show when={props.selectable}>
                <div
                    class="shrink-0 flex items-center justify-center"
                    onClick={(e) => {
                        e.stopPropagation();
                    }}
                >
                    <Checkbox
                        checked={props.isSelected}
                        onChange={() => props.onToggleSelect?.(props.entry.path)}
                    />
                </div>
            </Show>

            {/* 图标 */}
            <div class={`w-6 h-6 rounded flex items-center justify-center shrink-0 ${props.entry.is_dir ? 'bg-[rgba(var(--brand-rgb),0.08)] text-[var(--brand)]' : `${meta().bgClass} ${meta().textClass}`}`}>
                <Show
                    when={props.entry.is_dir}
                    fallback={<span class={`${meta().icon} w-3.5 h-3.5`} />}
                >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    </svg>
                </Show>
            </div>

            {/* 名称 */}
            <span class="text-[13px] text-[var(--text-primary)] flex-1 truncate">
                {props.entry.name}
            </span>

            {/* 扩展名徽标 */}
            <Show when={props.entry.extension}>
                <span class="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 font-mono uppercase">
                    {props.entry.extension}
                </span>
            </Show>

            {/* 修改日期 */}
            <Show when={props.entry.modified}>
                <span class="text-[11px] text-[var(--text-muted)] w-28 text-right hidden sm:inline-block">
                    {formatDate(props.entry.modified!)}
                </span>
            </Show>

            {/* 大小 */}
            <span class="text-[11px] text-[var(--text-muted)] w-16 text-right">
                {props.entry.is_dir ? '文件夹' : props.entry.size_display}
            </span>
        </div>
    );
}

export default FileRow;
