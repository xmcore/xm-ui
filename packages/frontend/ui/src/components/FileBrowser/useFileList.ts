/// 通用文件列表业务逻辑 Hook · 包含过滤、排序、分批渲染、多选与路径记忆
import { createSignal, createMemo, createEffect, onCleanup, createTrackedEffect } from 'solid-js';
import type { FileEntry, SortKey, SortDir, ViewMode, BreadcrumbItem } from './types';
import { loadBrowsePathState, saveBrowsePathState } from '../../utils/browseViewPersist';

interface PathViewState {
    loadedCount: number;
    scrollTop: number;
}
const pathStateCache = new Map<string, PathViewState>();

const PAGE_SIZE = 30;

export interface UseFileListOptions {
    entries: () => FileEntry[];
    currentPath: () => string;
    selectedPaths?: () => string[];
    onSelectionChange?: (paths: string[]) => void;
    /** 写入 localStorage，按目录记忆滚动与分批加载深度 */
    persistKey?: string;
}

export function useFileList(options: UseFileListOptions) {
    let scrollContainerRef: HTMLDivElement | undefined;
    let sentinelRef: HTMLDivElement | undefined;
    let prevPath = '';

    const [search, setSearch] = createSignal('');
    const [formatFilter, setFormatFilter] = createSignal('');
    const [sortKey, setSortKey] = createSignal<SortKey>('name');
    const [sortDir, setSortDir] = createSignal<SortDir>('asc');
    const [viewMode, setViewMode] = createSignal<ViewMode>('grid');
    const [loadedCount, setLoadedCount] = createSignal(PAGE_SIZE);

    const [internalSelected, setInternalSelected] = createSignal<string[]>([]);
    const selectedList = () => options.selectedPaths ? options.selectedPaths() : internalSelected();

    const dirs = createMemo(() => options.entries().filter(e => e.is_dir));
    const files = createMemo(() => options.entries().filter(e => !e.is_dir));

    // 可用格式集合
    const availableFormats = createMemo(() => {
        const fmts = new Set<string>();
        files().forEach(f => {
            if (f.extension) fmts.add(f.extension.toLowerCase());
        });
        return Array.from(fmts).sort();
    });

    // 过滤与排序后的完整文件列表
    const filteredFiles = createMemo(() => {
        let list = files();
        const q = search().trim().toLowerCase();
        if (q) list = list.filter(f => f.name.toLowerCase().includes(q));
        const fmt = formatFilter().toLowerCase();
        if (fmt) list = list.filter(f => f.extension.toLowerCase() === fmt);

        const key = sortKey();
        const dir = sortDir();
        return [...list].sort((a, b) => {
            let cmp = 0;
            if (key === 'name') {
                cmp = a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'zh-CN');
            } else if (key === 'size') {
                cmp = a.size_bytes - b.size_bytes;
                if (cmp === 0) {
                    cmp = a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'zh-CN');
                }
            } else if (key === 'date') {
                const timeA = Number(a.modified) || 0;
                const timeB = Number(b.modified) || 0;
                cmp = timeA - timeB;
                if (cmp === 0) {
                    cmp = a.name.toLowerCase().localeCompare(b.name.toLowerCase(), 'zh-CN');
                }
            }
            return dir === 'asc' ? cmp : -cmp;
        });
    });

    // 过滤后的目录
    const filteredDirs = createMemo(() => {
        const q = search().trim().toLowerCase();
        return q ? dirs().filter(d => d.name.toLowerCase().includes(q)) : dirs();
    });

    // 当前视口分批切片加载的文件列表
    const displayedFiles = createMemo(() => {
        return filteredFiles().slice(0, loadedCount());
    });

    const hasMore = createMemo(() => {
        return loadedCount() < filteredFiles().length;
    });

    // 记录当前路径的视口滚动位置与加载数量
    const handleScroll = () => {
        const curPath = options.currentPath();
        if (!scrollContainerRef || !curPath) return;
        const state = {
            loadedCount: loadedCount(),
            scrollTop: scrollContainerRef.scrollTop,
        };
        pathStateCache.set(curPath, state);
        if (options.persistKey) {
            saveBrowsePathState(options.persistKey, curPath, state);
        }
    };

    createTrackedEffect(() => {
        const curPath = options.currentPath();
        const q = search();
        const fmt = formatFilter();

        if (q || fmt) {
            setLoadedCount(PAGE_SIZE);
            if (scrollContainerRef) scrollContainerRef.scrollTop = 0;
            return;
        }

        if (curPath !== prevPath) {
            prevPath = curPath;
            const cached = pathStateCache.get(curPath)
                ?? (options.persistKey ? loadBrowsePathState(options.persistKey, curPath) ?? undefined : undefined);
            if (cached) {
                pathStateCache.set(curPath, cached);
                setLoadedCount(cached.loadedCount);
                const top = cached.scrollTop;
                const restore = () => {
                    if (scrollContainerRef) scrollContainerRef.scrollTop = top;
                };
                requestAnimationFrame(restore);
                setTimeout(restore, 80);
            } else {
                setLoadedCount(PAGE_SIZE);
                if (scrollContainerRef) {
                    scrollContainerRef.scrollTop = 0;
                }
            }
        }
    });

    let observer: IntersectionObserver | null = null;
    const setupObserver = () => {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        if (!sentinelRef) return;
        observer = new IntersectionObserver((entryList) => {
            const entry = entryList[0];
            if (entry?.isIntersecting && hasMore()) {
                setLoadedCount(prev => Math.min(prev + PAGE_SIZE, filteredFiles().length));
            }
        }, { root: scrollContainerRef, rootMargin: '200px' });
        observer.observe(sentinelRef);
    };

    createTrackedEffect(() => {
        if (hasMore() && sentinelRef) {
            setupObserver();
        }
    });

    onCleanup(() => {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
    });

    function toggleSort(key: SortKey) {
        if (sortKey() === key) {
            setSortDir(sortDir() === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDir(key === 'date' ? 'desc' : 'asc');
        }
        if (scrollContainerRef) {
            scrollContainerRef.scrollTop = 0;
        }
    }

    // 多选操作
    function isSelected(path: string) {
        return selectedList().includes(path);
    }

    function toggleSelect(path: string) {
        const current = selectedList();
        const next = current.includes(path)
            ? current.filter(p => p !== path)
            : [...current, path];
        if (options.onSelectionChange) {
            options.onSelectionChange(next);
        } else {
            setInternalSelected(next);
        }
    }

    function selectAll() {
        const allPaths = [...filteredDirs().map(d => d.path), ...filteredFiles().map(f => f.path)];
        if (options.onSelectionChange) {
            options.onSelectionChange(allPaths);
        } else {
            setInternalSelected(allPaths);
        }
    }

    function clearSelection() {
        if (options.onSelectionChange) {
            options.onSelectionChange([]);
        } else {
            setInternalSelected([]);
        }
    }

    function invertSelection() {
        const allPaths = [
            ...filteredDirs().map((d) => d.path),
            ...filteredFiles().map((f) => f.path),
        ];
        const cur = new Set(selectedList());
        const next = allPaths.filter((p) => !cur.has(p));
        if (options.onSelectionChange) {
            options.onSelectionChange(next);
        } else {
            setInternalSelected(next);
        }
    }

    // 路径面包屑
    const breadcrumbs = createMemo<BreadcrumbItem[]>(() => {
        const cur = options.currentPath();
        if (!cur) return [];

        const normalized = cur.replace(/\\/g, '/');
        const parts = normalized.split('/').filter(Boolean);
        const crumbs: BreadcrumbItem[] = [];

        // Windows 盘符根 (如 C:)
        if (cur.includes(':')) {
            const driveLetter = parts[0];
            crumbs.push({ name: `${driveLetter.toUpperCase()}\\`, path: `${driveLetter}:\\` });
            let accum = `${driveLetter}:\\`;
            for (let i = 1; i < parts.length; i++) {
                accum += `${parts[i]}\\`;
                crumbs.push({ name: parts[i], path: accum });
            }
            return crumbs;
        }

        // Unix 根 /
        let accum = '';
        for (const part of parts) {
            accum += `/${part}`;
            crumbs.push({ name: part, path: accum });
        }
        return crumbs;
    });

    return {
        search,
        setSearch,
        formatFilter,
        setFormatFilter,
        sortKey,
        sortDir,
        viewMode,
        setViewMode,
        availableFormats,
        filteredFiles,
        filteredDirs,
        displayedFiles,
        hasMore,
        toggleSort,
        handleScroll,
        breadcrumbs,
        pageSize: PAGE_SIZE,
        selectedList,
        isSelected,
        toggleSelect,
        selectAll,
        clearSelection,
        invertSelection,
        setScrollContainerRef: (el: HTMLDivElement | undefined) => { scrollContainerRef = el; },
        setSentinelRef: (el: HTMLDivElement | undefined) => { sentinelRef = el; },
    };
}
