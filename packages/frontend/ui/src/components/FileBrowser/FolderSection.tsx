import { For, Show, createMemo } from '../../utils/solidCompat';
import { Checkbox } from '../Checkbox';
import type { FileEntry } from './types';

export interface FolderSectionProps {
    dirs: FileEntry[];
    selectable?: boolean;
    isSelected?: (path: string) => boolean;
    onToggleSelect?: (path: string) => void;
    onDirOpen: (path: string) => void;
    onDirContextMenu?: (e: MouseEvent, dir: FileEntry) => void;
    class?: string;
}

export function FolderSection(props: FolderSectionProps) {
    const dirs = () => props.dirs || [];
    return (
        <Show when={dirs().length > 0}>
            <div class={`folder-section px-4 pt-3 pb-1 select-none ${props.class || ''}`}>
                <div class="text-[11px] font-medium text-[var(--text-muted)] mb-2 flex items-center justify-between">
                    <div class="flex items-center gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                        </svg>
                        <span>文件夹 ({dirs().length})</span>
                    </div>
                </div>

                <div
                    class="grid gap-2.5"
                    style={{
                        'grid-template-columns': 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                    }}
                >
                    <For keyed={false} each={dirs()}>
                        {(dir) => {
                            const checked = createMemo(() => props.isSelected?.(dir().path) || false);
                            return (
                                <div
                                    data-select-key={dir().path}
                                    class={[
                                        "folder-card flex items-center gap-2 p-2 rounded-lg bg-white border cursor-pointer transition-all duration-150 group relative min-w-0",
                                        checked()
                                            ? "border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.04)] shadow-xs"
                                            : "border-[rgba(0,0,0,0.06)] hover:border-[var(--brand)] hover:shadow-xs"
                                    ]}
                                    onClick={() => props.onDirOpen(dir().path)}
                                    onContextMenu={(e) => {
                                        props.onDirContextMenu?.(e, dir());
                                    }}
                                    title={`单击进入文件夹: ${dir().name}`}
                                >
                                    <Show when={props.selectable}>
                                        <div
                                            class="shrink-0 cursor-pointer flex items-center justify-center"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                            }}
                                        >
                                            <Checkbox
                                                checked={checked()}
                                                onChange={() => props.onToggleSelect?.(dir().path)}
                                            />
                                        </div>
                                    </Show>

                                    <div class="w-6 h-6 rounded bg-[var(--brand-10)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                                        <span class="i-carbon-folder text-sm text-[var(--brand)] shrink-0" />
                                    </div>

                                    <span class="text-xs text-[var(--text-primary)] font-medium truncate flex-1 min-w-0">
                                        {dir().name}
                                    </span>
                                </div>
                            );
                        }}
                    </For>
                </div>
            </div>
        </Show>
    );
}

export default FolderSection;
