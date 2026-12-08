/// 文件浏览器通用类型定义

export interface DriveInfo {
    letter: string;
    label: string;
    path: string;
}

export interface FileEntry {
    name: string;
    path: string;
    is_dir: boolean;
    size_bytes: number;
    size_display: string;
    extension: string;
    is_video?: boolean;
    modified?: number;
}

export type SortKey = 'name' | 'size' | 'date';
export type SortDir = 'asc' | 'desc';
export type ViewMode = 'grid' | 'list';

export interface BreadcrumbItem {
    name: string;
    path: string;
}

export interface FileBrowserProps {
    entries: FileEntry[];
    currentPath: string;
    drives?: DriveInfo[];
    activePath?: string;
    selectedPaths?: string[];
    selectable?: boolean;
    loading?: boolean;
    emptyText?: string;
    onDirOpen: (path: string) => void;
    onFileClick?: (entry: FileEntry) => void;
    onFileDoubleClick?: (entry: FileEntry) => void;
    onSelectionChange?: (paths: string[]) => void;
    onRefresh?: () => void;
    class?: string;
}
