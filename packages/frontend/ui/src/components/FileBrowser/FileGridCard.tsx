/// 通用文件网格卡片组件 · 网格模式视图 · 支持高精缩略图、动态文件图标与多端勾选
import { createSignal, createMemo, Show, onSettled } from 'solid-js';
import { Checkbox } from '../Checkbox';
import { extractVideoThumbnail, getCachedVideoThumbnail } from '@xmcore/utils';
import type { FileEntry } from './types';
import { getFileTypeMeta, isImageFile, isVideoFile, resolveFileMediaUrl } from './fileTypeUtils';

export interface FileGridCardProps {
    entry: FileEntry;
    selectable?: boolean;
    isSelected?: boolean;
    isActive?: boolean;
    onToggleSelect?: (path: string) => void;
    onClick?: (entry: FileEntry) => void;
    onDoubleClick?: (entry: FileEntry) => void;
    class?: string;
}

export function FileGridCard(props: FileGridCardProps) {
    const [imgError, setImgError] = createSignal(false);
    const meta = createMemo(() => getFileTypeMeta(props.entry.extension));
    const isImage = createMemo(() => isImageFile(props.entry.extension));
    const isVideo = createMemo(() => isVideoFile(props.entry.extension));

    // 视频异步抽帧缩略图状态（优先读内存缓存）
    const [videoThumb, setVideoThumb] = createSignal<string | null>(
        props.entry.path ? getCachedVideoThumbnail(props.entry.path) : null
    );

    // 接入全生态统一视频首帧提取服务（符合 Solid 2.0 异步调度规范）
    onSettled(() => {
        if (isVideo() && !videoThumb() && props.entry.path) {
            const mediaUrl = resolveFileMediaUrl(props.entry.path);
            extractVideoThumbnail(props.entry.path, mediaUrl, {
                time: 1.0,
                width: 320,
                height: 180,
                quality: 0.75,
                timeoutMs: 2500,
            }).then((thumb) => {
                if (thumb) setVideoThumb(thumb);
            }).catch(() => {});
        }
    });

    return (
        <div
            class={[
                "file-grid-card relative flex flex-col p-2.5 rounded-xl bg-white border cursor-pointer select-none transition-all duration-150 group",
                props.isSelected
                    ? "border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.04)] shadow-xs"
                    : "border-[rgba(0,0,0,0.06)] hover:border-[var(--brand)] hover:shadow-xs",
                props.isActive ? "ring-2 ring-[var(--brand)]" : "",
                props.class || ""
            ]}
            onClick={() => {
                props.onClick?.(props.entry);
            }}
            onDblClick={() => props.onDoubleClick?.(props.entry)}
            title={props.entry.name}
        >
            {/* 勾选框 (独立拦截点击，不触发卡片激活) */}
            <Show when={props.selectable}>
                <div
                    class="absolute top-2 right-2 z-10 p-0.5 rounded-md bg-[rgba(255,255,255,0.92)] shadow-xs flex items-center justify-center"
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

            {/* 文件图标 / 真实图片 / 视频缩略图区 */}
            <div class="h-20 w-full rounded-lg overflow-hidden flex items-center justify-center mb-2 relative transition-all bg-gray-50">
                <Show
                    when={!props.entry.is_dir}
                    fallback={
                        <div class="w-full h-full bg-[rgba(var(--brand-rgb),0.06)] flex items-center justify-center">
                            <span class="i-carbon-folder text-3xl text-[var(--brand)]" />
                        </div>
                    }
                >
                    {/* 1. 图片预览 */}
                    <Show
                        when={isImage() && !imgError()}
                        fallback={
                            /* 2. 视频首帧缩略图预览 */
                            <Show
                                when={isVideo() && videoThumb()}
                                fallback={
                                    /* 3. 基础分类图标与角标 fallback */
                                    <div class={`w-full h-full ${meta().bgClass} flex flex-col items-center justify-center gap-1 group-hover:scale-105 transition-transform`}>
                                        <span class={`${meta().icon} text-3xl ${meta().textClass}`} />
                                        <Show when={isVideo()}>
                                            <span class="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-[rgba(0,0,0,0.6)] text-[9px] text-white font-mono">
                                                VIDEO
                                            </span>
                                        </Show>
                                    </div>
                                }
                            >
                                <div class="relative w-full h-full">
                                    <img
                                        src={videoThumb()!}
                                        alt={props.entry.name}
                                        loading="lazy"
                                        class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-200"
                                    />
                                    <span class="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-[rgba(0,0,0,0.7)] text-[9px] text-white font-mono flex items-center gap-0.5">
                                        <span class="i-carbon-play-filled-alt text-[8px] text-white" />
                                        VIDEO
                                    </span>
                                </div>
                            </Show>
                        }
                    >
                        <img
                            src={resolveFileMediaUrl(props.entry.path)}
                            alt={props.entry.name}
                            loading="lazy"
                            onError={() => setImgError(true)}
                            class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-200"
                        />
                    </Show>
                </Show>
            </div>

            {/* 文件名 */}
            <span class="text-xs text-[var(--text-primary)] font-medium truncate w-full mb-1">
                {props.entry.name}
            </span>

            {/* 文件底部元数据 */}
            <div class="flex items-center justify-between text-[10px] text-[var(--text-muted)] w-full font-mono">
                <span class="uppercase font-semibold">{props.entry.extension || (props.entry.is_dir ? 'DIR' : '')}</span>
                <span>{props.entry.is_dir ? '' : props.entry.size_display}</span>
            </div>
        </div>
    );
}

export default FileGridCard;
