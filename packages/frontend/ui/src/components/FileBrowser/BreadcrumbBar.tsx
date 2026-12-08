/// 通用路径面包屑导航条 · 支持拟物化 Fluent 地址栏、盘符切换与根路径跳转
import { For, Show, type JSX } from '../../utils/solidCompat';
import { toast } from '../Toast';
import type { BreadcrumbItem, DriveInfo } from './types';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface BreadcrumbBarProps {
    breadcrumbs: BreadcrumbItem[];
    drives?: DriveInfo[];
    currentPath?: string;
    onDirOpen: (path: string) => void;
    /** 地址栏「此电脑」前的插槽（如目录树展开/收起） */
    leading?: JSX.Element;
    class?: string;
}

export function BreadcrumbBar(props: BreadcrumbBarProps) {
    const handleCopyPath = () => {
        if (props.currentPath) {
            writeSystemClipboardText(props.currentPath);
            toast.success('完整路径已复制到剪贴板');
        }
    };

    const safeBreadcrumbs = () => props.breadcrumbs || [];

    // 过滤出非盘符根的后续子路径（盘符已在 drives 区域展示）
    const subCrumbs = () => {
        const list = safeBreadcrumbs();
        if (props.drives && props.drives.length > 0 && list.length > 0) {
            return list.slice(1);
        }
        return list;
    };

    return (
        <div class={`flex items-center justify-between gap-2 px-4 py-2 bg-white border-b border-[#e5e7eb] select-none text-xs ${props.class || ''}`}>
            {/* 拟物化 Fluent 地址栏容器 */}
            <div class="flex items-center gap-1.5 flex-1 min-w-0 bg-[#f8fafc] hover:bg-[#f1f5f9] border border-[#e2e8f0] rounded-lg px-2.5 py-1.5 transition-all overflow-x-auto scrollbar-none">
                <Show when={props.leading}>
                    {props.leading}
                    <span class="w-px h-4 bg-[#e2e8f0] shrink-0" aria-hidden="true" />
                </Show>
                {/* 此电脑 */}
                <button
                    type="button"
                    class="flex items-center gap-1.5 px-1.5 py-0.5 rounded text-gray-700 hover:text-[var(--brand)] hover:bg-white transition-all shrink-0 cursor-pointer font-medium"
                    onClick={() => {
                        if (props.drives && props.drives.length > 0) {
                            props.onDirOpen?.(props.drives[0].path);
                        } else {
                            props.onDirOpen?.('');
                        }
                    }}
                    title="此电脑"
                >
                    <span class="i-carbon-screen text-[var(--brand)] text-sm shrink-0" />
                    <span>此电脑</span>
                </button>

                {/* 分隔符 */}
                <span class="i-carbon-chevron-right text-[10px] text-gray-400 shrink-0" />

                {/* 盘符切换区 (移至此电脑之后) */}
                <Show
                    when={props.drives && props.drives.length > 0}
                    fallback={
                        <For keyed={false} each={safeBreadcrumbs()}>
                            {(crumb, i) => (
                                <>
                                    <Show when={i > 0}>
                                        <span class="i-carbon-chevron-right text-[10px] text-gray-400 shrink-0" />
                                    </Show>
                                    <button
                                        type="button"
                                        class={[
                                            "px-2 py-0.5 rounded transition-all shrink-0 truncate max-w-[150px]",
                                            i === safeBreadcrumbs().length - 1
                                                ? "bg-white border border-gray-200 shadow-2xs font-bold text-gray-900 cursor-default"
                                                : "text-gray-600 hover:text-[var(--brand)] hover:bg-white cursor-pointer"
                                        ]}
                                        onClick={() => {
                                            if (i < safeBreadcrumbs().length - 1) {
                                                props.onDirOpen?.(crumb().path);
                                            }
                                        }}
                                        title={crumb().name}
                                    >
                                        {crumb().name}
                                    </button>
                                </>
                            )}
                        </For>
                    }
                >
                    {/* 盘符胶囊群 */}
                    <div class="flex items-center gap-1 shrink-0">
                        <For keyed={false} each={props.drives}>
                            {(drive) => {
                                const isActive = () => (props.currentPath || '').toLowerCase().startsWith(drive().letter.toLowerCase());
                                return (
                                    <button
                                        type="button"
                                        onClick={() => props.onDirOpen?.(drive().path)}
                                        class={[
                                            "flex items-center gap-1 px-2 py-0.5 rounded-md text-xs transition-all border cursor-pointer shrink-0",
                                            isActive()
                                                ? "bg-blue-50 border-[var(--brand)] text-[var(--brand)] shadow-2xs font-semibold"
                                                : "bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:text-gray-900"
                                        ]}
                                        title={drive().label || drive().letter}
                                    >
                                        <span class="i-carbon-drive text-xs shrink-0" />
                                        <span>{drive().letter}</span>
                                    </button>
                                );
                            }}
                        </For>
                    </div>

                    {/* 盘符内的下级子路径面包屑 */}
                    <For keyed={false} each={subCrumbs()}>
                        {(crumb, i) => (
                            <>
                                <span class="i-carbon-chevron-right text-[10px] text-gray-400 shrink-0" />
                                <button
                                    type="button"
                                    class={[
                                        "px-2 py-0.5 rounded-md transition-all shrink-0 truncate max-w-[150px]",
                                        i === subCrumbs().length - 1
                                            ? "bg-white border border-gray-200 shadow-2xs font-bold text-gray-900 cursor-default"
                                            : "text-gray-600 hover:text-[var(--brand)] hover:bg-white cursor-pointer"
                                    ]}
                                    onClick={() => {
                                        if (i < subCrumbs().length - 1) {
                                            props.onDirOpen?.(crumb().path);
                                        }
                                    }}
                                    title={crumb().name}
                                >
                                    {crumb().name}
                                </button>
                            </>
                        )}
                    </For>
                </Show>
            </div>

            {/* 右侧快速复制动作 */}
            <div class="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={handleCopyPath}
                    disabled={!props.currentPath}
                    class="flex items-center gap-1 px-2 py-1 rounded text-gray-500 hover:text-[var(--brand)] hover:bg-gray-100 transition-colors cursor-pointer border-none bg-transparent disabled:opacity-40 disabled:pointer-events-none"
                    title="复制当前完整路径"
                >
                    <span class="i-carbon-copy text-xs" />
                    <span class="hidden sm:inline text-[11px]">复制路径</span>
                </button>
            </div>
        </div>
    );
}

export default BreadcrumbBar;
