/// 通用文件浏览空状态展示组件
import { Show } from '../../utils/solidCompat';

export interface EmptyFileViewProps {
    type?: 'empty' | 'unselected';
    hasFilter?: boolean;
    text?: string;
    /** 自定义空状态图标类名（如 i-carbon-folder-off） */
    icon?: string;
    onAction?: () => void;
    actionText?: string;
    class?: string;
}

export function EmptyFileView(props: EmptyFileViewProps) {
    return (
        <div class={`flex flex-col items-center justify-center p-12 text-center select-none text-[var(--text-muted)] ${props.class || ''}`}>
            <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3 text-gray-400">
                <Show
                    when={props.icon}
                    fallback={
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                            <line x1="9" y1="12" x2="15" y2="12" />
                        </svg>
                    }
                >
                    <span class={`${props.icon} text-xl`} aria-hidden="true" />
                </Show>
            </div>
            <p class="text-xs text-[var(--text-secondary)] font-medium mb-1">
                {props.text || (props.hasFilter ? '未找到符合条件的文件' : (props.type === 'unselected' ? '请选择左侧驱动器或目录' : '当前文件夹为空'))}
            </p>
            <p class="text-[11px] text-[var(--text-muted)]">
                {props.hasFilter ? '尝试清除搜索词或文件格式筛选' : '在此目录下放入文件后可在此处浏览'}
            </p>
            <Show when={props.onAction && props.actionText}>
                <button
                    class="mt-3 text-xs px-3 py-1.5 rounded-md bg-[var(--brand)] text-white hover:opacity-90 transition-opacity font-medium"
                    onClick={() => props.onAction?.()}
                >
                    {props.actionText}
                </button>
            </Show>
        </div>
    );
}

export default EmptyFileView;
